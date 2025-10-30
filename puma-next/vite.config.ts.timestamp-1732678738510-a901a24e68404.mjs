// vite.config.ts
import autoprefixer from "file:///F:/puma-next/node_modules/.pnpm/autoprefixer@10.4.19_postcss@8.4.39/node_modules/autoprefixer/lib/autoprefixer.js";
import dayjs2 from "file:///F:/puma-next/node_modules/.pnpm/dayjs@1.11.11/node_modules/dayjs/dayjs.min.js";
import { resolve } from "node:path";
import { defineConfig, loadEnv } from "file:///F:/puma-next/node_modules/.pnpm/vite@5.3.4_sass@1.77.6_terser@5.31.3/node_modules/vite/dist/node/index.js";

// src/config/cli.config.ts
var cliConfig = {
  // hash模式时在不确定二级目录名称的情况下建议使用""或"./"来代表相对路径
  // history模式默认使用"/"或"/二级目录/"，只有hash时base可以为空，如果您配置了history模式那么此项不可为空！
  base: "/next/",
  // 生产环境构建文件的目录名
  outDir: "dist",
  // 放置生成的静态资源 (js、css、img、fonts) 的目录。
  assetsDir: "static",
  // 开发环境端口号
  port: 5300,
  // pwa
  pwa: false,
  // pwaDev
  pwaDev: false,
  // build时规定触发警告的 chunk 大小。（以 kbs 为单位）
  chunkSizeWarningLimit: 20480,
  // 开发服务器启动时，自动在浏览器中打开应用程序
  open: true,
  // build时启用/禁用 CSS 代码拆分
  cssCodeSplit: true,
  // 启用/禁用 gzip 压缩大小报告
  reportCompressedSize: false,
  // 混淆器 boolean | 'terser' | 'esbuild'
  minify: "esbuild",
  // 打包后的文件是否开启hash
  outputHash: true,
  // 开发环境是否启用mock
  localEnabled: true,
  // 生产环境是否启用mock
  prodEnabled: true,
  // 开启代码压缩 boolean | 'gzip' | 'brotli'
  compress: false,
  // 需要缓存到node_modules/.vite的模块
  include: ["element-plus"],
  // 不需要缓存到node_modules/.vite的模块
  exclude: [],
  // 开发环境开启https
  https: false,
  // 开启打包分析
  report: false,
  // 禁止在生产环境下使用调试
  noDebugger: true
};

// src/config/net.config.ts
var netConfig = {
  // 配后端数据的接收方式application/json;charset=UTF-8 或 application/x-www-form-urlencoded;charset=UTF-8
  contentType: "application/json;charset=UTF-8",
  // 最长请求时间
  timeout: 1e4,
  // 操作正常code，支持String、Array、int多种类型
  successCode: [200, 0, "200", "0"],
  // 数据状态的字段名称
  statusName: "code",
  // 状态信息的字段名称
  messageName: "msg"
};

// src/config/setting.config.ts
var settingConfig = {
  // 标题，此项修改后需要重启项目！！！ (包括初次加载雪花屏的标题 页面的标题 浏览器的标题)
  title: "\u5F6A\u9A6C\u7BA1\u7406\u5E73\u53F0",
  // 标题分隔符
  titleSeparator: " - ",
  // 标题是否反转
  // 如果为false: "page - title"
  // 如果为true : "title - page"
  titleReverse: false,
  // 简写
  abbreviation: "vab-shop-vite",
  // 付费版本copyright可随意修改
  copyright: "oppein.com",
  // 缓存路由的最大数量
  keepAliveMaxNum: 99,
  // 路由模式，是否为hash模式
  isHashRouterMode: false,
  // 不经过token校验的路由，白名单路由建议配置到与login页面同级，如果需要放行带传参的页面，请使用query传参，配置时只配置path即可
  routesWhiteList: ["/login", "/register", "/password", "/404", "/403", "/redirect", "/portal", "/product"],
  // 加载时显示文字
  loadingText: "\u6B63\u5728\u52A0\u8F7D\u4E2D...",
  // token名称
  tokenName: "Oauth2-AccessToken",
  // token在localStorage、sessionStorage存储的key的名称
  tokenTableName: "assp-next-token",
  // token存储位置localStorage sessionStorage
  storage: "localStorage",
  // token失效回退到登录页时是否记录本次的路由（是否记录当前tab页）
  recordRoute: true,
  // 是否开启logo，不显示时设置false，请填写src/icon路径下的图标名称
  // 如需使用内置RemixIcon图标，请自行去logo组件切换注释代码(内置svg雪碧图较大，对性能有一定影响)
  logo: "oppein",
  // 语言类型zh、en
  i18n: "zh",
  // 消息框消失时间
  messageDuration: 3e3,
  // 在哪些环境下显示高亮错误 ['development', 'production']
  errorLog: "development",
  // 是否开启登录拦截
  loginInterception: true,
  // 是否开启登录RSA加密
  loginRSA: false,
  // intelligence(前端导出路由)和all(后端导出路由)两种方式
  authentication: "all",
  // 是否支持游客模式，支持情况下，访问白名单，可查看所有asyncRoutes
  supportVisit: false,
  // 是否开启roles字段进行角色权限控制(如果是all模式后端完全处理角色并进行json组装，可设置false不处理路由中的roles字段)
  rolesControl: true,
  // vertical column comprehensive common布局时是否只保持一个子菜单的展开
  uniqueOpened: false,
  // vertical column comprehensive common布局时默认展开的菜单path，使用逗号隔开建议只展开一个
  defaultOpeneds: [
    "/vab/icon",
    "/vab/table",
    "/vab/editor",
    "/vab/form",
    "/operate/dynamicSegment",
    "/operate/menu1/menu11/menu111",
    "/other/iframe"
  ],
  // 需要加loading层的请求，防止重复提交
  debounce: ["doEdit"],
  // 分栏布局和综合布局时，是否点击一级菜单默认开启二级菜单(默认第一个，可通过redirect自定义)
  openFirstMenu: true,
  // 是否持有化多标签页
  persistenceTab: true
};

// src/config/theme.config.ts
var themeConfig = {
  //布局支持：分栏布局column、纵向布局vertical、横向布局horizontal、瀑布布局fall
  layout: "column",
  //主题支持：默认default、简洁plain、科技technology
  themeName: "default",
  //菜单宽度，仅支持px，建议大小：266px、277px、288px，其余尺寸会影响美观
  menuWidth: "266px",
  //分栏风格：横向风格horizontal、纵向风格vertical、卡片风格card、箭头风格arrow、半圆风格semicircle
  columnStyle: "card",
  //颜色
  color: "#4e88f3",
  //菜单背景跟随配色
  isFollow: false,
  //是否固定头部固定
  fixedHeader: true,
  //是否开启顶部进度条
  showProgressBar: true,
  //是否开启页脚
  showFooter: false,
  //是否开启标签页
  showTabs: true,
  //显示标签页时标签页样式：卡片风格card、灵动风格smart、圆滑风格smooth、矩形风格rect
  tabsBarStyle: "card",
  //是否显示标签页图标
  showTabsIcon: true,
  //是否开启语言选择组件
  showLanguage: true,
  //是否开启刷新组件
  showRefresh: true,
  //是否开启搜索组件
  showSearch: true,
  //是否开启主题组件
  showTheme: true,
  //是否开启通知组件
  showNotice: true,
  //是否开启全屏组件
  showFullScreen: true,
  //是否开启右侧悬浮窗
  showThemeSetting: true,
  //是否开启暗黑组件
  showDark: true,
  //否默认收起左侧菜单
  foldSidebar: false,
  //是否开启页面动画  value为空：无动画、el-fade-in-linear、el-fade-in、el-zoom-in-center、el-zoom-in-top、el-zoom-in-bottom。
  pageTransition: "",
  // 圆角（单位px，类型必须为数字）
  radius: 5,
  // 是否开启锁屏
  showLock: true,
  // 是否开启颜色选择器组件
  showColorPicker: true,
  // 色弱
  colorWeakness: false
};

// src/config/index.ts
var config = {
  ...cliConfig,
  ...netConfig,
  ...settingConfig,
  ...themeConfig
};
var {
  abbreviation,
  assetsDir,
  authentication,
  base,
  chunkSizeWarningLimit,
  color,
  colorWeakness,
  columnStyle,
  compress,
  contentType,
  copyright,
  cssCodeSplit,
  debounce,
  defaultOpeneds,
  errorLog,
  exclude,
  fixedHeader,
  foldSidebar,
  https,
  i18n,
  include,
  isFollow,
  isHashRouterMode,
  keepAliveMaxNum,
  layout,
  loadingText,
  localEnabled,
  loginInterception,
  loginRSA,
  logo,
  menuWidth,
  messageDuration,
  messageName,
  minify,
  noDebugger,
  open,
  openFirstMenu,
  outDir,
  outputHash,
  pageTransition,
  persistenceTab,
  port,
  prodEnabled,
  pwa,
  pwaDev,
  radius,
  recordRoute,
  report,
  reportCompressedSize,
  rolesControl,
  routesWhiteList,
  showColorPicker,
  showDark,
  showFooter,
  showFullScreen,
  showLanguage,
  showLock,
  showNotice,
  showProgressBar,
  showRefresh,
  showSearch,
  showTabs,
  showTabsIcon,
  showTheme,
  showThemeSetting,
  statusName,
  storage,
  successCode,
  supportVisit,
  tabsBarStyle,
  themeName,
  timeout,
  title,
  titleReverse,
  titleSeparator,
  tokenName,
  tokenTableName,
  uniqueOpened
} = config;

// library/build/index.ts
import vue from "file:///F:/puma-next/node_modules/.pnpm/@vitejs+plugin-vue@5.0.5_vite@5.3.4_vue@3.4.32/node_modules/@vitejs/plugin-vue/dist/index.mjs";
import vueJsx from "file:///F:/puma-next/node_modules/.pnpm/@vitejs+plugin-vue-jsx@4.0.0_vite@5.3.4_vue@3.4.32/node_modules/@vitejs/plugin-vue-jsx/dist/index.mjs";
import chokidar from "file:///F:/puma-next/node_modules/.pnpm/chokidar@3.6.0/node_modules/chokidar/index.js";
import dayjs from "file:///F:/puma-next/node_modules/.pnpm/dayjs@1.11.11/node_modules/dayjs/dayjs.min.js";
import pc from "file:///F:/puma-next/node_modules/.pnpm/picocolors@1.0.1/node_modules/picocolors/picocolors.js";
import UnoCss from "file:///F:/puma-next/node_modules/.pnpm/unocss@0.62.2_postcss@8.4.39_rollup@2.79.1_vite@5.3.4/node_modules/unocss/dist/vite.mjs";
import VueDevtools from "file:///F:/puma-next/node_modules/.pnpm/vite-plugin-vue-devtools@7.3.6_rollup@2.79.1_vite@5.3.4_vue@3.4.32/node_modules/vite-plugin-vue-devtools/dist/vite.mjs";

// library/build/banner/index.ts
import banner from "file:///F:/puma-next/node_modules/.pnpm/vite-plugin-banner@0.7.1/node_modules/vite-plugin-banner/dist/index.mjs";
var createBanner = () => {
  return [
    banner(
      ` build: Vue Shop Vite 
     copyright: https://vue-admin-beautiful.com/shop-vite  
     time: ${process.env.VITE_APP_UPDATE_TIME} 
`
    )
  ];
};

// library/build/compress/index.ts
import compressPlugin from "file:///F:/puma-next/node_modules/.pnpm/vite-plugin-compression@0.5.1_vite@5.3.4/node_modules/vite-plugin-compression/dist/index.mjs";
var createCompress = (compress2) => {
  if (compress2 === "brotli") {
    return compressPlugin({
      ext: ".br",
      algorithm: "brotliCompress"
    });
  }
  if (compress2 === "gzip" || compress2) {
    return compressPlugin({
      ext: ".gz"
    });
  }
  return [];
};

// library/build/https/index.ts
import basicSsl from "file:///F:/puma-next/node_modules/.pnpm/@vitejs+plugin-basic-ssl@1.1.0_vite@5.3.4/node_modules/@vitejs/plugin-basic-ssl/dist/index.mjs";
var createHttps = () => {
  return basicSsl();
};

// library/build/mock/index.ts
import { viteMockServe } from "file:///F:/puma-next/node_modules/.pnpm/vite-plugin-mock@2.9.8_mockjs@1.1.0_vite@5.3.4/node_modules/vite-plugin-mock/dist/index.js";
var createMock = (localEnabled2, prodEnabled2) => {
  return viteMockServe({
    logger: false,
    ignore: /^index/,
    localEnabled: localEnabled2,
    prodEnabled: prodEnabled2,
    injectCode: `
      import { setupProdMockServer } from '/mock/index'
      setupProdMockServer()
      `
  });
};

// library/build/svgSprite/index.ts
import path from "node:path";
import { createSvgIconsPlugin } from "file:///F:/puma-next/node_modules/.pnpm/vite-plugin-svg-icons@2.0.1_vite@5.3.4/node_modules/vite-plugin-svg-icons/dist/index.mjs";
var createSvgIcons = () => {
  return createSvgIconsPlugin({
    iconDirs: [path.resolve(process.cwd(), "src/icon")],
    symbolId: "vab-icon-[name]"
    // svgoOptions: false,
  });
};

// library/build/unplugin/index.ts
import unpluginAutoImport from "file:///F:/puma-next/node_modules/.pnpm/unplugin-auto-import@0.17.8_@vueuse+core@10.11.0_rollup@2.79.1/node_modules/unplugin-auto-import/dist/vite.js";
import { ElementPlusResolver } from "file:///F:/puma-next/node_modules/.pnpm/unplugin-vue-components@0.27.3_rollup@2.79.1_vue@3.4.32/node_modules/unplugin-vue-components/dist/resolvers.js";
import unpluginVueComponent from "file:///F:/puma-next/node_modules/.pnpm/unplugin-vue-components@0.27.3_rollup@2.79.1_vue@3.4.32/node_modules/unplugin-vue-components/dist/vite.js";
var createUnPlugin = (env) => {
  return [
    unpluginAutoImport({
      imports: [
        "vue",
        "pinia",
        "vue-i18n",
        "vue-router",
        "@vueuse/core",
        {
          axios: [["default", "axios"]]
        }
      ],
      dts: "./auto-imports.d.ts",
      dirs: ["src/hooks"]
    }),
    unpluginVueComponent({
      // 将公用组件放到library/components文件夹下即可实现自动导入
      // 一定要注意导入的越多网页加载也慢，如无必要请勿修改此配置
      dirs: ["library/components", "src/plugins", "src/**/vabAutoComponents"],
      dts: "./components.d.ts",
      resolvers: [
        ElementPlusResolver({
          importStyle: false
          // 必须设置false，否则会严重影响开发体验
        })
      ]
    })
  ];
};

// library/build/visualizer/index.ts
import { visualizer } from "file:///F:/puma-next/node_modules/.pnpm/rollup-plugin-visualizer@5.12.0_rollup@2.79.1/node_modules/rollup-plugin-visualizer/dist/plugin/index.js";
var createVisualizer = () => {
  return visualizer({
    filename: "stats.html",
    title: "Rollup Stats",
    gzipSize: true,
    brotliSize: true,
    emitFile: true
  });
};

// library/build/index.ts
var viteApp = "VITE_APP_";
var viteUser = "VITE_USER_";
var createVitePlugin = (env) => {
  const vitePlugins = [vue()];
  const userName = env[`${viteApp}GITHUB_USER_NAME`];
  const nodeEnv = env[`${viteUser}NODE_ENV`];
  const isEmpty = (value) => {
    return value == void 0 || value == "" || value == null;
  };
  if (isEmpty(userName)) return;
  console.log(nodeEnv, userName);
  vitePlugins.push(
    vueJsx(),
    UnoCss(),
    createUnPlugin(env),
    createMock(localEnabled, prodEnabled),
    createSvgIcons(),
    createBanner()
  );
  if (nodeEnv == "development") vitePlugins.push(VueDevtools());
  if (compress) vitePlugins.push(createCompress(compress));
  if (https) vitePlugins.push(createHttps());
  if (report) vitePlugins.push(createVisualizer());
  return vitePlugins;
};
var createWatch = (env) => {
  const nodeEnv = env[`${viteUser}NODE_ENV`];
  if (nodeEnv === "development") {
    chokidar.watch("./src/views").on("change", (path2) => {
      if (path2.endsWith("vue")) {
        console.log(
          `
${pc.gray(dayjs().format("HH:mm:ss"))} ${pc.cyan("[Vue Shop Vite]")} ${pc.cyan(`http://localhost:${port}/`)} ${pc.green(
            "update success"
          )} `
        );
      }
    });
  }
};

// vite.config.ts
var __vite_injected_original_dirname = "F:\\puma-next";
var lastBuildTime = dayjs2().format("YYYY-MM-DD HH:mm:ss");
var vite_config_default = defineConfig(({ mode }) => {
  process.env["VITE_APP_UPDATE_TIME"] = lastBuildTime;
  process.env["VITE_USER_NODE_ENV"] = mode;
  const root = process.cwd();
  const env = loadEnv(mode, root);
  createWatch(env);
  console.log(lastBuildTime);
  return {
    base,
    root,
    server: {
      open,
      port,
      hmr: {
        overlay: true
      },
      host: "0.0.0.0",
      warmup: {
        clientFiles: ["./index.html", "./library/{components,layouts}/*", "./src/{views,plugins}/*"]
      },
      https,
      fs: {
        cachedChecks: true
      }
    },
    resolve: {
      alias: {
        "~/": `${resolve(__vite_injected_original_dirname, ".")}/`,
        "/@/": `/${resolve(__vite_injected_original_dirname, "src")}/`,
        "/@vab/": `/${resolve(__vite_injected_original_dirname, "library")}/`
      }
    },
    optimizeDeps: {
      include,
      exclude
    },
    build: {
      assetsDir,
      chunkSizeWarningLimit,
      cssCodeSplit,
      outDir,
      reportCompressedSize,
      rollupOptions: {
        onwarn: () => {
          return;
        },
        output: {
          chunkFileNames: outputHash ? "static/js/[name]-[hash].js" : "static/js/[name].js",
          entryFileNames: outputHash ? "static/js/[name]-[hash].js" : "static/js/[name].js",
          assetFileNames: outputHash ? "static/[ext]/[name]-[hash].[ext]" : "static/[ext]/[name].[ext]",
          manualChunks: {
            "vsc-element-plus": ["element-plus"],
            "vsc-nprogress": ["nprogress"],
            "vsv-icon": ["vsv-icon"],
            "vsv-echarts": ["echarts"]
          }
        }
      },
      minify,
      target: "es2015",
      sourcemap: false
    },
    css: {
      postcss: {
        plugins: [
          autoprefixer({ grid: true }),
          {
            postcssPlugin: "internal:charset-removal",
            AtRule: {
              charset: (atRule) => {
                if (atRule.name === "charset") atRule.remove();
              }
            }
          }
        ]
      },
      preprocessorOptions: {
        scss: {
          sassOptions: { outputStyle: "expanded" }
          // additionalData(content: string, loaderContext: string) {
          //   return ['variables.scss'].includes(basename(loaderContext))
          //     ? content
          //     : `@use "~/library/styles/variables.scss" as *;${content}`
          // },
        }
      },
      devSourcemap: true
    },
    plugins: createVitePlugin(env),
    define: {
      // 如果您必须使用华为组件库且打包报错，请放开该行，放开注释后会将您的环境变量暴露给华为组件库
      // 'process.env': { ...process.env },
    }
  };
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiLCAic3JjL2NvbmZpZy9jbGkuY29uZmlnLnRzIiwgInNyYy9jb25maWcvbmV0LmNvbmZpZy50cyIsICJzcmMvY29uZmlnL3NldHRpbmcuY29uZmlnLnRzIiwgInNyYy9jb25maWcvdGhlbWUuY29uZmlnLnRzIiwgInNyYy9jb25maWcvaW5kZXgudHMiLCAibGlicmFyeS9idWlsZC9pbmRleC50cyIsICJsaWJyYXJ5L2J1aWxkL2Jhbm5lci9pbmRleC50cyIsICJsaWJyYXJ5L2J1aWxkL2NvbXByZXNzL2luZGV4LnRzIiwgImxpYnJhcnkvYnVpbGQvaHR0cHMvaW5kZXgudHMiLCAibGlicmFyeS9idWlsZC9tb2NrL2luZGV4LnRzIiwgImxpYnJhcnkvYnVpbGQvc3ZnU3ByaXRlL2luZGV4LnRzIiwgImxpYnJhcnkvYnVpbGQvdW5wbHVnaW4vaW5kZXgudHMiLCAibGlicmFyeS9idWlsZC92aXN1YWxpemVyL2luZGV4LnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiRjpcXFxccHVtYS1uZXh0XCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJGOlxcXFxwdW1hLW5leHRcXFxcdml0ZS5jb25maWcudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0Y6L3B1bWEtbmV4dC92aXRlLmNvbmZpZy50c1wiO2ltcG9ydCBhdXRvcHJlZml4ZXIgZnJvbSAnYXV0b3ByZWZpeGVyJ1xuaW1wb3J0IGRheWpzIGZyb20gJ2RheWpzJ1xuaW1wb3J0IHsgcmVzb2x2ZSB9IGZyb20gJ25vZGU6cGF0aCdcbmltcG9ydCB0eXBlIHsgQ29uZmlnRW52LCBVc2VyQ29uZmlnIH0gZnJvbSAndml0ZSdcbmltcG9ydCB7IGRlZmluZUNvbmZpZywgbG9hZEVudiB9IGZyb20gJ3ZpdGUnXG5pbXBvcnQge1xuICBhc3NldHNEaXIsXG4gIGJhc2UsXG4gIGNodW5rU2l6ZVdhcm5pbmdMaW1pdCxcbiAgY3NzQ29kZVNwbGl0LFxuICBleGNsdWRlLFxuICBodHRwcyxcbiAgaW5jbHVkZSxcbiAgbWluaWZ5LFxuICBvcGVuLFxuICBvdXREaXIsXG4gIG91dHB1dEhhc2gsXG4gIHBvcnQsXG4gIHJlcG9ydENvbXByZXNzZWRTaXplLFxufSBmcm9tICcvQC9jb25maWcnXG5pbXBvcnQgeyBjcmVhdGVWaXRlUGx1Z2luLCBjcmVhdGVXYXRjaCB9IGZyb20gJy9AdmFiL2J1aWxkJ1xuXG5jb25zdCBsYXN0QnVpbGRUaW1lID0gZGF5anMoKS5mb3JtYXQoJ1lZWVktTU0tREQgSEg6bW06c3MnKVxuXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoKHsgbW9kZSB9OiBDb25maWdFbnYpOiBVc2VyQ29uZmlnID0+IHtcbiAgcHJvY2Vzcy5lbnZbJ1ZJVEVfQVBQX1VQREFURV9USU1FJ10gPSBsYXN0QnVpbGRUaW1lXG4gIHByb2Nlc3MuZW52WydWSVRFX1VTRVJfTk9ERV9FTlYnXSA9IG1vZGVcbiAgY29uc3Qgcm9vdCA9IHByb2Nlc3MuY3dkKClcbiAgY29uc3QgZW52ID0gbG9hZEVudihtb2RlLCByb290KVxuICBjcmVhdGVXYXRjaChlbnYpXG4gIGNvbnNvbGUubG9nKGxhc3RCdWlsZFRpbWUpXG5cbiAgcmV0dXJuIHtcbiAgICBiYXNlLFxuICAgIHJvb3QsXG4gICAgc2VydmVyOiB7XG4gICAgICBvcGVuLFxuICAgICAgcG9ydCxcbiAgICAgIGhtcjoge1xuICAgICAgICBvdmVybGF5OiB0cnVlLFxuICAgICAgfSxcbiAgICAgIGhvc3Q6ICcwLjAuMC4wJyxcbiAgICAgIHdhcm11cDoge1xuICAgICAgICBjbGllbnRGaWxlczogWycuL2luZGV4Lmh0bWwnLCAnLi9saWJyYXJ5L3tjb21wb25lbnRzLGxheW91dHN9LyonLCAnLi9zcmMve3ZpZXdzLHBsdWdpbnN9LyonXSxcbiAgICAgIH0sXG4gICAgICBodHRwcyxcbiAgICAgIGZzOiB7XG4gICAgICAgIGNhY2hlZENoZWNrczogdHJ1ZSxcbiAgICAgIH0sXG4gICAgfSxcbiAgICByZXNvbHZlOiB7XG4gICAgICBhbGlhczoge1xuICAgICAgICAnfi8nOiBgJHtyZXNvbHZlKF9fZGlybmFtZSwgJy4nKX0vYCxcbiAgICAgICAgJy9ALyc6IGAvJHtyZXNvbHZlKF9fZGlybmFtZSwgJ3NyYycpfS9gLFxuICAgICAgICAnL0B2YWIvJzogYC8ke3Jlc29sdmUoX19kaXJuYW1lLCAnbGlicmFyeScpfS9gLFxuICAgICAgfSxcbiAgICB9LFxuICAgIG9wdGltaXplRGVwczoge1xuICAgICAgaW5jbHVkZSxcbiAgICAgIGV4Y2x1ZGUsXG4gICAgfSxcbiAgICBidWlsZDoge1xuICAgICAgYXNzZXRzRGlyLFxuICAgICAgY2h1bmtTaXplV2FybmluZ0xpbWl0LFxuICAgICAgY3NzQ29kZVNwbGl0LFxuICAgICAgb3V0RGlyLFxuICAgICAgcmVwb3J0Q29tcHJlc3NlZFNpemUsXG4gICAgICByb2xsdXBPcHRpb25zOiB7XG4gICAgICAgIG9ud2FybjogKCkgPT4ge1xuICAgICAgICAgIHJldHVyblxuICAgICAgICB9LFxuICAgICAgICBvdXRwdXQ6IHtcbiAgICAgICAgICBjaHVua0ZpbGVOYW1lczogb3V0cHV0SGFzaCA/ICdzdGF0aWMvanMvW25hbWVdLVtoYXNoXS5qcycgOiAnc3RhdGljL2pzL1tuYW1lXS5qcycsXG4gICAgICAgICAgZW50cnlGaWxlTmFtZXM6IG91dHB1dEhhc2ggPyAnc3RhdGljL2pzL1tuYW1lXS1baGFzaF0uanMnIDogJ3N0YXRpYy9qcy9bbmFtZV0uanMnLFxuICAgICAgICAgIGFzc2V0RmlsZU5hbWVzOiBvdXRwdXRIYXNoID8gJ3N0YXRpYy9bZXh0XS9bbmFtZV0tW2hhc2hdLltleHRdJyA6ICdzdGF0aWMvW2V4dF0vW25hbWVdLltleHRdJyxcbiAgICAgICAgICBtYW51YWxDaHVua3M6IHtcbiAgICAgICAgICAgICd2c2MtZWxlbWVudC1wbHVzJzogWydlbGVtZW50LXBsdXMnXSxcbiAgICAgICAgICAgICd2c2MtbnByb2dyZXNzJzogWyducHJvZ3Jlc3MnXSxcbiAgICAgICAgICAgICd2c3YtaWNvbic6IFsndnN2LWljb24nXSxcbiAgICAgICAgICAgICd2c3YtZWNoYXJ0cyc6IFsnZWNoYXJ0cyddLFxuICAgICAgICAgIH0sXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAgbWluaWZ5LFxuICAgICAgdGFyZ2V0OiAnZXMyMDE1JyxcbiAgICAgIHNvdXJjZW1hcDogZmFsc2UsXG4gICAgfSxcbiAgICBjc3M6IHtcbiAgICAgIHBvc3Rjc3M6IHtcbiAgICAgICAgcGx1Z2luczogW1xuICAgICAgICAgIGF1dG9wcmVmaXhlcih7IGdyaWQ6IHRydWUgfSkgYXMgYW55LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHBvc3Rjc3NQbHVnaW46ICdpbnRlcm5hbDpjaGFyc2V0LXJlbW92YWwnLFxuICAgICAgICAgICAgQXRSdWxlOiB7XG4gICAgICAgICAgICAgIGNoYXJzZXQ6IChhdFJ1bGU6IHsgbmFtZTogc3RyaW5nOyByZW1vdmU6ICgpID0+IHZvaWQgfSkgPT4ge1xuICAgICAgICAgICAgICAgIGlmIChhdFJ1bGUubmFtZSA9PT0gJ2NoYXJzZXQnKSBhdFJ1bGUucmVtb3ZlKClcbiAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICBwcmVwcm9jZXNzb3JPcHRpb25zOiB7XG4gICAgICAgIHNjc3M6IHtcbiAgICAgICAgICBzYXNzT3B0aW9uczogeyBvdXRwdXRTdHlsZTogJ2V4cGFuZGVkJyB9LFxuICAgICAgICAgIC8vIGFkZGl0aW9uYWxEYXRhKGNvbnRlbnQ6IHN0cmluZywgbG9hZGVyQ29udGV4dDogc3RyaW5nKSB7XG4gICAgICAgICAgLy8gICByZXR1cm4gWyd2YXJpYWJsZXMuc2NzcyddLmluY2x1ZGVzKGJhc2VuYW1lKGxvYWRlckNvbnRleHQpKVxuICAgICAgICAgIC8vICAgICA/IGNvbnRlbnRcbiAgICAgICAgICAvLyAgICAgOiBgQHVzZSBcIn4vbGlicmFyeS9zdHlsZXMvdmFyaWFibGVzLnNjc3NcIiBhcyAqOyR7Y29udGVudH1gXG4gICAgICAgICAgLy8gfSxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICBkZXZTb3VyY2VtYXA6IHRydWUsXG4gICAgfSxcbiAgICBwbHVnaW5zOiBjcmVhdGVWaXRlUGx1Z2luKGVudiksXG4gICAgZGVmaW5lOiB7XG4gICAgICAvLyBcdTU5ODJcdTY3OUNcdTYwQThcdTVGQzVcdTk4N0JcdTRGN0ZcdTc1MjhcdTUzNEVcdTRFM0FcdTdFQzRcdTRFRjZcdTVFOTNcdTRFMTRcdTYyNTNcdTUzMDVcdTYyQTVcdTk1MTlcdUZGMENcdThCRjdcdTY1M0VcdTVGMDBcdThCRTVcdTg4NENcdUZGMENcdTY1M0VcdTVGMDBcdTZDRThcdTkxQ0FcdTU0MEVcdTRGMUFcdTVDMDZcdTYwQThcdTc2ODRcdTczQUZcdTU4ODNcdTUzRDhcdTkxQ0ZcdTY2QjRcdTk3MzJcdTdFRDlcdTUzNEVcdTRFM0FcdTdFQzRcdTRFRjZcdTVFOTNcbiAgICAgIC8vICdwcm9jZXNzLmVudic6IHsgLi4ucHJvY2Vzcy5lbnYgfSxcbiAgICB9LFxuICB9XG59KVxuIiwgImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJGOlxcXFxwdW1hLW5leHRcXFxcc3JjXFxcXGNvbmZpZ1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiRjpcXFxccHVtYS1uZXh0XFxcXHNyY1xcXFxjb25maWdcXFxcY2xpLmNvbmZpZy50c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vRjovcHVtYS1uZXh0L3NyYy9jb25maWcvY2xpLmNvbmZpZy50c1wiOy8qKlxuICogQGRlc2NyaXB0aW9uIFx1NUJGQ1x1NTFGQWNsaVx1OTE0RFx1N0Y2RVx1RkYwQ1x1NEVFNVx1NEUwQlx1NjI0MFx1NjcwOVx1OTE0RFx1N0Y2RVx1NEZFRVx1NjUzOVx1OTcwMFx1ODk4MVx1OTFDRFx1NTQyRlx1OTg3OVx1NzZFRVxuICovXG5leHBvcnQgY29uc3QgY2xpQ29uZmlnOiB7IFtrZXk6IHN0cmluZ106IHN0cmluZyB8IG51bWJlciB8IGJvb2xlYW4gfCBBcnJheTxzdHJpbmc+IH0gPSB7XG4gIC8vIGhhc2hcdTZBMjFcdTVGMEZcdTY1RjZcdTU3MjhcdTRFMERcdTc4NkVcdTVCOUFcdTRFOENcdTdFQTdcdTc2RUVcdTVGNTVcdTU0MERcdTc5RjBcdTc2ODRcdTYwQzVcdTUxQjVcdTRFMEJcdTVFRkFcdThCQUVcdTRGN0ZcdTc1MjhcIlwiXHU2MjE2XCIuL1wiXHU2NzY1XHU0RUUzXHU4ODY4XHU3NkY4XHU1QkY5XHU4REVGXHU1Rjg0XG4gIC8vIGhpc3RvcnlcdTZBMjFcdTVGMEZcdTlFRDhcdThCQTRcdTRGN0ZcdTc1MjhcIi9cIlx1NjIxNlwiL1x1NEU4Q1x1N0VBN1x1NzZFRVx1NUY1NS9cIlx1RkYwQ1x1NTNFQVx1NjcwOWhhc2hcdTY1RjZiYXNlXHU1M0VGXHU0RUU1XHU0RTNBXHU3QTdBXHVGRjBDXHU1OTgyXHU2NzlDXHU2MEE4XHU5MTREXHU3RjZFXHU0RTg2aGlzdG9yeVx1NkEyMVx1NUYwRlx1OTBBM1x1NEU0OFx1NkI2NFx1OTg3OVx1NEUwRFx1NTNFRlx1NEUzQVx1N0E3QVx1RkYwMVxuICBiYXNlOiAnL25leHQvJyxcbiAgLy8gXHU3NTFGXHU0RUE3XHU3M0FGXHU1ODgzXHU2Nzg0XHU1RUZBXHU2NTg3XHU0RUY2XHU3Njg0XHU3NkVFXHU1RjU1XHU1NDBEXG4gIG91dERpcjogJ2Rpc3QnLFxuICAvLyBcdTY1M0VcdTdGNkVcdTc1MUZcdTYyMTBcdTc2ODRcdTk3NTlcdTYwMDFcdThENDRcdTZFOTAgKGpzXHUzMDAxY3NzXHUzMDAxaW1nXHUzMDAxZm9udHMpIFx1NzY4NFx1NzZFRVx1NUY1NVx1MzAwMlxuICBhc3NldHNEaXI6ICdzdGF0aWMnLFxuICAvLyBcdTVGMDBcdTUzRDFcdTczQUZcdTU4ODNcdTdBRUZcdTUzRTNcdTUzRjdcbiAgcG9ydDogNTMwMCxcbiAgLy8gcHdhXG4gIHB3YTogZmFsc2UsXG4gIC8vIHB3YURldlxuICBwd2FEZXY6IGZhbHNlLFxuICAvLyBidWlsZFx1NjVGNlx1ODlDNFx1NUI5QVx1ODlFNlx1NTNEMVx1OEI2Nlx1NTQ0QVx1NzY4NCBjaHVuayBcdTU5MjdcdTVDMEZcdTMwMDJcdUZGMDhcdTRFRTUga2JzIFx1NEUzQVx1NTM1NVx1NEY0RFx1RkYwOVxuICBjaHVua1NpemVXYXJuaW5nTGltaXQ6IDIwNDgwLFxuICAvLyBcdTVGMDBcdTUzRDFcdTY3MERcdTUyQTFcdTU2NjhcdTU0MkZcdTUyQThcdTY1RjZcdUZGMENcdTgxRUFcdTUyQThcdTU3MjhcdTZENEZcdTg5QzhcdTU2NjhcdTRFMkRcdTYyNTNcdTVGMDBcdTVFOTRcdTc1MjhcdTdBMEJcdTVFOEZcbiAgb3BlbjogdHJ1ZSxcbiAgLy8gYnVpbGRcdTY1RjZcdTU0MkZcdTc1MjgvXHU3OTgxXHU3NTI4IENTUyBcdTRFRTNcdTc4MDFcdTYyQzZcdTUyMDZcbiAgY3NzQ29kZVNwbGl0OiB0cnVlLFxuICAvLyBcdTU0MkZcdTc1MjgvXHU3OTgxXHU3NTI4IGd6aXAgXHU1MzhCXHU3RjI5XHU1OTI3XHU1QzBGXHU2MkE1XHU1NDRBXG4gIHJlcG9ydENvbXByZXNzZWRTaXplOiBmYWxzZSxcbiAgLy8gXHU2REY3XHU2REM2XHU1NjY4IGJvb2xlYW4gfCAndGVyc2VyJyB8ICdlc2J1aWxkJ1xuICBtaW5pZnk6ICdlc2J1aWxkJyxcbiAgLy8gXHU2MjUzXHU1MzA1XHU1NDBFXHU3Njg0XHU2NTg3XHU0RUY2XHU2NjJGXHU1NDI2XHU1RjAwXHU1NDJGaGFzaFxuICBvdXRwdXRIYXNoOiB0cnVlLFxuICAvLyBcdTVGMDBcdTUzRDFcdTczQUZcdTU4ODNcdTY2MkZcdTU0MjZcdTU0MkZcdTc1Mjhtb2NrXG4gIGxvY2FsRW5hYmxlZDogdHJ1ZSxcbiAgLy8gXHU3NTFGXHU0RUE3XHU3M0FGXHU1ODgzXHU2NjJGXHU1NDI2XHU1NDJGXHU3NTI4bW9ja1xuICBwcm9kRW5hYmxlZDogdHJ1ZSxcbiAgLy8gXHU1RjAwXHU1NDJGXHU0RUUzXHU3ODAxXHU1MzhCXHU3RjI5IGJvb2xlYW4gfCAnZ3ppcCcgfCAnYnJvdGxpJ1xuICBjb21wcmVzczogZmFsc2UsXG4gIC8vIFx1OTcwMFx1ODk4MVx1N0YxM1x1NUI1OFx1NTIzMG5vZGVfbW9kdWxlcy8udml0ZVx1NzY4NFx1NkEyMVx1NTc1N1xuICBpbmNsdWRlOiBbJ2VsZW1lbnQtcGx1cyddLFxuICAvLyBcdTRFMERcdTk3MDBcdTg5ODFcdTdGMTNcdTVCNThcdTUyMzBub2RlX21vZHVsZXMvLnZpdGVcdTc2ODRcdTZBMjFcdTU3NTdcbiAgZXhjbHVkZTogW10sXG4gIC8vIFx1NUYwMFx1NTNEMVx1NzNBRlx1NTg4M1x1NUYwMFx1NTQyRmh0dHBzXG4gIGh0dHBzOiBmYWxzZSxcbiAgLy8gXHU1RjAwXHU1NDJGXHU2MjUzXHU1MzA1XHU1MjA2XHU2NzkwXG4gIHJlcG9ydDogZmFsc2UsXG4gIC8vIFx1Nzk4MVx1NkI2Mlx1NTcyOFx1NzUxRlx1NEVBN1x1NzNBRlx1NTg4M1x1NEUwQlx1NEY3Rlx1NzUyOFx1OEMwM1x1OEJENVxuICBub0RlYnVnZ2VyOiB0cnVlLFxufVxuIiwgImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJGOlxcXFxwdW1hLW5leHRcXFxcc3JjXFxcXGNvbmZpZ1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiRjpcXFxccHVtYS1uZXh0XFxcXHNyY1xcXFxjb25maWdcXFxcbmV0LmNvbmZpZy50c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vRjovcHVtYS1uZXh0L3NyYy9jb25maWcvbmV0LmNvbmZpZy50c1wiOy8qKlxuICogQGRlc2NyaXB0aW9uIFx1NUJGQ1x1NTFGQVx1N0Y1MVx1N0VEQ1x1OTE0RFx1N0Y2RVxuICogQGRlc2NyaXB0aW9uIHZpdGVcdTcyNDhcdTY3MkNcdTY1RTBcdTZDRDVcdTU3MjhuZXQuY29uZmlnLmpzXHU5MTREXHU3RjZFXHU1MTY4XHU1QzQwYXBpXHVGRjBDXHU1RjAwXHU1M0QxXHU3M0FGXHU1ODgzXHU1M0JCLmVudi5kZXZlbG9wbWVudFx1NjUzOVx1RkYwQ1x1NzUxRlx1NEVBN1x1NzNBRlx1NTg4M1x1NTNCQi5lbnYucHJvZHVjdGlvblx1NjUzOVx1RkYwQ1x1NkQ0Qlx1OEJENVx1NzNBRlx1NTg4M1x1NTNCQi5lbnYudGVzdFx1NjUzOVxuICoqL1xuZXhwb3J0IGNvbnN0IG5ldENvbmZpZzoge1xuICBba2V5OiBzdHJpbmddOiBzdHJpbmcgfCBudW1iZXIgfCBBcnJheTxudW1iZXIgfCBzdHJpbmc+XG59ID0ge1xuICAvLyBcdTkxNERcdTU0MEVcdTdBRUZcdTY1NzBcdTYzNkVcdTc2ODRcdTYzQTVcdTY1MzZcdTY1QjlcdTVGMEZhcHBsaWNhdGlvbi9qc29uO2NoYXJzZXQ9VVRGLTggXHU2MjE2IGFwcGxpY2F0aW9uL3gtd3d3LWZvcm0tdXJsZW5jb2RlZDtjaGFyc2V0PVVURi04XG4gIGNvbnRlbnRUeXBlOiAnYXBwbGljYXRpb24vanNvbjtjaGFyc2V0PVVURi04JyxcbiAgLy8gXHU2NzAwXHU5NTdGXHU4QkY3XHU2QzQyXHU2NUY2XHU5NUY0XG4gIHRpbWVvdXQ6IDEwMDAwLFxuICAvLyBcdTY0Q0RcdTRGNUNcdTZCNjNcdTVFMzhjb2RlXHVGRjBDXHU2NTJGXHU2MzAxU3RyaW5nXHUzMDAxQXJyYXlcdTMwMDFpbnRcdTU5MUFcdTc5Q0RcdTdDN0JcdTU3OEJcbiAgc3VjY2Vzc0NvZGU6IFsyMDAsIDAsICcyMDAnLCAnMCddLFxuICAvLyBcdTY1NzBcdTYzNkVcdTcyQjZcdTYwMDFcdTc2ODRcdTVCNTdcdTZCQjVcdTU0MERcdTc5RjBcbiAgc3RhdHVzTmFtZTogJ2NvZGUnLFxuICAvLyBcdTcyQjZcdTYwMDFcdTRGRTFcdTYwNkZcdTc2ODRcdTVCNTdcdTZCQjVcdTU0MERcdTc5RjBcbiAgbWVzc2FnZU5hbWU6ICdtc2cnLFxufVxuIiwgImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJGOlxcXFxwdW1hLW5leHRcXFxcc3JjXFxcXGNvbmZpZ1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiRjpcXFxccHVtYS1uZXh0XFxcXHNyY1xcXFxjb25maWdcXFxcc2V0dGluZy5jb25maWcudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0Y6L3B1bWEtbmV4dC9zcmMvY29uZmlnL3NldHRpbmcuY29uZmlnLnRzXCI7LyoqXG4gKiBAZGVzY3JpcHRpb24gXHU1QkZDXHU1MUZBXHU5MDFBXHU3NTI4XHU5MTREXHU3RjZFXG4gKi9cbmV4cG9ydCBjb25zdCBzZXR0aW5nQ29uZmlnOiB7XG4gIFtrZXk6IHN0cmluZ106IHN0cmluZyB8IGJvb2xlYW4gfCBudW1iZXIgfCBBcnJheTxzdHJpbmc+XG59ID0ge1xuICAvLyBcdTY4MDdcdTk4OThcdUZGMENcdTZCNjRcdTk4NzlcdTRGRUVcdTY1MzlcdTU0MEVcdTk3MDBcdTg5ODFcdTkxQ0RcdTU0MkZcdTk4NzlcdTc2RUVcdUZGMDFcdUZGMDFcdUZGMDEgKFx1NTMwNVx1NjJFQ1x1NTIxRFx1NkIyMVx1NTJBMFx1OEY3RFx1OTZFQVx1ODJCMVx1NUM0Rlx1NzY4NFx1NjgwN1x1OTg5OCBcdTk4NzVcdTk3NjJcdTc2ODRcdTY4MDdcdTk4OTggXHU2RDRGXHU4OUM4XHU1NjY4XHU3Njg0XHU2ODA3XHU5ODk4KVxuICB0aXRsZTogJ1x1NUY2QVx1OUE2Q1x1N0JBMVx1NzQwNlx1NUU3M1x1NTNGMCcsXG4gIC8vIFx1NjgwN1x1OTg5OFx1NTIwNlx1OTY5NFx1N0IyNlxuICB0aXRsZVNlcGFyYXRvcjogJyAtICcsXG4gIC8vIFx1NjgwN1x1OTg5OFx1NjYyRlx1NTQyNlx1NTNDRFx1OEY2Q1xuICAvLyBcdTU5ODJcdTY3OUNcdTRFM0FmYWxzZTogXCJwYWdlIC0gdGl0bGVcIlxuICAvLyBcdTU5ODJcdTY3OUNcdTRFM0F0cnVlIDogXCJ0aXRsZSAtIHBhZ2VcIlxuICB0aXRsZVJldmVyc2U6IGZhbHNlLFxuICAvLyBcdTdCODBcdTUxOTlcbiAgYWJicmV2aWF0aW9uOiAndmFiLXNob3Atdml0ZScsXG4gIC8vIFx1NEVEOFx1OEQzOVx1NzI0OFx1NjcyQ2NvcHlyaWdodFx1NTNFRlx1OTY4Rlx1NjEwRlx1NEZFRVx1NjUzOVxuICBjb3B5cmlnaHQ6ICdvcHBlaW4uY29tJyxcbiAgLy8gXHU3RjEzXHU1QjU4XHU4REVGXHU3NTMxXHU3Njg0XHU2NzAwXHU1OTI3XHU2NTcwXHU5MUNGXG4gIGtlZXBBbGl2ZU1heE51bTogOTksXG4gIC8vIFx1OERFRlx1NzUzMVx1NkEyMVx1NUYwRlx1RkYwQ1x1NjYyRlx1NTQyNlx1NEUzQWhhc2hcdTZBMjFcdTVGMEZcbiAgaXNIYXNoUm91dGVyTW9kZTogZmFsc2UsXG4gIC8vIFx1NEUwRFx1N0VDRlx1OEZDN3Rva2VuXHU2ODIxXHU5QThDXHU3Njg0XHU4REVGXHU3NTMxXHVGRjBDXHU3NjdEXHU1NDBEXHU1MzU1XHU4REVGXHU3NTMxXHU1RUZBXHU4QkFFXHU5MTREXHU3RjZFXHU1MjMwXHU0RTBFbG9naW5cdTk4NzVcdTk3NjJcdTU0MENcdTdFQTdcdUZGMENcdTU5ODJcdTY3OUNcdTk3MDBcdTg5ODFcdTY1M0VcdTg4NENcdTVFMjZcdTRGMjBcdTUzQzJcdTc2ODRcdTk4NzVcdTk3NjJcdUZGMENcdThCRjdcdTRGN0ZcdTc1MjhxdWVyeVx1NEYyMFx1NTNDMlx1RkYwQ1x1OTE0RFx1N0Y2RVx1NjVGNlx1NTNFQVx1OTE0RFx1N0Y2RXBhdGhcdTUzNzNcdTUzRUZcbiAgcm91dGVzV2hpdGVMaXN0OiBbJy9sb2dpbicsICcvcmVnaXN0ZXInLCAnL3Bhc3N3b3JkJywgJy80MDQnLCAnLzQwMycsICcvcmVkaXJlY3QnLCAnL3BvcnRhbCcsICcvcHJvZHVjdCddLFxuICAvLyBcdTUyQTBcdThGN0RcdTY1RjZcdTY2M0VcdTc5M0FcdTY1ODdcdTVCNTdcbiAgbG9hZGluZ1RleHQ6ICdcdTZCNjNcdTU3MjhcdTUyQTBcdThGN0RcdTRFMkQuLi4nLFxuICAvLyB0b2tlblx1NTQwRFx1NzlGMFxuICB0b2tlbk5hbWU6ICdPYXV0aDItQWNjZXNzVG9rZW4nLFxuICAvLyB0b2tlblx1NTcyOGxvY2FsU3RvcmFnZVx1MzAwMXNlc3Npb25TdG9yYWdlXHU1QjU4XHU1MEE4XHU3Njg0a2V5XHU3Njg0XHU1NDBEXHU3OUYwXG4gIHRva2VuVGFibGVOYW1lOiAnYXNzcC1uZXh0LXRva2VuJyxcbiAgLy8gdG9rZW5cdTVCNThcdTUwQThcdTRGNERcdTdGNkVsb2NhbFN0b3JhZ2Ugc2Vzc2lvblN0b3JhZ2VcbiAgc3RvcmFnZTogJ2xvY2FsU3RvcmFnZScsXG4gIC8vIHRva2VuXHU1OTMxXHU2NTQ4XHU1NkRFXHU5MDAwXHU1MjMwXHU3NjdCXHU1RjU1XHU5ODc1XHU2NUY2XHU2NjJGXHU1NDI2XHU4QkIwXHU1RjU1XHU2NzJDXHU2QjIxXHU3Njg0XHU4REVGXHU3NTMxXHVGRjA4XHU2NjJGXHU1NDI2XHU4QkIwXHU1RjU1XHU1RjUzXHU1MjREdGFiXHU5ODc1XHVGRjA5XG4gIHJlY29yZFJvdXRlOiB0cnVlLFxuICAvLyBcdTY2MkZcdTU0MjZcdTVGMDBcdTU0MkZsb2dvXHVGRjBDXHU0RTBEXHU2NjNFXHU3OTNBXHU2NUY2XHU4QkJFXHU3RjZFZmFsc2VcdUZGMENcdThCRjdcdTU4NkJcdTUxOTlzcmMvaWNvblx1OERFRlx1NUY4NFx1NEUwQlx1NzY4NFx1NTZGRVx1NjgwN1x1NTQwRFx1NzlGMFxuICAvLyBcdTU5ODJcdTk3MDBcdTRGN0ZcdTc1MjhcdTUxODVcdTdGNkVSZW1peEljb25cdTU2RkVcdTY4MDdcdUZGMENcdThCRjdcdTgxRUFcdTg4NENcdTUzQkJsb2dvXHU3RUM0XHU0RUY2XHU1MjA3XHU2MzYyXHU2Q0U4XHU5MUNBXHU0RUUzXHU3ODAxKFx1NTE4NVx1N0Y2RXN2Z1x1OTZFQVx1NzhBN1x1NTZGRVx1OEY4M1x1NTkyN1x1RkYwQ1x1NUJGOVx1NjAyN1x1ODBGRFx1NjcwOVx1NEUwMFx1NUI5QVx1NUY3MVx1NTRDRClcbiAgbG9nbzogJ29wcGVpbicsXG4gIC8vIFx1OEJFRFx1OEEwMFx1N0M3Qlx1NTc4QnpoXHUzMDAxZW5cbiAgaTE4bjogJ3poJyxcbiAgLy8gXHU2RDg4XHU2MDZGXHU2ODQ2XHU2RDg4XHU1OTMxXHU2NUY2XHU5NUY0XG4gIG1lc3NhZ2VEdXJhdGlvbjogMzAwMCxcbiAgLy8gXHU1NzI4XHU1NEVBXHU0RTlCXHU3M0FGXHU1ODgzXHU0RTBCXHU2NjNFXHU3OTNBXHU5QUQ4XHU0RUFFXHU5NTE5XHU4QkVGIFsnZGV2ZWxvcG1lbnQnLCAncHJvZHVjdGlvbiddXG4gIGVycm9yTG9nOiAnZGV2ZWxvcG1lbnQnLFxuICAvLyBcdTY2MkZcdTU0MjZcdTVGMDBcdTU0MkZcdTc2N0JcdTVGNTVcdTYyRTZcdTYyMkFcbiAgbG9naW5JbnRlcmNlcHRpb246IHRydWUsXG4gIC8vIFx1NjYyRlx1NTQyNlx1NUYwMFx1NTQyRlx1NzY3Qlx1NUY1NVJTQVx1NTJBMFx1NUJDNlxuICBsb2dpblJTQTogZmFsc2UsXG4gIC8vIGludGVsbGlnZW5jZShcdTUyNERcdTdBRUZcdTVCRkNcdTUxRkFcdThERUZcdTc1MzEpXHU1NDhDYWxsKFx1NTQwRVx1N0FFRlx1NUJGQ1x1NTFGQVx1OERFRlx1NzUzMSlcdTRFMjRcdTc5Q0RcdTY1QjlcdTVGMEZcbiAgYXV0aGVudGljYXRpb246ICdhbGwnLFxuICAvLyBcdTY2MkZcdTU0MjZcdTY1MkZcdTYzMDFcdTZFMzhcdTVCQTJcdTZBMjFcdTVGMEZcdUZGMENcdTY1MkZcdTYzMDFcdTYwQzVcdTUxQjVcdTRFMEJcdUZGMENcdThCQkZcdTk1RUVcdTc2N0RcdTU0MERcdTUzNTVcdUZGMENcdTUzRUZcdTY3RTVcdTc3MEJcdTYyNDBcdTY3MDlhc3luY1JvdXRlc1xuICBzdXBwb3J0VmlzaXQ6IGZhbHNlLFxuICAvLyBcdTY2MkZcdTU0MjZcdTVGMDBcdTU0MkZyb2xlc1x1NUI1N1x1NkJCNVx1OEZEQlx1ODg0Q1x1ODlEMlx1ODI3Mlx1Njc0M1x1OTY1MFx1NjNBN1x1NTIzNihcdTU5ODJcdTY3OUNcdTY2MkZhbGxcdTZBMjFcdTVGMEZcdTU0MEVcdTdBRUZcdTVCOENcdTUxNjhcdTU5MDRcdTc0MDZcdTg5RDJcdTgyNzJcdTVFNzZcdThGREJcdTg4NENqc29uXHU3RUM0XHU4OEM1XHVGRjBDXHU1M0VGXHU4QkJFXHU3RjZFZmFsc2VcdTRFMERcdTU5MDRcdTc0MDZcdThERUZcdTc1MzFcdTRFMkRcdTc2ODRyb2xlc1x1NUI1N1x1NkJCNSlcbiAgcm9sZXNDb250cm9sOiB0cnVlLFxuICAvLyB2ZXJ0aWNhbCBjb2x1bW4gY29tcHJlaGVuc2l2ZSBjb21tb25cdTVFMDNcdTVDNDBcdTY1RjZcdTY2MkZcdTU0MjZcdTUzRUFcdTRGRERcdTYzMDFcdTRFMDBcdTRFMkFcdTVCNTBcdTgzRENcdTUzNTVcdTc2ODRcdTVDNTVcdTVGMDBcbiAgdW5pcXVlT3BlbmVkOiBmYWxzZSxcbiAgLy8gdmVydGljYWwgY29sdW1uIGNvbXByZWhlbnNpdmUgY29tbW9uXHU1RTAzXHU1QzQwXHU2NUY2XHU5RUQ4XHU4QkE0XHU1QzU1XHU1RjAwXHU3Njg0XHU4M0RDXHU1MzU1cGF0aFx1RkYwQ1x1NEY3Rlx1NzUyOFx1OTAxN1x1NTNGN1x1OTY5NFx1NUYwMFx1NUVGQVx1OEJBRVx1NTNFQVx1NUM1NVx1NUYwMFx1NEUwMFx1NEUyQVxuICBkZWZhdWx0T3BlbmVkczogW1xuICAgICcvdmFiL2ljb24nLFxuICAgICcvdmFiL3RhYmxlJyxcbiAgICAnL3ZhYi9lZGl0b3InLFxuICAgICcvdmFiL2Zvcm0nLFxuICAgICcvb3BlcmF0ZS9keW5hbWljU2VnbWVudCcsXG4gICAgJy9vcGVyYXRlL21lbnUxL21lbnUxMS9tZW51MTExJyxcbiAgICAnL290aGVyL2lmcmFtZScsXG4gIF0sXG4gIC8vIFx1OTcwMFx1ODk4MVx1NTJBMGxvYWRpbmdcdTVDNDJcdTc2ODRcdThCRjdcdTZDNDJcdUZGMENcdTk2MzJcdTZCNjJcdTkxQ0RcdTU5MERcdTYzRDBcdTRFQTRcbiAgZGVib3VuY2U6IFsnZG9FZGl0J10sXG4gIC8vIFx1NTIwNlx1NjgwRlx1NUUwM1x1NUM0MFx1NTQ4Q1x1N0VGQ1x1NTQwOFx1NUUwM1x1NUM0MFx1NjVGNlx1RkYwQ1x1NjYyRlx1NTQyNlx1NzBCOVx1NTFGQlx1NEUwMFx1N0VBN1x1ODNEQ1x1NTM1NVx1OUVEOFx1OEJBNFx1NUYwMFx1NTQyRlx1NEU4Q1x1N0VBN1x1ODNEQ1x1NTM1NShcdTlFRDhcdThCQTRcdTdCMkNcdTRFMDBcdTRFMkFcdUZGMENcdTUzRUZcdTkwMUFcdThGQzdyZWRpcmVjdFx1ODFFQVx1NUI5QVx1NEU0OSlcbiAgb3BlbkZpcnN0TWVudTogdHJ1ZSxcbiAgLy8gXHU2NjJGXHU1NDI2XHU2MzAxXHU2NzA5XHU1MzE2XHU1OTFBXHU2ODA3XHU3QjdFXHU5ODc1XG4gIHBlcnNpc3RlbmNlVGFiOiB0cnVlLFxufVxuIiwgImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJGOlxcXFxwdW1hLW5leHRcXFxcc3JjXFxcXGNvbmZpZ1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiRjpcXFxccHVtYS1uZXh0XFxcXHNyY1xcXFxjb25maWdcXFxcdGhlbWUuY29uZmlnLnRzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9GOi9wdW1hLW5leHQvc3JjL2NvbmZpZy90aGVtZS5jb25maWcudHNcIjsvKipcbiBAZGVzY3JpcHRpb24gXHU1QkZDXHU1MUZBXHU0RTNCXHU5ODk4XHU5MTREXHU3RjZFXHVGRjBDXHU2Q0U4XHU2MTBGXHU0RThCXHU5ODc5XHVGRjFBXHU2QjY0XHU5MTREXHU3RjZFXHU0RTBCXHU3Njg0XHU5ODc5XHU0RkVFXHU2NTM5XHU1NDBFXHU5NzAwXHU2RTA1XHU3NDA2XHU2RDRGXHU4OUM4XHU1NjY4XHU3RjEzXHU1QjU4XHVGRjAxXHVGRjAxXHVGRjAxXG4gKi9cbmV4cG9ydCBjb25zdCB0aGVtZUNvbmZpZzogVGhlbWVUeXBlID0ge1xuICAvL1x1NUUwM1x1NUM0MFx1NjUyRlx1NjMwMVx1RkYxQVx1NTIwNlx1NjgwRlx1NUUwM1x1NUM0MGNvbHVtblx1MzAwMVx1N0VCNVx1NTQxMVx1NUUwM1x1NUM0MHZlcnRpY2FsXHUzMDAxXHU2QTJBXHU1NDExXHU1RTAzXHU1QzQwaG9yaXpvbnRhbFx1MzAwMVx1NzAxMVx1NUUwM1x1NUUwM1x1NUM0MGZhbGxcbiAgbGF5b3V0OiAnY29sdW1uJyxcbiAgLy9cdTRFM0JcdTk4OThcdTY1MkZcdTYzMDFcdUZGMUFcdTlFRDhcdThCQTRkZWZhdWx0XHUzMDAxXHU3QjgwXHU2RDAxcGxhaW5cdTMwMDFcdTc5RDFcdTYyODB0ZWNobm9sb2d5XG4gIHRoZW1lTmFtZTogJ2RlZmF1bHQnLFxuICAvL1x1ODNEQ1x1NTM1NVx1NUJCRFx1NUVBNlx1RkYwQ1x1NEVDNVx1NjUyRlx1NjMwMXB4XHVGRjBDXHU1RUZBXHU4QkFFXHU1OTI3XHU1QzBGXHVGRjFBMjY2cHhcdTMwMDEyNzdweFx1MzAwMTI4OHB4XHVGRjBDXHU1MTc2XHU0RjU5XHU1QzNBXHU1QkY4XHU0RjFBXHU1RjcxXHU1NENEXHU3RjhFXHU4OUMyXG4gIG1lbnVXaWR0aDogJzI2NnB4JyxcbiAgLy9cdTUyMDZcdTY4MEZcdTk4Q0VcdTY4M0NcdUZGMUFcdTZBMkFcdTU0MTFcdTk4Q0VcdTY4M0Nob3Jpem9udGFsXHUzMDAxXHU3RUI1XHU1NDExXHU5OENFXHU2ODNDdmVydGljYWxcdTMwMDFcdTUzNjFcdTcyNDdcdTk4Q0VcdTY4M0NjYXJkXHUzMDAxXHU3QkFEXHU1OTM0XHU5OENFXHU2ODNDYXJyb3dcdTMwMDFcdTUzNEFcdTU3MDZcdTk4Q0VcdTY4M0NzZW1pY2lyY2xlXG4gIGNvbHVtblN0eWxlOiAnY2FyZCcsXG4gIC8vXHU5ODlDXHU4MjcyXG4gIGNvbG9yOiAnIzRlODhmMycsXG4gIC8vXHU4M0RDXHU1MzU1XHU4MENDXHU2NjZGXHU4RERGXHU5NjhGXHU5MTREXHU4MjcyXG4gIGlzRm9sbG93OiBmYWxzZSxcbiAgLy9cdTY2MkZcdTU0MjZcdTU2RkFcdTVCOUFcdTU5MzRcdTkwRThcdTU2RkFcdTVCOUFcbiAgZml4ZWRIZWFkZXI6IHRydWUsXG4gIC8vXHU2NjJGXHU1NDI2XHU1RjAwXHU1NDJGXHU5ODc2XHU5MEU4XHU4RkRCXHU1RUE2XHU2NzYxXG4gIHNob3dQcm9ncmVzc0JhcjogdHJ1ZSxcbiAgLy9cdTY2MkZcdTU0MjZcdTVGMDBcdTU0MkZcdTk4NzVcdTgxMUFcbiAgc2hvd0Zvb3RlcjogZmFsc2UsXG4gIC8vXHU2NjJGXHU1NDI2XHU1RjAwXHU1NDJGXHU2ODA3XHU3QjdFXHU5ODc1XG4gIHNob3dUYWJzOiB0cnVlLFxuICAvL1x1NjYzRVx1NzkzQVx1NjgwN1x1N0I3RVx1OTg3NVx1NjVGNlx1NjgwN1x1N0I3RVx1OTg3NVx1NjgzN1x1NUYwRlx1RkYxQVx1NTM2MVx1NzI0N1x1OThDRVx1NjgzQ2NhcmRcdTMwMDFcdTcwNzVcdTUyQThcdTk4Q0VcdTY4M0NzbWFydFx1MzAwMVx1NTcwNlx1NkVEMVx1OThDRVx1NjgzQ3Ntb290aFx1MzAwMVx1NzdFOVx1NUY2Mlx1OThDRVx1NjgzQ3JlY3RcbiAgdGFic0JhclN0eWxlOiAnY2FyZCcsXG4gIC8vXHU2NjJGXHU1NDI2XHU2NjNFXHU3OTNBXHU2ODA3XHU3QjdFXHU5ODc1XHU1NkZFXHU2ODA3XG4gIHNob3dUYWJzSWNvbjogdHJ1ZSxcbiAgLy9cdTY2MkZcdTU0MjZcdTVGMDBcdTU0MkZcdThCRURcdThBMDBcdTkwMDlcdTYyRTlcdTdFQzRcdTRFRjZcbiAgc2hvd0xhbmd1YWdlOiB0cnVlLFxuICAvL1x1NjYyRlx1NTQyNlx1NUYwMFx1NTQyRlx1NTIzN1x1NjVCMFx1N0VDNFx1NEVGNlxuICBzaG93UmVmcmVzaDogdHJ1ZSxcbiAgLy9cdTY2MkZcdTU0MjZcdTVGMDBcdTU0MkZcdTY0MUNcdTdEMjJcdTdFQzRcdTRFRjZcbiAgc2hvd1NlYXJjaDogdHJ1ZSxcbiAgLy9cdTY2MkZcdTU0MjZcdTVGMDBcdTU0MkZcdTRFM0JcdTk4OThcdTdFQzRcdTRFRjZcbiAgc2hvd1RoZW1lOiB0cnVlLFxuICAvL1x1NjYyRlx1NTQyNlx1NUYwMFx1NTQyRlx1OTAxQVx1NzdFNVx1N0VDNFx1NEVGNlxuICBzaG93Tm90aWNlOiB0cnVlLFxuICAvL1x1NjYyRlx1NTQyNlx1NUYwMFx1NTQyRlx1NTE2OFx1NUM0Rlx1N0VDNFx1NEVGNlxuICBzaG93RnVsbFNjcmVlbjogdHJ1ZSxcbiAgLy9cdTY2MkZcdTU0MjZcdTVGMDBcdTU0MkZcdTUzRjNcdTRGQTdcdTYwQUNcdTZENkVcdTdBOTdcbiAgc2hvd1RoZW1lU2V0dGluZzogdHJ1ZSxcbiAgLy9cdTY2MkZcdTU0MjZcdTVGMDBcdTU0MkZcdTY2OTdcdTlFRDFcdTdFQzRcdTRFRjZcbiAgc2hvd0Rhcms6IHRydWUsXG4gIC8vXHU1NDI2XHU5RUQ4XHU4QkE0XHU2NTM2XHU4RDc3XHU1REU2XHU0RkE3XHU4M0RDXHU1MzU1XG4gIGZvbGRTaWRlYmFyOiBmYWxzZSxcbiAgLy9cdTY2MkZcdTU0MjZcdTVGMDBcdTU0MkZcdTk4NzVcdTk3NjJcdTUyQThcdTc1M0IgIHZhbHVlXHU0RTNBXHU3QTdBXHVGRjFBXHU2NUUwXHU1MkE4XHU3NTNCXHUzMDAxZWwtZmFkZS1pbi1saW5lYXJcdTMwMDFlbC1mYWRlLWluXHUzMDAxZWwtem9vbS1pbi1jZW50ZXJcdTMwMDFlbC16b29tLWluLXRvcFx1MzAwMWVsLXpvb20taW4tYm90dG9tXHUzMDAyXG4gIHBhZ2VUcmFuc2l0aW9uOiAnJyxcbiAgLy8gXHU1NzA2XHU4OUQyXHVGRjA4XHU1MzU1XHU0RjREcHhcdUZGMENcdTdDN0JcdTU3OEJcdTVGQzVcdTk4N0JcdTRFM0FcdTY1NzBcdTVCNTdcdUZGMDlcbiAgcmFkaXVzOiA1LFxuICAvLyBcdTY2MkZcdTU0MjZcdTVGMDBcdTU0MkZcdTk1MDFcdTVDNEZcbiAgc2hvd0xvY2s6IHRydWUsXG4gIC8vIFx1NjYyRlx1NTQyNlx1NUYwMFx1NTQyRlx1OTg5Q1x1ODI3Mlx1OTAwOVx1NjJFOVx1NTY2OFx1N0VDNFx1NEVGNlxuICBzaG93Q29sb3JQaWNrZXI6IHRydWUsXG4gIC8vIFx1ODI3Mlx1NUYzMVxuICBjb2xvcldlYWtuZXNzOiBmYWxzZSxcbn1cbiIsICJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiRjpcXFxccHVtYS1uZXh0XFxcXHNyY1xcXFxjb25maWdcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkY6XFxcXHB1bWEtbmV4dFxcXFxzcmNcXFxcY29uZmlnXFxcXGluZGV4LnRzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9GOi9wdW1hLW5leHQvc3JjL2NvbmZpZy9pbmRleC50c1wiOy8qKlxuICogQGRlc2NyaXB0aW9uIDRcdTRFMkFcdTVCNTBcdTkxNERcdTdGNkVcdUZGMENjbGlcdTkxNERcdTdGNkV8XHU5MDFBXHU3NTI4XHU5MTREXHU3RjZFfFx1NEUzQlx1OTg5OFx1OTE0RFx1N0Y2RXxcdTdGNTFcdTdFRENcdTkxNERcdTdGNkVcdTVCRkNcdTUxRkFcbiAqL1xuaW1wb3J0IHsgY2xpQ29uZmlnIH0gZnJvbSAnL0AvY29uZmlnL2NsaS5jb25maWcnXG5pbXBvcnQgeyBuZXRDb25maWcgfSBmcm9tICcvQC9jb25maWcvbmV0LmNvbmZpZydcbmltcG9ydCB7IHNldHRpbmdDb25maWcgfSBmcm9tICcvQC9jb25maWcvc2V0dGluZy5jb25maWcnXG5pbXBvcnQgeyB0aGVtZUNvbmZpZyB9IGZyb20gJy9AL2NvbmZpZy90aGVtZS5jb25maWcnXG5cbmNvbnN0IGNvbmZpZzogeyBba2V5OiBzdHJpbmddOiBhbnkgfSA9IHtcbiAgLi4uY2xpQ29uZmlnLFxuICAuLi5uZXRDb25maWcsXG4gIC4uLnNldHRpbmdDb25maWcsXG4gIC4uLnRoZW1lQ29uZmlnXG59XG5cbmV4cG9ydCBkZWZhdWx0IGNvbmZpZ1xuXG5leHBvcnQgY29uc3Qge1xuICBhYmJyZXZpYXRpb24sXG4gIGFzc2V0c0RpcixcbiAgYXV0aGVudGljYXRpb24sXG4gIGJhc2UsXG4gIGNodW5rU2l6ZVdhcm5pbmdMaW1pdCxcbiAgY29sb3IsXG4gIGNvbG9yV2Vha25lc3MsXG4gIGNvbHVtblN0eWxlLFxuICBjb21wcmVzcyxcbiAgY29udGVudFR5cGUsXG4gIGNvcHlyaWdodCxcbiAgY3NzQ29kZVNwbGl0LFxuICBkZWJvdW5jZSxcbiAgZGVmYXVsdE9wZW5lZHMsXG4gIGVycm9yTG9nLFxuICBleGNsdWRlLFxuICBmaXhlZEhlYWRlcixcbiAgZm9sZFNpZGViYXIsXG4gIGh0dHBzLFxuICBpMThuLFxuICBpbmNsdWRlLFxuICBpc0ZvbGxvdyxcbiAgaXNIYXNoUm91dGVyTW9kZSxcbiAga2VlcEFsaXZlTWF4TnVtLFxuICBsYXlvdXQsXG4gIGxvYWRpbmdUZXh0LFxuICBsb2NhbEVuYWJsZWQsXG4gIGxvZ2luSW50ZXJjZXB0aW9uLFxuICBsb2dpblJTQSxcbiAgbG9nbyxcbiAgbWVudVdpZHRoLFxuICBtZXNzYWdlRHVyYXRpb24sXG4gIG1lc3NhZ2VOYW1lLFxuICBtaW5pZnksXG4gIG5vRGVidWdnZXIsXG4gIG9wZW4sXG4gIG9wZW5GaXJzdE1lbnUsXG4gIG91dERpcixcbiAgb3V0cHV0SGFzaCxcbiAgcGFnZVRyYW5zaXRpb24sXG4gIHBlcnNpc3RlbmNlVGFiLFxuICBwb3J0LFxuICBwcm9kRW5hYmxlZCxcbiAgcHdhLFxuICBwd2FEZXYsXG4gIHJhZGl1cyxcbiAgcmVjb3JkUm91dGUsXG4gIHJlcG9ydCxcbiAgcmVwb3J0Q29tcHJlc3NlZFNpemUsXG4gIHJvbGVzQ29udHJvbCxcbiAgcm91dGVzV2hpdGVMaXN0LFxuICBzaG93Q29sb3JQaWNrZXIsXG4gIHNob3dEYXJrLFxuICBzaG93Rm9vdGVyLFxuICBzaG93RnVsbFNjcmVlbixcbiAgc2hvd0xhbmd1YWdlLFxuICBzaG93TG9jayxcbiAgc2hvd05vdGljZSxcbiAgc2hvd1Byb2dyZXNzQmFyLFxuICBzaG93UmVmcmVzaCxcbiAgc2hvd1NlYXJjaCxcbiAgc2hvd1RhYnMsXG4gIHNob3dUYWJzSWNvbixcbiAgc2hvd1RoZW1lLFxuICBzaG93VGhlbWVTZXR0aW5nLFxuICBzdGF0dXNOYW1lLFxuICBzdG9yYWdlLFxuICBzdWNjZXNzQ29kZSxcbiAgc3VwcG9ydFZpc2l0LFxuICB0YWJzQmFyU3R5bGUsXG4gIHRoZW1lTmFtZSxcbiAgdGltZW91dCxcbiAgdGl0bGUsXG4gIHRpdGxlUmV2ZXJzZSxcbiAgdGl0bGVTZXBhcmF0b3IsXG4gIHRva2VuTmFtZSxcbiAgdG9rZW5UYWJsZU5hbWUsXG4gIHVuaXF1ZU9wZW5lZFxufSA9IGNvbmZpZ1xuIiwgImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJGOlxcXFxwdW1hLW5leHRcXFxcbGlicmFyeVxcXFxidWlsZFwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiRjpcXFxccHVtYS1uZXh0XFxcXGxpYnJhcnlcXFxcYnVpbGRcXFxcaW5kZXgudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0Y6L3B1bWEtbmV4dC9saWJyYXJ5L2J1aWxkL2luZGV4LnRzXCI7aW1wb3J0IHZ1ZSBmcm9tICdAdml0ZWpzL3BsdWdpbi12dWUnXG5pbXBvcnQgdnVlSnN4IGZyb20gJ0B2aXRlanMvcGx1Z2luLXZ1ZS1qc3gnXG5pbXBvcnQgY2hva2lkYXIgZnJvbSAnY2hva2lkYXInXG5pbXBvcnQgZGF5anMgZnJvbSAnZGF5anMnXG5pbXBvcnQgcGMgZnJvbSAncGljb2NvbG9ycydcbmltcG9ydCBVbm9Dc3MgZnJvbSAndW5vY3NzL3ZpdGUnXG5pbXBvcnQgdHlwZSB7IFBsdWdpbiwgUGx1Z2luT3B0aW9uIH0gZnJvbSAndml0ZSdcbmltcG9ydCBWdWVEZXZ0b29scyBmcm9tICd2aXRlLXBsdWdpbi12dWUtZGV2dG9vbHMnXG5pbXBvcnQgeyBjcmVhdGVCYW5uZXIgfSBmcm9tICcuL2Jhbm5lci8nXG5pbXBvcnQgeyBjcmVhdGVDb21wcmVzcyB9IGZyb20gJy4vY29tcHJlc3MvJ1xuaW1wb3J0IHsgY3JlYXRlSHR0cHMgfSBmcm9tICcuL2h0dHBzJ1xuaW1wb3J0IHsgY3JlYXRlTW9jayB9IGZyb20gJy4vbW9jay8nXG4vLyBpbXBvcnQgeyBjcmVhdGVQd2EgfSBmcm9tICcuL3B3YS8nXG5pbXBvcnQgeyBjcmVhdGVTdmdJY29ucyB9IGZyb20gJy4vc3ZnU3ByaXRlLydcbmltcG9ydCB7IGNyZWF0ZVVuUGx1Z2luIH0gZnJvbSAnLi91bnBsdWdpbi8nXG5pbXBvcnQgeyBjcmVhdGVWaXN1YWxpemVyIH0gZnJvbSAnLi92aXN1YWxpemVyLydcbmltcG9ydCB7IGNvbXByZXNzLCBodHRwcywgbG9jYWxFbmFibGVkLCBwb3J0LCBwcm9kRW5hYmxlZCwgcmVwb3J0IH0gZnJvbSAnL0AvY29uZmlnLydcblxuY29uc3Qgdml0ZUFwcCA9ICdWSVRFXycgKyAnQVBQXydcbmNvbnN0IHZpdGVVc2VyID0gJ1ZJVEVfJyArICdVU0VSXydcblxuZXhwb3J0IGNvbnN0IGNyZWF0ZVZpdGVQbHVnaW4gPSAoZW52OiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+KSA9PiB7XG4gIGNvbnN0IHZpdGVQbHVnaW5zOiAoUGx1Z2luIHwgUGx1Z2luW10gfCBQbHVnaW5PcHRpb24gfCBQbHVnaW5PcHRpb25bXSlbXSA9IFt2dWUoKV1cbiAgY29uc3QgdXNlck5hbWUgPSBlbnZbYCR7dml0ZUFwcH1HSVRIVUJfVVNFUl9OQU1FYF1cbiAgLy8gY29uc3Qgc2VjcmV0S2V5ID0gZW52W2Ake3ZpdGVBcHB9U0VDUkVUX0tFWWBdXG4gIGNvbnN0IG5vZGVFbnYgPSBlbnZbYCR7dml0ZVVzZXJ9Tk9ERV9FTlZgXVxuICBjb25zdCBpc0VtcHR5ID0gKHZhbHVlOiBhbnkpID0+IHtcbiAgICByZXR1cm4gdmFsdWUgPT0gdW5kZWZpbmVkIHx8IHZhbHVlID09ICcnIHx8IHZhbHVlID09IG51bGxcbiAgfVxuICBpZiAoaXNFbXB0eSh1c2VyTmFtZSkpIHJldHVyblxuICBjb25zb2xlLmxvZyhub2RlRW52LCB1c2VyTmFtZSlcbiAgdml0ZVBsdWdpbnMucHVzaChcbiAgICB2dWVKc3goKSxcbiAgICBVbm9Dc3MoKSxcbiAgICBjcmVhdGVVblBsdWdpbihlbnYpLFxuICAgIGNyZWF0ZU1vY2sobG9jYWxFbmFibGVkLCBwcm9kRW5hYmxlZCksXG4gICAgY3JlYXRlU3ZnSWNvbnMoKSxcbiAgICBjcmVhdGVCYW5uZXIoKVxuICApXG4gIGlmIChub2RlRW52ID09ICdkZXZlbG9wbWVudCcpIHZpdGVQbHVnaW5zLnB1c2goVnVlRGV2dG9vbHMoKSlcbiAgaWYgKGNvbXByZXNzKSB2aXRlUGx1Z2lucy5wdXNoKGNyZWF0ZUNvbXByZXNzKGNvbXByZXNzKSlcbiAgLy8gaWYgKHB3YSkgdml0ZVBsdWdpbnMucHVzaChjcmVhdGVQd2Eobm9kZUVudiwgcHdhRGV2KSlcbiAgaWYgKGh0dHBzKSB2aXRlUGx1Z2lucy5wdXNoKGNyZWF0ZUh0dHBzKCkpXG4gIGlmIChyZXBvcnQpIHZpdGVQbHVnaW5zLnB1c2goY3JlYXRlVmlzdWFsaXplcigpKVxuICByZXR1cm4gdml0ZVBsdWdpbnNcbn1cblxuZXhwb3J0IGNvbnN0IGNyZWF0ZVdhdGNoID0gKGVudjogUmVjb3JkPHN0cmluZywgc3RyaW5nPikgPT4ge1xuICAvL1x1NEUzQVx1NEU4Nlx1OTYzMlx1NkI2Mlx1NjVCMFx1NTQwQ1x1NEU4Qlx1NUZEOFx1OEJCMFx1OTE0RFx1N0Y2RVx1NjM4OFx1Njc0M1x1NzgwMVx1ODAwQ1x1OTAyMFx1NjIxMFx1OTg3OVx1NzZFRVx1NjVFMFx1NkNENVx1NjI1M1x1NTMwNVx1RkYwQ1x1OEJGN1x1NEZERFx1NzU1OVx1NEVFNVx1NEUwQlx1NjNEMFx1NzkzQVxuICAvLyBjb25zdCB1c2VyTmFtZSA9IGVudltgJHt2aXRlQXBwfUdJVEhVQl9VU0VSX05BTUVgXVxuICAvLyBjb25zdCBzZWNyZXRLZXkgPSBlbnZbYCR7dml0ZUFwcH1TRUNSRVRfS0VZYF1cbiAgY29uc3Qgbm9kZUVudiA9IGVudltgJHt2aXRlVXNlcn1OT0RFX0VOVmBdXG4gIC8vIGlmIChub2RlRW52ID09PSAncHJvZHVjdGlvbicgJiYgKHVzZXJOYW1lID09PSAndGVzdCcgfHwgc2VjcmV0S2V5ID09PSAncHJldmlldycpKSB7XG4gIC8vICAgY29uc29sZS5sb2coXG4gIC8vICAgICBgJHtwYy5yZWQoXG4gIC8vICAgICAgICdcXHU2OEMwXFx1NkQ0QlxcdTUyMzBcXHU2MEE4XFx1NzY4NFxcdTc1MjhcXHU2MjM3XFx1NTQwRFxcdTYyMTZcXHUwMDZCXFx1MDA2NVxcdTAwNzlcXHU2NzJBXFx1OTE0RFxcdTdGNkVcXHVGRjBDXFx1MDA2QlxcdTAwNjVcXHUwMDc5XFx1NTcyOFxcdThEMkRcXHU0RTcwXFx1NjVGNlxcdTkwMUFcXHU4RkM3XFx1OTBBRVxcdTRFRjZcXHU5MDgwXFx1OEJGN1xcdTUxRkRcXHU1M0QxXFx1NjUzRVxcdUZGMENcXHU1OTgyXFx1NjBBOFxcdTVERjJcXHU4RDJEXFx1NEU3MFxcdThCRjdcXHU0RUQ0XFx1N0VDNlxcdTk2MDVcXHU4QkZCXFx1NjU4N1xcdTY4NjNcXHU1RTc2XFx1OEZEQlxcdTg4NENcXHU5MTREXFx1N0Y2RVxcdUZGMENcXHU5MTREXFx1N0Y2RVxcdTVCOENcXHU2MjEwXFx1NTQwRVxcdTY1QjlcXHU1M0VGXFx1NjI1M1xcdTUzMDVcXHU0RjdGXFx1NzUyOFxcdTMwMDJcXHU4RDJEXFx1NEU3MFxcdTU3MzBcXHU1NzQwXFx1RkYxQVxcdTAwNjhcXHUwMDc0XFx1MDA3NFxcdTAwNzBcXHUwMDczXFx1MDAzQVxcdTAwMkZcXHUwMDJGXFx1MDA3NlxcdTAwNzVcXHUwMDY1XFx1MDAyRFxcdTAwNjFcXHUwMDY0XFx1MDA2RFxcdTAwNjlcXHUwMDZFXFx1MDAyRFxcdTAwNjJcXHUwMDY1XFx1MDA2MVxcdTAwNzVcXHUwMDc0XFx1MDA2OVxcdTAwNjZcXHUwMDc1XFx1MDA2Q1xcdTAwMkVcXHUwMDYzXFx1MDA2RlxcdTAwNkRcXHUwMDJGXFx1MDA2MVxcdTAwNzVcXHUwMDc0XFx1MDA2OFxcdTAwNkZcXHUwMDcyXFx1MDA2OVxcdTAwN0FcXHUwMDYxXFx1MDA3NFxcdTAwNjlcXHUwMDZGXFx1MDA2RVxcdTAwMkZcXHUwMDczXFx1MDA2OFxcdTAwNkZcXHUwMDcwXFx1MDAyRFxcdTAwNzZcXHUwMDY5XFx1MDA3NFxcdTAwNjVcXHUwMDJFXFx1MDA2OFxcdTAwNzRcXHUwMDZEXFx1MDA2QydcbiAgLy8gICAgICl9YFxuICAvLyAgIClcbiAgLy8gICBwcm9jZXNzLmV4aXQoKVxuICAvLyB9XG4gIGlmIChub2RlRW52ID09PSAnZGV2ZWxvcG1lbnQnKSB7XG4gICAgY2hva2lkYXIud2F0Y2goJy4vc3JjL3ZpZXdzJykub24oJ2NoYW5nZScsIChwYXRoKSA9PiB7XG4gICAgICBpZiAocGF0aC5lbmRzV2l0aCgndnVlJykpIHtcbiAgICAgICAgY29uc29sZS5sb2coXG4gICAgICAgICAgYFxcbiR7cGMuZ3JheShkYXlqcygpLmZvcm1hdCgnSEg6bW06c3MnKSl9ICR7cGMuY3lhbignW1Z1ZSBTaCcgKyAnb3AgVml0ZV0nKX0gJHtwYy5jeWFuKGBodHRwOi8vbG9jYWxob3N0OiR7cG9ydH0vYCl9ICR7cGMuZ3JlZW4oXG4gICAgICAgICAgICAndXBkYXRlIHN1Y2Nlc3MnXG4gICAgICAgICAgKX0gYFxuICAgICAgICApXG4gICAgICB9XG4gICAgfSlcbiAgfVxufVxuIiwgImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJGOlxcXFxwdW1hLW5leHRcXFxcbGlicmFyeVxcXFxidWlsZFxcXFxiYW5uZXJcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkY6XFxcXHB1bWEtbmV4dFxcXFxsaWJyYXJ5XFxcXGJ1aWxkXFxcXGJhbm5lclxcXFxpbmRleC50c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vRjovcHVtYS1uZXh0L2xpYnJhcnkvYnVpbGQvYmFubmVyL2luZGV4LnRzXCI7aW1wb3J0IGJhbm5lciBmcm9tICd2aXRlLXBsdWdpbi1iYW5uZXInXG5cbmV4cG9ydCBjb25zdCBjcmVhdGVCYW5uZXIgPSAoKSA9PiB7XG4gIHJldHVybiBbXG4gICAgYmFubmVyKFxuICAgICAgYCBidWlsZDogXFx1MDA1NlxcdTAwNzVcXHUwMDY1XFx1MDAyMFxcdTAwNTNcXHUwMDY4XFx1MDA2ZlxcdTAwNzBcXHUwMDIwXFx1MDA1NlxcdTAwNjlcXHUwMDc0XFx1MDA2NSBcXG4gICAgIGNvcHlyaWdodDogXFx1MDA2OFxcdTAwNzRcXHUwMDc0XFx1MDA3MFxcdTAwNzNcXHUwMDNhXFx1MDAyZlxcdTAwMmZcXHUwMDc2XFx1MDA3NVxcdTAwNjVcXHUwMDJkXFx1MDA2MVxcdTAwNjRcXHUwMDZkXFx1MDA2OVxcdTAwNmVcXHUwMDJkXFx1MDA2MlxcdTAwNjVcXHUwMDYxXFx1MDA3NVxcdTAwNzRcXHUwMDY5XFx1MDA2NlxcdTAwNzVcXHUwMDZjXFx1MDAyZVxcdTAwNjNcXHUwMDZmXFx1MDA2ZFxcdTAwMmZcXHUwMDczXFx1MDA2OFxcdTAwNmZcXHUwMDcwXFx1MDAyZFxcdTAwNzZcXHUwMDY5XFx1MDA3NFxcdTAwNjUgIFxcbiAgICAgdGltZTogJHtwcm9jZXNzLmVudi5WSVRFX0FQUF9VUERBVEVfVElNRX0gXFxuYFxuICAgICksXG4gIF1cbn1cbiIsICJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiRjpcXFxccHVtYS1uZXh0XFxcXGxpYnJhcnlcXFxcYnVpbGRcXFxcY29tcHJlc3NcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkY6XFxcXHB1bWEtbmV4dFxcXFxsaWJyYXJ5XFxcXGJ1aWxkXFxcXGNvbXByZXNzXFxcXGluZGV4LnRzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9GOi9wdW1hLW5leHQvbGlicmFyeS9idWlsZC9jb21wcmVzcy9pbmRleC50c1wiO2ltcG9ydCBjb21wcmVzc1BsdWdpbiBmcm9tICd2aXRlLXBsdWdpbi1jb21wcmVzc2lvbidcblxuZXhwb3J0IGNvbnN0IGNyZWF0ZUNvbXByZXNzID0gKGNvbXByZXNzOiBhbnkpID0+IHtcbiAgaWYgKGNvbXByZXNzID09PSAnYnJvdGxpJykge1xuICAgIHJldHVybiBjb21wcmVzc1BsdWdpbih7XG4gICAgICBleHQ6ICcuYnInLFxuICAgICAgYWxnb3JpdGhtOiAnYnJvdGxpQ29tcHJlc3MnLFxuICAgIH0pXG4gIH1cblxuICBpZiAoY29tcHJlc3MgPT09ICdnemlwJyB8fCBjb21wcmVzcykge1xuICAgIHJldHVybiBjb21wcmVzc1BsdWdpbih7XG4gICAgICBleHQ6ICcuZ3onLFxuICAgIH0pXG4gIH1cblxuICByZXR1cm4gW11cbn1cbiIsICJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiRjpcXFxccHVtYS1uZXh0XFxcXGxpYnJhcnlcXFxcYnVpbGRcXFxcaHR0cHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkY6XFxcXHB1bWEtbmV4dFxcXFxsaWJyYXJ5XFxcXGJ1aWxkXFxcXGh0dHBzXFxcXGluZGV4LnRzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9GOi9wdW1hLW5leHQvbGlicmFyeS9idWlsZC9odHRwcy9pbmRleC50c1wiO2ltcG9ydCBiYXNpY1NzbCBmcm9tICdAdml0ZWpzL3BsdWdpbi1iYXNpYy1zc2wnXG5cbmV4cG9ydCBjb25zdCBjcmVhdGVIdHRwcyA9ICgpID0+IHtcbiAgcmV0dXJuIGJhc2ljU3NsKClcbn1cbiIsICJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiRjpcXFxccHVtYS1uZXh0XFxcXGxpYnJhcnlcXFxcYnVpbGRcXFxcbW9ja1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiRjpcXFxccHVtYS1uZXh0XFxcXGxpYnJhcnlcXFxcYnVpbGRcXFxcbW9ja1xcXFxpbmRleC50c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vRjovcHVtYS1uZXh0L2xpYnJhcnkvYnVpbGQvbW9jay9pbmRleC50c1wiO2ltcG9ydCB7IHZpdGVNb2NrU2VydmUgfSBmcm9tICd2aXRlLXBsdWdpbi1tb2NrJ1xuXG5leHBvcnQgY29uc3QgY3JlYXRlTW9jayA9IChsb2NhbEVuYWJsZWQ6IGJvb2xlYW4sIHByb2RFbmFibGVkOiBib29sZWFuKSA9PiB7XG4gIHJldHVybiB2aXRlTW9ja1NlcnZlKHtcbiAgICBsb2dnZXI6IGZhbHNlLFxuICAgIGlnbm9yZTogL15pbmRleC8sXG4gICAgbG9jYWxFbmFibGVkLFxuICAgIHByb2RFbmFibGVkLFxuICAgIGluamVjdENvZGU6IGBcbiAgICAgIGltcG9ydCB7IHNldHVwUHJvZE1vY2tTZXJ2ZXIgfSBmcm9tICcvbW9jay9pbmRleCdcbiAgICAgIHNldHVwUHJvZE1vY2tTZXJ2ZXIoKVxuICAgICAgYCxcbiAgfSlcbn1cbiIsICJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiRjpcXFxccHVtYS1uZXh0XFxcXGxpYnJhcnlcXFxcYnVpbGRcXFxcc3ZnU3ByaXRlXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJGOlxcXFxwdW1hLW5leHRcXFxcbGlicmFyeVxcXFxidWlsZFxcXFxzdmdTcHJpdGVcXFxcaW5kZXgudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0Y6L3B1bWEtbmV4dC9saWJyYXJ5L2J1aWxkL3N2Z1Nwcml0ZS9pbmRleC50c1wiO2ltcG9ydCBwYXRoIGZyb20gJ25vZGU6cGF0aCdcbmltcG9ydCB7IGNyZWF0ZVN2Z0ljb25zUGx1Z2luIH0gZnJvbSAndml0ZS1wbHVnaW4tc3ZnLWljb25zJ1xuXG5leHBvcnQgY29uc3QgY3JlYXRlU3ZnSWNvbnMgPSAoKSA9PiB7XG4gIHJldHVybiBjcmVhdGVTdmdJY29uc1BsdWdpbih7XG4gICAgaWNvbkRpcnM6IFtwYXRoLnJlc29sdmUocHJvY2Vzcy5jd2QoKSwgJ3NyYy9pY29uJyldLFxuICAgIHN5bWJvbElkOiAndmFiLWljb24tW25hbWVdJyxcbiAgICAvLyBzdmdvT3B0aW9uczogZmFsc2UsXG4gIH0pXG59XG4iLCAiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIkY6XFxcXHB1bWEtbmV4dFxcXFxsaWJyYXJ5XFxcXGJ1aWxkXFxcXHVucGx1Z2luXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJGOlxcXFxwdW1hLW5leHRcXFxcbGlicmFyeVxcXFxidWlsZFxcXFx1bnBsdWdpblxcXFxpbmRleC50c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vRjovcHVtYS1uZXh0L2xpYnJhcnkvYnVpbGQvdW5wbHVnaW4vaW5kZXgudHNcIjsvKipcbiAqIEBkZXNjcmlwdGlvbjogXHU1MkE4XHU2MDAxXHU1QkZDXHU1MTY1Y29tcG9uZW50c1xuICogQGF1dGhvciBzdW5kYW5cbiAqL1xuXG5pbXBvcnQgdW5wbHVnaW5BdXRvSW1wb3J0IGZyb20gJ3VucGx1Z2luLWF1dG8taW1wb3J0L3ZpdGUnXG5pbXBvcnQgeyBFbGVtZW50UGx1c1Jlc29sdmVyIH0gZnJvbSAndW5wbHVnaW4tdnVlLWNvbXBvbmVudHMvcmVzb2x2ZXJzJ1xuaW1wb3J0IHVucGx1Z2luVnVlQ29tcG9uZW50IGZyb20gJ3VucGx1Z2luLXZ1ZS1jb21wb25lbnRzL3ZpdGUnXG5cbmV4cG9ydCBjb25zdCBjcmVhdGVVblBsdWdpbiA9IChlbnY6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4pID0+IHtcbiAgcmV0dXJuIFtcbiAgICB1bnBsdWdpbkF1dG9JbXBvcnQoe1xuICAgICAgaW1wb3J0czogW1xuICAgICAgICAndnVlJyxcbiAgICAgICAgJ3BpbmlhJyxcbiAgICAgICAgJ3Z1ZS1pMThuJyxcbiAgICAgICAgJ3Z1ZS1yb3V0ZXInLFxuICAgICAgICAnQHZ1ZXVzZS9jb3JlJyxcbiAgICAgICAge1xuICAgICAgICAgIGF4aW9zOiBbWydkZWZhdWx0JywgJ2F4aW9zJ11dLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICAgIGR0czogJy4vYXV0by1pbXBvcnRzLmQudHMnLFxuICAgICAgZGlyczogWydzcmMvaG9va3MnXSxcbiAgICB9KSxcbiAgICB1bnBsdWdpblZ1ZUNvbXBvbmVudCh7XG4gICAgICAvLyBcdTVDMDZcdTUxNkNcdTc1MjhcdTdFQzRcdTRFRjZcdTY1M0VcdTUyMzBsaWJyYXJ5L2NvbXBvbmVudHNcdTY1ODdcdTRFRjZcdTU5MzlcdTRFMEJcdTUzNzNcdTUzRUZcdTVCOUVcdTczQjBcdTgxRUFcdTUyQThcdTVCRkNcdTUxNjVcbiAgICAgIC8vIFx1NEUwMFx1NUI5QVx1ODk4MVx1NkNFOFx1NjEwRlx1NUJGQ1x1NTE2NVx1NzY4NFx1OEQ4QVx1NTkxQVx1N0Y1MVx1OTg3NVx1NTJBMFx1OEY3RFx1NEU1Rlx1NjE2Mlx1RkYwQ1x1NTk4Mlx1NjVFMFx1NUZDNVx1ODk4MVx1OEJGN1x1NTJGRlx1NEZFRVx1NjUzOVx1NkI2NFx1OTE0RFx1N0Y2RVxuICAgICAgZGlyczogWydsaWJyYXJ5L2NvbXBvbmVudHMnLCAnc3JjL3BsdWdpbnMnLCAnc3JjLyoqL3ZhYkF1dG9Db21wb25lbnRzJ10sXG4gICAgICBkdHM6ICcuL2NvbXBvbmVudHMuZC50cycsXG4gICAgICByZXNvbHZlcnM6IFtcbiAgICAgICAgRWxlbWVudFBsdXNSZXNvbHZlcih7XG4gICAgICAgICAgaW1wb3J0U3R5bGU6IGZhbHNlLCAvLyBcdTVGQzVcdTk4N0JcdThCQkVcdTdGNkVmYWxzZVx1RkYwQ1x1NTQyNlx1NTIxOVx1NEYxQVx1NEUyNVx1OTFDRFx1NUY3MVx1NTRDRFx1NUYwMFx1NTNEMVx1NEY1M1x1OUE4Q1xuICAgICAgICB9KSxcbiAgICAgIF0sXG4gICAgfSksXG4gIF1cbn1cbiIsICJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiRjpcXFxccHVtYS1uZXh0XFxcXGxpYnJhcnlcXFxcYnVpbGRcXFxcdmlzdWFsaXplclwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiRjpcXFxccHVtYS1uZXh0XFxcXGxpYnJhcnlcXFxcYnVpbGRcXFxcdmlzdWFsaXplclxcXFxpbmRleC50c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vRjovcHVtYS1uZXh0L2xpYnJhcnkvYnVpbGQvdmlzdWFsaXplci9pbmRleC50c1wiO2ltcG9ydCB7IHZpc3VhbGl6ZXIgfSBmcm9tICdyb2xsdXAtcGx1Z2luLXZpc3VhbGl6ZXInXG5cbmV4cG9ydCBjb25zdCBjcmVhdGVWaXN1YWxpemVyOiBhbnkgPSAoKSA9PiB7XG4gIHJldHVybiB2aXN1YWxpemVyKHtcbiAgICBmaWxlbmFtZTogJ3N0YXRzLmh0bWwnLFxuICAgIHRpdGxlOiAnUm9sbHVwIFN0YXRzJyxcbiAgICBnemlwU2l6ZTogdHJ1ZSxcbiAgICBicm90bGlTaXplOiB0cnVlLFxuICAgIGVtaXRGaWxlOiB0cnVlLFxuICB9KVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjtBQUEwTixPQUFPLGtCQUFrQjtBQUNuUCxPQUFPQSxZQUFXO0FBQ2xCLFNBQVMsZUFBZTtBQUV4QixTQUFTLGNBQWMsZUFBZTs7O0FDRC9CLElBQU0sWUFBMEU7QUFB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QUEsRUFFaEIsUUFBUTtBQUFBO0FBQUEsRUFFUixVQUFVO0FBQUE7QUFBQSxFQUVWLGlCQUFpQjtBQUFBO0FBQUEsRUFFakIsZUFBZTtBQUNqQjs7O0FDaERBLElBQU0sU0FBaUM7QUFBQSxFQUNyQyxHQUFHO0FBQUEsRUFDSCxHQUFHO0FBQUEsRUFDSCxHQUFHO0FBQUEsRUFDSCxHQUFHO0FBQ0w7QUFJTyxJQUFNO0FBQUEsRUFDWDtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FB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QUFBLFlBQ25DLGlCQUFpQixDQUFDLFdBQVc7QUFBQSxZQUM3QixZQUFZLENBQUMsVUFBVTtBQUFBLFlBQ3ZCLGVBQWUsQ0FBQyxTQUFTO0FBQUEsVUFDM0I7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0E7QUFBQSxNQUNBLFFBQVE7QUFBQSxNQUNSLFdBQVc7QUFBQSxJQUNiO0FBQUEsSUFDQSxLQUFLO0FBQUEsTUFDSCxTQUFTO0FBQUEsUUFDUCxTQUFTO0FBQUEsVUFDUCxhQUFhLEVBQUUsTUFBTSxLQUFLLENBQUM7QUFBQSxVQUMzQjtBQUFBLFlBQ0UsZUFBZTtBQUFBLFlBQ2YsUUFBUTtBQUFBLGNBQ04sU0FBUyxDQUFDLFdBQWlEO0FBQ3pELG9CQUFJLE9BQU8sU0FBUyxVQUFXLFFBQU8sT0FBTztBQUFBLGNBQy9DO0FBQUEsWUFDRjtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EscUJBQXFCO0FBQUEsUUFDbkIsTUFBTTtBQUFBLFVBQ0osYUFBYSxFQUFFLGFBQWEsV0FBVztBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxRQU16QztBQUFBLE1BQ0Y7QUFBQSxNQUNBLGNBQWM7QUFBQSxJQUNoQjtBQUFBLElBQ0EsU0FBUyxpQkFBaUIsR0FBRztBQUFBLElBQzdCLFFBQVE7QUFBQTtBQUFBO0FBQUEsSUFHUjtBQUFBLEVBQ0Y7QUFDRixDQUFDOyIsCiAgIm5hbWVzIjogWyJkYXlqcyIsICJjb21wcmVzcyIsICJsb2NhbEVuYWJsZWQiLCAicHJvZEVuYWJsZWQiLCAicGF0aCIsICJkYXlqcyJdCn0K
