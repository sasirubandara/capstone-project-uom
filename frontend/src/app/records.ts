import { HttpErrorResponse } from '@angular/common/http';

export type RecordKind = 'teacher' | 'student';
export interface SchoolRecord {
  id: number;
  name: string;
  age: number;
  hometown?: string;
}
export interface RecordDraft {
  id: string;
  name: string;
  age: string;
  hometown: string;
}
export type RecordField = keyof RecordDraft;

export function recordId(value: string | null): number | null {
  if (value === null || !/^\d+$/.test(value.trim())) return null;
  const id = Number(value.trim());
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export function validateDraft(draft: RecordDraft, kind: RecordKind): Partial<Record<RecordField, string>> {
  const errors: Partial<Record<RecordField, string>> = {};
  if (recordId(draft.id) === null) errors.id = 'Enter a positive whole-number ID.';
  const age = Number(draft.age.trim());
  if (!/^\d+$/.test(draft.age.trim()) || !Number.isSafeInteger(age) || age < 0 || age > 120) {
    errors.age = 'Enter a whole-number age between 0 and 120.';
  }
  for (const field of (kind === 'student' ? ['name', 'hometown'] : ['name']) as RecordField[]) {
    const value = draft[field];
    if (!value.trim() || value.trim().length > 255 || /[\u0000-\u001f\u007f-\u009f]/u.test(value)) {
      errors[field] = 'Enter 1–255 characters without control characters.';
    }
  }
  return errors;
}

export function toRecord(draft: RecordDraft, kind: RecordKind): SchoolRecord {
  return {
    id: Number(draft.id.trim()),
    name: draft.name.trim(),
    age: Number(draft.age.trim()),
    ...(kind === 'student' ? { hometown: draft.hometown.trim() } : {})
  };
}

export function apiErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) return 'Unable to connect to the server. Check the connection and try again.';
    if (error.status === 400) return 'The server rejected the record. Check the details and try again.';
    if (error.status === 404) return 'This record no longer exists.';
    if (error.status === 409) return 'This ID is already in use. Enter a different ID.';
  }
  return 'Something went wrong. Please try again.';
}
