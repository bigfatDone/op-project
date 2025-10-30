module.exports = {
  root: true,
  env: {
    node: true,
  },
  extends: ['plugin:vue/essential', 'eslint:recommended', '@vue/prettier'],
  parserOptions: {
    parser: 'babel-eslint',
  },
  rules: {
    'no-console': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
    'no-debugger': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
    'vue/valid-v-for': 'off',
    'no-unused-vars': 'off',
    "vue/multi-word-component-names": 0,
    "vue/valid-v-bind-sync": 0,
    "vue/no-mutating-props": 0,
    'prettier/prettier': [
      1,
      { singleQuote: true, proseWrap: 'preserve', endOfLine: 'auto', printWidth: 120, semi: false },
    ],
  },
  globals: {
    plus: true,
    XLSX: true,
  }
}
