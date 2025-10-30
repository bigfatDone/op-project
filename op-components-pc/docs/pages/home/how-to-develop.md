---
title: 开发方式
autoSort: 98
---

各部门可以根据自己业务发展的情况，可以自行在packages文件夹下新增项目，目前只允许新增以下三种类型的项目，并遵循以下项目命名规则

1、vue组件库，xxxx-component，建议vue组件库都基于@vue/composition-api开发，可以让大家更好地熟悉vue3的composition写法；另外要注意，尽量写ssr兼容的组件，因为vuepress是服务端渲染。

2、ts/js工具库，如果是些类似hooks的方法，建议基于vue-demi开发，可以同时兼容vue2和vue3

3、uni-component组件库, xxx-uni-component

## 项目初始化

1、先全局安装[pnpm](https://pnpm.io/zh/6.x/motivation)

2、在根目录执行pnpm i；pnpm i 执行完毕后，执行一次npm run build:packages

3、在需要开发的packages项目的根目录下执行package.json指令，如在packages/oppein-component目录下执行yarn dev进入开发模式

## 添加项目和组件

1、在根目录执行yarn plop

2、选择要新建的类型

![自动化生成](@img/plop1.png)

![自动化生成2](@img/plop2.png)