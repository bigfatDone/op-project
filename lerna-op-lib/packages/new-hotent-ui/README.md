# hotent-ui
[![NPM version](https://img.shields.io/npm/v/dva.svg?style=flat)](https://npmjs.org/package/hotent-ui)
[![NPM downloads](http://img.shields.io/npm/dm/dva.svg?style=flat)](https://npmjs.org/package/hotent-ui)
[![Dependencies](https://david-dm.org/dvajs/dva/status.svg)](https://david-dm.org/dvajs/hotent-ui)

`Hotent-ui`是一个以`vue2`和`Element-ui`为基础的组件库，提供了大量组件和特性用于快速搭建管理类系统。

## 使用说明

### npm安装
推荐使用 npm 的方式安装，它能更好地和`webpack`打包工具配合使用。
```
npm i hotent-ui -S
```

### 引入hotent-ui
在`main.js`中按照以下方式引入组件：
```
import Vue from 'vue'
import HotentUi from 'hotent-ui'
import 'hotent-ui/lib/hotent-ui.css'

Vue.use(HotentUi)
```

### 开始使用

至此，一个基于`Hotent-ui`的开发环境已经搭建完毕，现在就可以编写代码了。各个组件的使用方法请参阅它们各自的文档。

## License

[MIT](https://tldrlegal.com/license/mit-license)