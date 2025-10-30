---
title: 关于公共组件库
autoSort: 100
---

### 介绍

关于公共组件库？

- 提高前端开发效率，降低 WEB 维护成本
- 使用私有 npm 库欧派源 `http://10.10.2.120:8081/repository/npm-group`
- [npm 相关文档(内网)](https://oppein.yuque.com/docs/share/ca4cf1ea-6ff5-40ea-bf14-a4b677af7302?#nexus)

::: warning
  0.5.0版本后的op-file-upload组件不再默认business-type，升级后必须传参！！！
:::

::: tip
  0.6.0版本后支持vue2.6和vue2.7。项目要先安装vue-demi

  ```
  yarn add vue-demi
  ```
  
:::

### 项目配置

根目录
添加 `.npmrc` 文件

```js
registry="http://10.10.2.120:8081/repository/npm-group"
```

or

添加 `.yarnrc` 文件

```js
--registry "http://10.10.2.120:8081/repository/npm-group/"
```

### 下载

`npm i @oppein/oppein-component`
or
`yarn add @oppein/oppein-component`

<!-- ### 单组件引入使用
#### 引入

`import OpFileUpload from '@oppein/oppein-component'`  
`@oppein/oppein-component/es/op-file-upload/index.css`

#### 使用

`<op-file-upload></op-file-upload>` -->

### 完整引入

  > 由于业务组件需要环境支撑，所以无法单独引入且需要初始化环境。
  > 请根据项目配置

```js
// 在src目录下添加 libs/op-ui/index.js
import Vue from 'vue'
import OpUI from '@oppein/oppein-component'
import '@oppein/oppein-component/dist/oppein-component.css'

let env = 'pro'
switch (process.env.NODE_ENV) {
  case 'development':
    env = 'uat'
    break
  case 'uat':
    env = 'uat'
    break
  case 'ver':
    env = 'ver'
    break
  case 'production':
    env = 'pro'
    break
}
Vue.use(OpUI, {
  env,
  appCode: 'MTDS',
  subAppCode: 'MTDSPC001'
})

// main.js
// 在 main.js 引入 或者直接在main.js添加以上内容
import './libs/op-ui'
```

#### 使用

``` js
// index.vue
<op-file-upload></op-file-upload>
```

### 按需引入

借助 babel-plugin-import ，我们可以只需引入需要的组件，以达到减少项目体积的目的。
首先，安装babel-plugin-import:

```
yarn add babel-plugin-import -D
```

然后，将.babelrc 修改为：

``` js
module.exports = {
  presets: ["@vue/app"],
  plugins: [
    [
      "import",
      {
        libraryName: "@oppein/oppein-component",
        libraryDirectory: "lib/es"
      }
    ]
  ]
};
```

接下来，如果你只希望引入部分组件，比如 OpFileUpload 和 OpTable main.js 中写入以下内容，其中OpIcons必须引入，如果业务组件带有接口的，需要先注册RequestServer

```js
import Vue from "vue";
import {
  RequestServer,
  OpImagePreview,
  OpFileUpload,
  OpIcons
} from "@oppein/oppein-component";
import "@oppein/oppein-component/dist/oppein-component.css";
const { baseUrlInst, initAppCode } = RequestServer;
baseUrlInst.init(process.env.VUE_APP_ENV);
initAppCode("ASSPAP002");
Vue.use(OpIcons);
Vue.use(OpImagePreview);
Vue.use(OpFileUpload);
```

### 问题记录

<br/>
<div style="color: #f5222d">1、 OpUI is not defined </div>

[产生原因](https://blog.csdn.net/qq_35459724/article/details/119674294)
使用 `babel-plugin-import` 并且在babel.config.js文件配置了

```js
module.exports = {
  presets: ['@vue/cli-plugin-babel/preset'],
  plugins: [
    [
      'import',
      {
        libraryName: '@oppein/oppein-component',
        libraryDirectory: 'es'
      },
    ],
  ],
}
```

#### 解决方法

```js
// 不需要引入样式
import Vue from 'vue'
const OpUI = require('@oppein/oppein-component').default
import '@oppein/oppein-component/dist/oppein-component.css'

......

Vue.use(OpUI, {
  env,
  appCode: 'MTDS',
  subAppCode: 'MTDSPC001'
})
```

### 组件开发

#### 开始

使用 `yarn plop` 命令快速生成组件 demo 文件

```text
? 项目名称 (demo): name(输入你的组件名称)
```

输入名称确定后将会在 `/packages/` 下生成组件框架
