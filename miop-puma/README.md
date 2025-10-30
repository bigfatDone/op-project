# 欧派PC脚手架
## 1、目录结构

```
.
├── README.md
├── babel.config.js
├── jsconfig.json
├── package.json
├── postcss.config.js
├── src
│   ├── App.vue
│   ├── api                  // 接口目录
│   │   └── uc.js
│   ├── assets               // 静态图片资源
│   │   ├── 401_images
│   │   ├── 404_images
│   │   └── images
│   ├── components          // 组件
│   │   ├── common          // 公共的通用组件
│   │   └── form            // 表单，弹窗输入类型的公共组件
│   ├── directive
│   │   ├── el-drag-dialog
│   │   ├── el-table
│   │   └── sticky.js
│   ├── helper                  // 通用js方法
│   │   ├── constant.js
│   │   ├── cookieExpand.js
│   │   ├── dom.js
│   │   ├── env.js
│   │   ├── handlerData.js
│   │   ├── tool.js
│   │   ├── url.js
│   │   ├── util.js
│   │   └── validate.js
│   ├── icons                   // svg-icon文件
│   │   ├── index.js
│   │   ├── svg
│   │   └── svgo.yml
│   ├── layout                  // 整体布局
│   │   ├── components
│   │   ├── index.vue
│   │   └── mixin
│   ├── libs                    // 第三方库配置
│   │   ├── element-ui
│   │   ├── op-upload
│   │   └── tailwindcss
│   ├── main.js
│   ├── mixins
│   │   └── permission.js
│   ├── plugins                   // 第三方js sdk
│   │   ├── amapApi.js
│   │   ├── emitterBus.js         // EventBus
│   │   ├── loadScript.js
│   │   └── statistics.js         // 埋点sdk
│   ├── router                    // 路由
│   │   ├── index.js
│   │   ├── middleware
│   │   ├── routes
│   │   └── routes.js
│   ├── services                // axios统一封装
│   │   ├── axios.js
│   │   ├── baseUrl.js
│   │   ├── convertors
│   │   ├── index.js
│   │   ├── interceptors
│   │   └── utils.js
│   ├── store                   // vuex目录
│   │   ├── getters.js          // 全局getter
│   │   ├── index.js
│   │   └── modules             // vuex modules
│   ├── styles                  // 全局样式
│   │   ├── element-ui.scss
│   │   ├── index.scss
│   │   ├── mixin.scss
│   │   ├── sidebar.scss
│   │   ├── transition.scss
│   │   └── variables.scss
│   └── views                   // 页面
│       ├── dashboard
│       ├── error-page
│       ├── home.vue
│       └── redirect
├── stylelint.config.js
├── tailwind.config.js
├── vue.config.js
└── yarn.lock
```

## 2、技术选型

### 2.1、Element-ui
PC项目全局引入Element-ui，默认大小 size: mini；

自定义指令:
1、v-el-drag-dialog：支持对话框拖拽
```html
<el-dialog v-el-drag-dialog></el-dialog>
```

2、v-el-height-adaptive-table： 表格高度自适应
参数说明：
bottomOffset: 距离底部的高度，el-table中height属性必须配置
updateToFix: 当前table所在的界面出现dom重排后，是否重新计算高度，所传的值是异步响应时间
     eg: updateToFix: 300，将会在300ms后重新计算高度
```html
<el-table
  height="550px"
  v-el-height-adaptive-table="{

    bottomOffset: 100,
    updateToFix: 200,
  }">
</el-table>
```
项目中/compoments/common/TableWrap 已经封装好了统一的TableWrap组件，可直接使用

3、TransitionWrap：过渡组件，主要用在高级搜索展开和收集的动画交互，组件在/compoments/common/TransitionWrap

4、CreateFunc：组件API化封装

使用例子：

```vue
// DialogA组件
// /DialogA/A.vue
<template>
  <div>
    <el-dialog
      v-el-drag-dialog
      :title="title"
      :visible.sync="dialogVisible"
      @close="closeDialog"
      width="500px"
      :close-on-click-modal="false"
    >
      <div class="text-center">
        <el-button @click="closeDialog">取消</el-button>
        <el-button type="primary" @click="onSubmit">生成施工计划</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
export default {
  props: {
    title: {
      type: String,
      default: '',
    },
    defaultData: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      dialogVisible: false,
    }
  },
  methods: {
    onSubmit() {
      // 触发returnValue事件可以让API组件异步返回值
      this.$emit('returnValue', true)
    },
    closeDialog() {
      // 关闭时必须调用一次$emit('close')
      this.$emit('close')
    },
  },
  created() {
    this.dialogVisible = true
    this.infoObj = {
      ...this.defaultData,
    }
  },
}
</script>
```

```javascript
// /DialogA/index.js
import ImportTemplate from './DialogA.vue'
import CreateVueFunc from '@/components/form/CreateFunc'
export default CreateVueFunc(ImportTemplate)

```

使用：

```javascript
import DialogA from "@/compoment/DialogA"

//
DialogA({
  title: '测试'
}).then(res => {})
```

5、v-op-permission：用户权限控制隐藏显示
参数说明：

- 指令参数：对应系统标识(uc上的系统code)

- 指令的绑定值：权限标识(对应uc上 权限管理 -> 菜单项中对应的权限标识)

PS：不传指令参数，默认取PUMA

```html
// 指令参数：PUMA
// 指令的绑定值：showButton
<el-button v-op-permission:PUMA="'showButton'">权限按钮</el-button>

```

### 2.2、tailwindcss

原子形CSS样式库，在项目中使用规范如下

1、页面的大布局可以采用原子型CSS

2、关键组件依然需要语意化类名，如

```css
.component-A {
  @apply text-sm py-1;
}
```

3、全局的主题可以通过配置/libs/tailwindcss/taiwind.css 和 tailwind.config.js

具体使用方式可以查看[tailwindcss](https://tailwindcss.com/docs)文档

### 2.3、svg-icon

可通过在icons/svg文件加中添加svg文件，随时使用svg图片

```html
<!-- 所有的svg文件放在src/icons/svg目录里，新增svg只需把文件复制到该目录下就行
  icon-class对应svg文件名 -->
<svg-icon icon-class="fullscreen"></svg-icon>
```
## 3、代码规范

1、组件统一使用大写驼峰命名，如： TableWrap.vue / TableWrap/index.vue
2、页面采用破折号的方式命名,如：base-manager.vue
3、接口统一写在api目录下
4、本地开发需要增加.env.development.local文件，
