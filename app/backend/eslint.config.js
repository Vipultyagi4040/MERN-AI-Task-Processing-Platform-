import globals from 'globals';
export default [{
  files: ['**/*.js'],
  languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: { ...globals.node } },
  rules: { 'no-unused-vars': ['error', { argsIgnorePattern: '^_' }], 'no-console': 'off' }
}];
