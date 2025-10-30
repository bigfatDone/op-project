module.exports = {
  root: true,
  env: {
    node: true,
  },
  parserOptions: {
    parser: '@babel/eslint-parser',
    requireConfigFile: false,
    ecmaVersion: 9,
  },
  extends: ['plugin:vue/essential', 'eslint:recommended', '@vue/prettier'],
  rules: {
    'no-console': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
    'no-debugger': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
    'no-unused-vars': 'off',
    'vue/no-side-effects-in-computed-properties': 'off',
    'no-prototype-builtins': 'off',
    'vue/no-reserved-keys': 'off',
    'vue/no-unused-components': 'off',
    'no-redeclare': 'off',
    'no-undef': 'off',
    'vue/return-in-computed-property': 'off',
    'vue/no-async-in-computed-properties': 'off',
    'vue/valid-v-for': 'off',
    'vue/require-v-for-key': 'off',
    'no-inner-declarations': 'off',
    'prettier/prettier': [
      1,
      {
        semi: false,
        singleQuote: true,
        trailingComma: 'es5',
        printWidth: 120,
        arrowParens: 'avoid',
      },
    ],
  },
}
