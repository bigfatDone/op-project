module.exports = {
  presets: [
    [
      "@vue/app",
      {
        useBuiltIns: "entry" // 或 "entry"
      }
    ]
  ],
  plugins: [
    [
      "import",
      {
        libraryName: "vant",
        libraryDirectory: "es",
        style: true
      },
      "vant"
    ],
    [
      "import",
      {
        libraryName: "@oppein/oppein-component",
        libraryDirectory: "lib/es"
      }
    ]
  ]
};
