module.exports = {
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  root: true,
  extends: ['next', 'plugin:react/recommended', 'prettier'],
  plugins: ['prettier'],
  overrides: [
    {
      files: ['**/*.ts', '**/*.tsx'],
      parser: '@typescript-eslint/parser',
      plugins: ['@typescript-eslint'],
      extends: ['airbnb-typescript'],
      parserOptions: {
        project: './tsconfig.json',
      },
      rules: {
        'import/no-extraneous-dependencies': 'off',
        '@typescript-eslint/ explicit-function-return-type': 'off',
        'react/prop-types': 'off',
        '@typescript-eslint/no-unused-vars': 'error',
        '@typescript-eslint/ban-ts-comment': 'warn',
        '@typescript-eslint/no-use-before-define': [
          'error',
          { variables: false },
        ],
        '@typescript-eslint/indent': 'off',
        '@typescript-eslint/comma-dangle': 'off',
      },
    },
  ],
  rules: {
    'max-classes-per-file': 0,
    'react/no-danger': 0,
    'jsx-a11y/media-has-caption': 0,
    'no-nested-ternary': 0,
    'react/display-name': 0,
    'react/destructuring-assignment': 0,
    'prettier/prettier': [
      'error',
      {
        singleQuote: true,
        semi: true,
        jsxSingleQuote: true,
        endOfLine: 'auto',
        trailingComma: 'all',
      },
    ],
    '@next/next/no-img-element': 0,
    camelcase: 0,
    'import/prefer-default-export': 0,
    'jsx-a11y/alt-text': 0,
    'jsx-a11y/label-has-associated-control': 0,
    'jsx-a11y/anchor-is-valid': 0,
    'react/jsx-props-no-spreading': 0,
    'react/jsx-filename-extension': 0,
    'react/prop-types': 0,
    'react/react-in-jsx-scope': 0,
    'jsx-a11y/click-events-have-key-events': 0,
    'import/extensions': [
      'error',
      'ignorePackages',
      {
        js: 'never',
        mjs: 'never',
        jsx: 'never',
        ts: 'never',
        tsx: 'never',
      },
    ],
  },
  settings: {
    'import/resolver': {
      node: {
        extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
      },
    },
  },
};
