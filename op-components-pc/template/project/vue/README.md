## 开发规范

### 1、命名方式

新增组件统一在packages目录下新增 op-xxxx 文件夹，并且文件夹下包含src目录、index.js、和package.json

1. src目录存放组件开发代码，如果存在需要区分移动端和pc端表现，在src目录下添加pc文件和mobile文件夹分别存在不同端的逻辑；
2. index.js 负责对外暴露引用方式
3. package.json 描述组件名称，内容如下

```json
{
  "name": "op-table",
  "main": "index.js",
  "version": "0.0.1",
  "private": "true"
}
```

### 2、css开发规范 - PBEM 命名

基于 PBEM 命名，其中 P 代表 Prefix，B 代表 Block ，E 代表 Element ， M 代表 Modifier。
