module.exports = {
  parser: 'babel-eslint',
  parserOptions: {
    'ecmaVersion': 6,
    'sourceType': 'module',
    'ecmaFeatures': {
      'jsx': true
    }
  },
  env: {
    'es6': true,
    'browser': true,
    'node': true,
    'jest': true
  },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'prettier',
    'prettier/react',
    'prettier/standard'
  ],
  plugins: [
    'react',
    'jsx-a11y',
    'prettier',
  ],
  rules: {
    'prettier/prettier': [ // customizing prettier rules (unfortunately not many of them are customizable)
      'error',
      {
        singleQuote: true,
        trailingComma: 'all',
      },
    ],
    'no-underscore-dangle': [
      2,
      {
        'allow': [
          '__'
        ]
      }
    ],
    'no-console': 1,
    'no-use-before-define': 0,
    'class-methods-use-this': 0,
    'react/prop-types': 1,
    'react/forbid-prop-types': 0,
    'react/jsx-first-prop-new-line': [
      'error',
      'multiline'
    ],
    'react/jsx-filename-extension': 0,
    'react/prefer-stateless-function': 0,
    'react/require-default-props': 0,
    'react/no-unused-prop-types': 1
  },
};
