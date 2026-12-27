const { test, expect } = require('@playwright/test');

for (const [type, path, id, name, query] of [
  ['student', '/student', 20003, 'Demo Student Cedar', 'cedar'],
  ['teacher', '/', 10001, 'Demo Teacher Aspen', 'aspen']
]) {
  test.describe(type, () => {
    const table = '#' + type + '-table';
    test.beforeEach(async ({ request, page }) => {
      const reset = await request.get('/test/dbinitialize');
      expect(await reset.json()).toEqual({ status: 'Test database reset' });
      await page.goto(path);
      await expect(page.locator(table + ' tr')).toHaveCount(4);
    });

    test('add', async ({ page }) => {
      await page.getByRole('button', { name: /Add New/ }).click();
      await page.locator('#' + type + '-id').fill('999999');
      await page.locator('#' + type + '-name').fill('New Record');
      await page.locator('#' + type + '-age').fill('25');
      if (type === 'student') await page.locator('#student-Hometown').fill('Galle');
      await page.locator('#' + type + '-add').click();
      await expect(page.locator(table)).toContainText('New Record');
    });

    test('edit', async ({ page }) => {
      await page.locator('#' + type + '-edit-' + id).click();
      const field = page.locator('#' + type + '-name');
      await expect(field).toHaveValue(name);
      await field.fill('Updated Record');
      await page.locator('#' + type + '-age').fill('26');
      if (type === 'student') await page.locator('#student-Hometown').fill('Kandy');
      const saved = page.waitForResponse(response => response.url().includes('/test/edit'));
      await page.locator('#' + type + '-edit').click();
      expect((await saved).ok()).toBeTruthy();
      await page.goto(path);
      await expect(page.locator(table)).toContainText('Updated Record');
    });

    test('delete', async ({ page }) => {
      await page.locator('#' + type + '-delete-' + id).click();
      await page.getByRole('dialog').getByRole('button', { name: 'Delete ' + type, exact: true }).click();
      await expect(page.locator(table + ' tr')).toHaveCount(3);
      await expect(page.locator(table)).not.toContainText(name);
    });

    test('search', async ({ page }) => {
      await page.locator('#' + type + '-search').pressSequentially(query);
      await expect(page.locator(table + ' tr')).toHaveCount(2);
      await expect(page.locator(table)).toContainText(name);
    });
  });
}
