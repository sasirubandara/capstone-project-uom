import parser from '@typescript-eslint/parser';

export default [{
  files: ['src/**/*.ts'],
  languageOptions: { parser },
  rules: {
    'no-debugger': 'error',
    'no-duplicate-imports': 'error',
    'no-unreachable': 'error',
    'no-constant-condition': 'error',
    'no-dupe-keys': 'error',
    'no-fallthrough': 'error',
    'no-var': 'error'
  }
}];
