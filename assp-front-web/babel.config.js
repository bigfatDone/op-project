const dev = process.env.NODE_ENV !== "production";
const babelConfig = {
  presets: dev
    ? ["@vue/app"]
    : [
        [
          "@vue/app",
          {
            useBuiltIns: "entry"
          }
        ]
      ]
};
babelConfig.plugins = [
  [
    "import",
    {
      libraryName: "@oppein/oppein-component",
      libraryDirectory: "lib/es"
    }
  ]
];
if (!dev) {
  babelConfig.sourceType = "unambiguous";
}
module.exports = babelConfig;
