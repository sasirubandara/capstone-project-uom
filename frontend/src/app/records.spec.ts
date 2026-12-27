import { HttpErrorResponse } from '@angular/common/http';
import { apiErrorMessage, recordId, toRecord, validateDraft } from './records';

const draft = { id: ' 00042 ', name: ' O’Connor සිංහල ', age: ' 0 ', hometown: ' Galle ' };

describe('record validation and normalization', () => {
  it('accepts safe positive decimal IDs, including the upper boundary', () => {
    expect(recordId(draft.id)).toBe(42);
    expect(recordId(String(Number.MAX_SAFE_INTEGER))).toBe(Number.MAX_SAFE_INTEGER);
    for (const value of [null, '', '0', '-1', '1.5', '1e3', '0x10', '9007199254740992']) {
      expect(recordId(value)).toBeNull();
    }
  });

  it('accepts boundary ages and bounded text, and ignores hometown for teachers', () => {
    expect(validateDraft(draft, 'student')).toEqual({});
    expect(validateDraft({ ...draft, age: '120', name: 'x'.repeat(255), hometown: '' }, 'teacher')).toEqual({});
  });

  it('reports every invalid field including control characters', () => {
    expect(Object.keys(validateDraft({ id: '0', name: 'a\u0000b', age: '121', hometown: ' ' }, 'student')).sort())
      .toEqual(['age', 'hometown', 'id', 'name']);
    for (const age of ['', '1.5', '-1', '1e2', '9007199254740992']) {
      expect(validateDraft({ ...draft, age }, 'student').age).toBeDefined();
    }
    expect(validateDraft({ ...draft, name: 'x'.repeat(256) }, 'teacher').name).toBeDefined();
  });

  it('normalizes only the fields in the API contract', () => {
    expect(toRecord(draft, 'student')).toEqual({ id: 42, age: 0, name: 'O’Connor සිංහල', hometown: 'Galle' });
    expect(toRecord(draft, 'teacher')).toEqual({ id: 42, age: 0, name: 'O’Connor සිංහල' });
  });

  it('maps network and API errors to safe user feedback', () => {
    for (const [status, message] of [[0, 'Unable to connect'], [400, 'server rejected'], [404, 'no longer exists'], [409, 'already in use'], [500, 'Something went wrong']] as const) {
      const result = apiErrorMessage(new HttpErrorResponse({ status, error: 'private stack trace' }));
      expect(result).toContain(message);
      expect(result).not.toContain('private stack trace');
    }
    expect(apiErrorMessage(new Error('private'))).toBe('Something went wrong. Please try again.');
  });
});
