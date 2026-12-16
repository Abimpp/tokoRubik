module.exports = [
  {
    files: ['src/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'commonjs',
      globals: {
        module: 'readonly',
        require: 'readonly',
        process: 'readonly',
        console: 'readonly',
      },
    },
    rules: {
      camelcase: 'error',
      'no-console': 'warn',
      'max-lines-per-function': ['warn', 50],
      'no-unused-vars': 'error',
      'no-var': 'error',
      eqeqeq: 'error',
    },
  },
];
