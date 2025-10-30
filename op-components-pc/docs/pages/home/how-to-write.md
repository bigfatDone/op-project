---
title: 编写文档
autoSort: 99
---

# 编写文档

大家编写统一格式的文档，能减低阅读文档的成本，请大家基于下列的规范编写文档。所有文档都在docs/pages目录下，均用markdown编写。

#### 文档目录

```
.
└── pages
    ├── component            // 组件库
    │   ├── base-ui          // ui规范
    │   ├── oppein-component // 平台组件库
    │   └── uni-component    // uni组件库
    ├── home                 // 首页
    ├── knowledge            // 知识库
    │   ├── build
    │   ├── guide
    │   └── qiankun
    └── project              // 项目相关
        └── mtds
```

## 组件库文档

组件库的文档都存放在docs/pages/documents目录下，documents目录下的子目录代表独立的组件库。

组件库下每个组件都要单独md，每个文档都需要至少包含以下内容：

1、基本使用说明

2、关键参数的用法demo

3、props和event说明

新增项目后，需要在docs/.vuepress/enhanceApp.js下引入组件库，会有以下两种情况：

#### ssr友好的组件，可直接引入

```javascript
import NewComponent from '../../packages/NewComponent'
export default ({
    Vue,
  }) => {
    Vue.use(CompositionApi)
    Vue.use(NewComponent)
  }
```

#### ssr不友好的组件，有以下两种方式引入

1、 判断是否在browser环境下再引入

```javascript
const componentFiles = require.context('../../packages/oppein-component/lib/es', true, /index\.js$/)
export default ({
    Vue,
  }) => {
    Vue.use(CompositionApi)
    if(isBrowser) {
      componentFiles.keys().forEach((path, index) => {
        Vue.use(comp.default)
      })
    }
  }
```

2、在 docs/.vuepress/components目录下新增vue组件

```vue
<template>
  <component
    v-if="dynamicComponent"
    :is="dynamicComponent"
    v-bind="$attrs"
    v-on="$listeners">
  </component>
</template>
<script>
export default {
  data() {
    return {
      dynamicComponent: null
    }
  },
  mounted () {
    import('../../../packages/oppein-component/lib/es/op-select-personnel/index').then(module => {
      this.dynamicComponent = module.default
    })
  }
}
</script>
```

::: tip
由于项目是pnpm架构，node_modules结构跟普通的npm有差别，vuepress build会出现webpack找不到modules的错误，此时需要先排查是哪个第三方包没有被识别，一般这种包的packages.json是多入口的，比如ali-oss；
排查出包后，在config.js中添加以下代码

```javascript
configureWebpack: {
    resolve: {
      alias: {
        "ali-oss": path.resolve(__dirname, "../../node_modules/ali-oss/dist/aliyun-oss-sdk.js"),
      },
    },
  },
```
:::

## 工具库文档

工具库的文档都要存放在docs/pages/utils目录下，utils目录下的子目录代表独立的工具库。

工具库下每个function都要单独md，文档至少包含以下内容：

1、方法的interface/type/参数说明；

2、使用例子