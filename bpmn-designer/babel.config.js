module.exports = {
  "compact": false,
  presets: [
    '@vue/cli-plugin-babel/preset',
    "@babel/preset-env"
  ],
  "plugins": [
    [
      "import",
      {
        "libraryName": "@oppein/oppein-component",
        "libraryDirectory": "lib/es"
      },
    ]
    ,
    "@babel/plugin-transform-runtime",
    [
      "component",
      {
        "libraryName": "element-ui",
        style: false,
      }
    ]
  ]
};
