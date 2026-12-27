const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ request }) => {
  const reset = await request.get('/test/dbinitialize');
  expect(reset.ok()).toBeTruthy();
});

test('labels fields, blocks invalid submissions and focuses the first invalid input', async ({ page }) => {
  let requests = 0;
  await page.route('**/test/addTeacher', route => {
    requests++;
    return route.continue();
  });
  await page.goto('/addTeacher');
  const id = page.getByLabel('Staff ID');
  await expect(id).toBeVisible();
  await page.getByRole('button', { name: 'Create teacher' }).click();
  await expect(page.getByRole('alert')).toContainText('Please correct');
  await expect(id).toHaveAttribute('aria-invalid', 'true');
  await expect(id).toBeFocused();
  await expect(page.getByLabel('Full name')).toHaveAttribute('aria-invalid', 'true');
  await page.getByLabel('Age').fill('121');
  await expect(page.locator('#age-error')).toContainText('0 and 120');
  expect(requests).toBe(0);
});

test('shows duplicate-ID errors, preserves the draft and announces successful creation', async ({ page }) => {
  await page.goto('/addTeacher');
  await page.getByLabel('Staff ID').fill('10001');
  await page.getByLabel('Full name').fill('New Teacher');
  await page.getByLabel('Age').fill('35');
  await page.getByRole('button', { name: 'Create teacher' }).click();
  await expect(page.getByRole('alert')).toContainText('already in use');
  await expect(page.getByLabel('Full name')).toHaveValue('New Teacher');
  await page.getByLabel('Staff ID').fill('10099');
  await page.getByRole('button', { name: 'Create teacher' }).click();
  await expect(page.getByRole('heading', { name: 'Teachers', exact: true })).toBeVisible();
  await expect(page.getByText('Teacher created successfully.')).toBeVisible();
  await expect(page.locator('#teacher-table')).toContainText('New Teacher');
});

test('edit links survive refresh and keep unmodified fields', async ({ page, request }) => {
  await page.goto('/student');
  await page.locator('#student-edit-20001').click();
  await expect(page).toHaveURL(/editStudent\?id=20001/);
  await page.reload();
  const name = page.getByLabel('Full name');
  await expect(name).toHaveValue('Supun Mihiranga');
  await expect(page.getByLabel('Student ID')).toHaveAttribute('readonly', '');
  await expect(page.getByLabel('Age')).toHaveValue('10');
  await expect(page.getByLabel('Hometown')).toHaveValue('Colombo');
  await name.fill('Updated Name');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Student updated successfully.')).toBeVisible();
  const response = await request.post('/test/getStudentInfo', { data: { id: 20001 } });
  expect(await response.json()).toEqual([{ id: 20001, name: 'Updated Name', age: 10, hometown: 'Colombo' }]);
});

test('search is case-insensitive, reversible and shows an empty state', async ({ page }) => {
  await page.goto('/');
  const search = page.getByLabel('Search by name');
  await expect(page.locator('#teacher-table tbody tr')).toHaveCount(3);
  await search.fill('  SILVA ');
  await expect(page.locator('#teacher-table tbody tr')).toHaveCount(1);
  await search.fill('KUSUMA');
  await expect(page.locator('#teacher-table tbody tr')).toHaveCount(1);
  await expect(page.locator('#teacher-table')).toContainText('Kusuma Ranasinghe');
  await search.fill('unmatched');
  await expect(page.getByText('No records match your search.')).toBeVisible();
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(search).toBeFocused();
  await expect(page.locator('#teacher-table tbody tr')).toHaveCount(3);
});

test('shows a failed list request and supports retry', async ({ page }) => {
  let fail = true;
  await page.route('**/test/listStudents', route => {
    if (fail) {
      fail = false;
      return route.fulfill({ status: 503, contentType: 'application/json', body: '{}' });
    }
    return route.continue();
  });
  await page.goto('/student');
  await expect(page.getByRole('alert')).toContainText('Something went wrong');
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(page.locator('#student-table tbody tr')).toHaveCount(3);
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('mobile layout contains table scrolling and allows keyboard cancellation of deletion', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/student');
  await expect(page.locator('#student-table tbody tr')).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  const region = page.getByRole('region', { name: /Students table/ });
  expect(await region.evaluate(el => el.scrollWidth > el.clientWidth)).toBeTruthy();
  const action = page.getByRole('button', { name: 'Delete Supun Mihiranga' });
  await action.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Delete student?' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(action).toBeFocused();
  await expect(page.locator('#student-table tbody tr')).toHaveCount(3);
});

test('handles an invalid edit URL and provides a keyboard skip link', async ({ page }) => {
  await page.goto('/editTeacher');
  await expect(page.getByRole('alert')).toContainText('No valid record');
  await expect(page.getByRole('button', { name: 'Save changes' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Skip to main content' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page).toHaveURL(/editTeacher/);
  await page.getByRole('link', { name: /Back to teacher records/ }).click();
  await expect(page.getByRole('heading', { name: 'Teachers', exact: true })).toBeVisible();
});

test('shows loading and saving states and prevents duplicate submission', async ({ page }) => {
  let releaseList, releaseSave;
  const listGate = new Promise(resolve => { releaseList = resolve; });
  const saveGate = new Promise(resolve => { releaseSave = resolve; });
  let saves = 0;
  await page.route('**/test/listTeachers', async route => {
    await listGate;
    await route.continue();
  });
  await page.route('**/test/addTeacher', async route => {
    saves++;
    await saveGate;
    await route.continue();
  });
  try {
    await page.goto('/');
    await expect(page.getByText('Loading records…')).toBeVisible();
    await expect(page.getByRole('region', { name: /Teachers table/ })).toHaveAttribute('aria-busy', 'true');
    releaseList();
    await expect(page.locator('#teacher-table tbody tr')).toHaveCount(3);
    await page.getByRole('button', { name: 'Add New Teacher' }).click();
    await page.getByLabel('Staff ID').fill('10099');
    await page.getByLabel('Full name').fill('New Teacher');
    await page.getByLabel('Age').fill('35');
    await page.getByRole('button', { name: 'Create teacher' }).click();
    await expect(page.getByText('Saving record…')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Saving…' })).toBeDisabled();
    await expect(page.getByLabel('Full name')).toBeDisabled();
    await expect.poll(() => saves).toBe(1);
    releaseSave();
    await expect(page.getByText('Teacher created successfully.')).toBeVisible();
    expect(saves).toBe(1);
  } finally {
    releaseList();
    releaseSave();
  }
});
