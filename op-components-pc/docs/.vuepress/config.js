const VuepressDemo = require("../../src/plugins/vue-demo/index.js");
const path = require("path");
module.exports = {
  title: "文档库",
  description: "前端组件库、方法库、技术分享文档",
  cache: false,
  head: [["link", { rel: "icon", type: "image/x-icon", href: ".vuepress/public/favicon.ico" }]],
  temp: ".vuepress/.temp",
  locales: {
    "/": {
      lang: "zh-CN",
    },
  },
  dest: "docs/build",
  themeConfig: {
    // logo: '/logo.png',
    nav: [
      { text: "指南", link: "/pages/home/" },
      {
        text: "组件库",
        items: [
          { text: "基础UI规范", link: "/pages/component/base-ui/" },
          { text: "平台业务组件库", link: "/pages/component/oppein-component/" },
          { text: "uni-app业务组件库", link: "/pages/component/uni-component/" }
        ],
      },
      {
        text: "工具类库",
        items: [
          { text: "通用工具类", link: "/pages/utils/oppein-utils/" },
        ],
      },
      {
        text: "知识库",
        items: [
          { text: "前端工作手册", link: "/pages/knowledge/guide/" },
          { text: "微前端相关", link: "/pages/knowledge/qiankun/" },
          { text: "前端工程化", link: "/pages/knowledge/build/" },
        ],
      },
      {
        text: "项目相关",
        items: [{ text: "MTDS", link: "/pages/project/mtds/" }],
      },
    ],
    sidebar: "auto",
    displayAllHeaders: false,
  },
  configureWebpack: {
    resolve: {
      alias: {
        "@oppein-lib/op-upload": path.resolve(__dirname, "../../packages/oppein-component/node_modules/@oppein-lib/op-upload"),
        "ali-oss": path.resolve(__dirname, "../../node_modules/ali-oss/dist/aliyun-oss-sdk.js"),
        "@img":path.resolve(__dirname, './images')
      },
    },
  },
  plugins: [
    [
      "vuepress-plugin-auto-sidebar",
      {
        title: {
          // 更多选项:
          // `default`、`lowercase`、`uppercase`、`capitalize`、`camelcase`、`kebabcase`、`titlecase`
          mode: "titlecase",
          map: {
            "/pages/component/oppein-component/": "平台组件库",
            "/pages/component/base-ui/": "基础UI规范",
            "/pages/project/mtds/": "MTDS",
            "/pages/knowledge/guide/": "前端工作手册",
            "/pages/knowledge/qiankun/": "微前端相关",
            "/pages/knowledge/build/": "前端工程化",
            "/pages/home/": "指南",
          },
        }
      },
    ],
    [
      VuepressDemo,
      {
        component: "DemoBlock",
        locales: [
          {
            lang: "zh-CN",
            "demo-block": {
              "hide-text": "隐藏",
              "show-text": "显示",
              "copy-text": "复制",
              "copy-success": "成功",
            },
          },
          {
            lang: "en-US",
            "demo-block": {
              "hide-text": "Hide",
              "show-text": "Expand",
              "copy-text": "Copy",
              "copy-success": "Successful",
            },
          },
        ],
      },
    ],
  ],
};
