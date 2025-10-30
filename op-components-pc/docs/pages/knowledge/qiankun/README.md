---
title: 微前端实践
autoSort: 100
---

### 基于 qiankun 的微前端实践

## 一、业务背景

> #### 系统介绍

> MTDS系统：欧派营销服务平台 PC 端后台系统（Design and Service System for Marketing Termina）。MTDS-GROUP系统： 欧派营销集团服务平台 PC 端后台系统。

平台系统业务越来越庞大，十几个子应用模块，且部分业务需要同时在两个平台增加一样的模块，基于后续相同需求、分解业务模块、功能模块复用、降低维护成本以及技术同学对自身的成长需求，所以我们选定 乾坤(qiankun) 来解构应用。

## 二、乾坤(qiankun)

- **1、介绍** [QianKun官网](https://qiankun.umijs.org/)

- **2、优缺点**
  - 优点：技术栈无关、代码库隔离、独立部署、应用通信
  - 缺点：性能降低

## 三、实现

> 根据我们当前的项目业务，创建两个主应用基座MTDS、MTDS-GROUP

<img
  src="https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/mtds/public/qiankun.png"
  alt="QianKun"
  width="600"
  align="bottom" />

### 1、主应用

#### 1.1、src根节点下添加qiankun文件夹

``` js
// 添加apps.js文件
'qiankun/apps.js'

const apps = [
  {
    name: 'handbill',
    entry: 'http://localhost:8088',
    container: '#handbillContainer',
    activeRule: 'handbill'
  }
]
module.exports = apps
```

```js
// 添加init.js文件
'qianun/init.js'

import {
  registerMicroApps,
  start
  // setDefaultMountApp
} from 'qiankun'

import apps from '@/qiankun/apps'

export default function qiankunInit() {
  // 注册微应用
  registerMicroApps(
    apps.map(app => {
      return { ...app }
    }),
    {
      beforeLoad: [
        app => {
          console.log('beforeLoad', app.name)
        }
      ],
      beforeMount: [
        app => {
          console.log('LifeCycle', app.name)
        }
      ],
      afterUnmount: [
        app => {
          console.log('afterUnmount', app.name)
        }
      ]
    }
  )

  // 默认加载第一个微应用
  // setDefaultMountApp(apps[0].activeRule)

  // 启动 qiankun
  start({
    sandbox: { strictStyleIsolation: true } // 开启沙盒模式
  })
}
```

#### 1.2、在 src/layouts/App/index.vue 文件下 路由入口添加子应用容器： #subapp-viewport

```html
<transition name="fade-transform" mode="out-in">
 <keep-alive :include="include" :max="8">
  <router-view />
 </keep-alive>
</transition>
<div id="subapp-viewport"></div>
```

#### 1.3、引入qiankun初始化

```js
// main.js 文件
import qiankunInit from '@/qiankun/init'
qiankunInit()
```

### 2、微应用

> 微应用不需要下载qiankun依赖

#### 2.1、src根节点下添加public-path文件

```js
/* eslint-disable */
if (window.__POWERED_BY_QIANKUN__) {
__webpack_public_path__ = window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__
}
/* eslint-disable */
```

#### 2.2、src/main.js改造

```js
import './public-path'
import Vue from 'vue'
import App from './App.vue'
import router from '@/router'
import store from '@/store'

let instance = null
function render(props = {}) {
  const { container } = props
  instance = new Vue({
    router,
    store,
    render: (h) => h(App)
  }).$mount(container ? container.querySelector('#app') : '#app')
}

// 独立运行时
if (!window.__POWERED_BY_QIANKUN__) {
  render()
}

export async function bootstrap() {
  console.log('[vue] vue app bootstraped')
}
export async function mount(props) {
  console.log('[vue] props from main framework', props)
  render(props)
}
export async function unmount() {
  instance.$destroy()
  instance.$el.innerHTML = ''
  instance = null
  router = null
}
```

#### 2.3、vue.config.js改造

```js
module.exports = {
  publicPath: '/',
  outputDir: 'dist',
  devServer: {
  // 微应用改造
    headers: {
      "Access-Control-Allow-Origin": "*" // 添加允许跨域
    },
    port: 8088,
    https: false,
    hotOnly: true,
    disableHostCheck: true,
    open: true,
    before: app => {}
  },
  transpileDependencies: [
    'vue-echarts',
    'resize-detector'
  ],
  productionSourceMap: false,
  chainWebpack: config => {
    config.plugin('define').tap(args => {
      const argv = process.argv
      if (argv.indexOf('--build-mode') > -1) {
        const env = argv[argv.indexOf('--build-mode') + 1]
        args[0]['process.env'].NODE_ENV = `"${env}"`
      }
      return args
    })
  },
  configureWebpack: {
  // 微应用改造
    output: {
      library: `${name}-[name]`,
      libraryTarget: 'umd', // 把微应用打包成 umd 库格式
      jsonpFunction: `webpackJsonp_${name}`,
    }
  }
}
```

#### 2.4、基于qiankun的全局变量判断是否微应用打开，隐藏菜单、头部、底部等公共组件。不需要独立运行的应用无需判断

```js
// 是否为微应用引入
get isMicroApp () {
 return !!window.__POWERED_BY_QIANKUN__
}
```

### 3、应用通信

[官网文档](https://qiankun.umijs.org/zh/api#initglobalstatestate)

#### 3.1、主应用定义全局状态

> 全局状态只能在主应用中定义

```js
import { initGlobalState } from 'qiankun'

// 全局状态数据
const state = {
 loading: false, // 加载动画
}

// 初始化全局状态
const actions = initGlobalState(state)

// 监听全局状态
actions.onGlobalStateChange((state, prev) => {
 // state: 变更后的状态; prev 变更前的状态
})
// 打开加载动画
state.loading = true
// 设置全局状态 按一级属性设置全局状态，微应用中只能修改已存在的一级属性
actions.setGlobalState(state)

// 移除当前应用的状态监听，微应用 umount 时会默认调用
actions.offGlobalStateChange()
```

#### 3.2、微应用定义全局状态

> 跟主应用使用规则基本一致，不需要定义全局状态

```js
// src/main.js
const globalState = null
export async function mount(props) {
  // 监听全局状态
  props.onGlobalStateChange((state, prev) => {
    globalState = state
    console.log('微应用 state', state)
    console.log('微应用 prev', prev)
  })
  // 关闭加载动画
  globalState.loading = false
  // 设置全局状态 按一级属性设置全局状态，微应用中只能修改已存在的一级属性
  props.setGlobalState(globalState)
  render(props)
}
```

## 四、踩坑记录

1、index.html引入的地图插件导致容器节点被重绘
<div style="color: #f5222d">not existed while xx mounting!</div>
<div style="color: #f5222d">not existed while xxx loading!</div>
解决方案：

```js
// 将地图插件引入方式从index.html改为依赖引入的方式
// package.json "vue-amap": "^0.5.10"
import AMap from 'vue-amap'
```

2、微应用引入第三方库被拦截会报跨域错误
解决方案：

```js
start({
 strictStyleIsolation: true,
 // excludeAssetFilter
 // 可选，指定部分特殊的动态加载的微应用资源（css/js) 不被 qiankun 劫持处理
 excludeAssetFilter: (assetUrl) => {
  // 针对微应用引入的第三方库不做拦截
  const whiteList = ['baidu.map']
  return whiteList.some(w => {
   return assetUrl.includes(w)
  })
 }
})
```
 
## 五、已发布的项目

### 1、主应用: MTDS2(已发布)

- 微应用-传单 microapp-handbill(已发布)
- 微应用-企微 microapp-wecom(已发布)
- 微应用-财务 microapp-finance(正在开发))
