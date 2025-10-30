---
title: uni-app组件库
autoSort: 100
---

# uni-component

uni-component 是uview的组件补充，只可以在uni-app架构的项目下使用，可以针对欧派进行定制uni组件开发；
由于该组件库引入后会打进主包，为了控制包体积，目前只允许上传ui/ux级别的组件；

目前组件只暴露了src/components、src/helper、assets文件夹

## 项目地址

<https://gitlab.oppein.com/Front-End-Team-MIMD/op-components-pc> 

目录： packages/uni-component

## 引用方式

```
yarn add @oppein/uni-component

```

#### 引入全局逻辑

```javascript
import UniComponent from '@oppein/uni-component'
Vue.use(UniComponent)

```

#### 添加easycom

采用easycom的方式，uni-app在build指令下会自动按需打包，减少打包后的体积；

> 这里的前缀配置方式，是由使用项目决定，并没有强关联；目前建议统一使用opuni-前缀，如果各个部门有独立前缀要求，请在项目中自行修改配置

```json
  "easycom": {
    "^opuni-(.*)": "@oppein/uni-component/src/components/$1/index.vue"
  },

```

#### 修改vue.config.js

```javascript
// vue.config.js，如没有此文件则手动创建
module.exports = {
    transpileDependencies: ['@oppein/uni-component']
}

```

## 开发方式

### 组件开发

> 如果是基于uview的二次封装，有部分uview组件在easycom时会出现寻址失败，需要提前确认

1. 所有组件均在src/components下开发，为了减少easycom命中失败的问题出现，统一采用kebabCase规则，即“xx-yy”的命名方式；
2. css样式可使用scss，一般建议在vue文件下style里写，这样可以更好地让easycom按需使用；
3. 通用的样式写在assets/css文件夹下，统一使用index.css对外暴露
4. 公共方法写在helper文件夹下
5. 存在全局注册的逻辑，写在components/index.js中，对外通过Vue.use方式使用

### 本地开发调试

本地h5开发命令：yarn run dev:h5

本地小程序开发命令：yarn run dev:mp-weixin

开发方式和普通的uni-app项目没有区别，在components中开发组件，在pages中开发页面；需要注意的是，调试用的组件不要放在src/component的目录下；

pages目录暂无强制规范，此目的仅为demo页面目录，不会影响打包输出
