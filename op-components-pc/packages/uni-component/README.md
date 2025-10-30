# uni-component

uni-component 是uview的组件补充，只可以在uni-app架构的项目下使用，可以针对欧派进行定制uni组件开发；
由于该组件库引入后会打进主包，为了控制包体积，目前只允许上传ui/ux级别的组件；

目前组件只暴露了src/components、src/helper、assets文件夹

## 引用方式

```
yarn add @oppein/uni-component
```

#### 1、引入全局方法

```javascript
import UniComponent from '@oppein/uni-component'
Vue.use(UniComponent)
```

#### 2、添加easycom

采用easycom的方式，uni-app在build指令下会自动按需打包，减少打包后的体积

```json
  "easycom": {
    "^opuni-(.*)": "@oppein/uni-component/src/components/$1/index.vue"
  },
```

#### 3、修改vue.config.js

```javascript
// vue.config.js，如没有此文件则手动创建
module.exports = {
    transpileDependencies: ['@oppein/uni-component']
}
```

## 组件开发

> 如果是基于uview的二次封装，有部分uview组件在easycom时会出现寻址失败，需要提前确认
  
1. 组件均在src/components下开发，为了减少easycom命中失败的问题出现，统一采用kebabCase规则，即“xx-yy”的命名方式；
2. css样式可使用scss，一般建议在vue文件下style里写，这样可以更好地让easycom按需使用；
3. 通用的样式写在assets/css文件夹下，统一使用index.css对外暴露
4. 公共方法写在helper文件夹下
