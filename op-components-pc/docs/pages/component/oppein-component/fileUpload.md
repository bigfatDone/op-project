---
title: 上传组件
autoSort: 90
autoGroup-1: 基础组件
---

### FileUpload 上传

在移动端环境下，会自动切换成移动端的交互

::: warning
  0.5.0版本后的op-file-upload组件不再默认business-type，升级后必须传参！！！
:::
##### 基础使用
::: demo

```vue
<template>
  <op-file-upload v-model="attachments" business-type="Public"></op-file-upload>
</template>
<script>
export default {
  data() {
    return {
      attachments: []
    }
  }
}
</script>
<style lang="scss" scoped></style>
```

:::

##### 相关配置

###### `value` / `v-model` 双向绑定返回已经上传/默认需要预览列表，
0.4.5版本新增，每一项已经上传/需要预览的文件对象，包含：`isDelete<Boolean>`、`isDownload<Boolean>`分别控制是否显示删除、下载按钮

###### 文件上传系统标识 `sysPlatForm="MTDS"` 默认取当前组件注册的appCode

###### 文件上传业务标识(必填) `businessType="Public"`，必须传！！！！

###### 文件上传是否为私有库（可选） `authType="0"` 默认 `0`为公有储存，`1`为私有，私有上传会返回signatureUrl，带签名URL
###### 签名有效时长和OSS图片处理样式私有（可选） `signatureOption="{ expires: 30, process: 'image/circle,r_100' }"` 默认 `expires`为有效时间，单位为秒，`process`图片处理参数，authType为`1`时候生效，[阿里云OSS图片处理参数文档](https://help.aliyun.com/document_detail/101260.html "新版图片处理指南")，

::: demo

```vue
<template>
  <op-file-upload
    business-type="Public"
    :signature-option="{ expires: 30, process: 'image/circle,r_100' }"
    :auth-type="1"
    v-model="attachments">
  </op-file-upload>
</template>
<script>
export default {
  data() {
    return {
      attachments: []
    }
  }
}
</script>
<style lang="scss" scoped></style>
```

:::

##### 组件大小

`size="mini/small/medium"` 默认 `small`
::: demo

```vue
<template>
  <el-row>
    <el-col :span="8">
      <op-file-upload v-model="attachments" size="mini" business-type="Public"></op-file-upload>
    </el-col>
    <el-col :span="8">
      <op-file-upload v-model="attachments" business-type="Public"> </op-file-upload>
    </el-col>
    <el-col :span="8">
      <op-file-upload v-model="attachments" size="medium" business-type="Public"></op-file-upload>
    </el-col>
  </el-row>
</template>
<script>
export default {
  data() {
    return {
      attachments: []
    }
  }
}
</script>
<style lang="scss" scoped></style>
```

:::

##### 组件风格

 `listType="text"`
::: demo

```vue
<template>
  <op-file-upload
    v-model="attachments"
    business-type="Public"
    listType="text">
  </op-file-upload>
</template>
<script>
export default {
  data() {
    return {
      attachments: []
    }
  }
}
</script>
<style lang="scss" scoped></style>
```

:::

##### 配置选项

```js
const props = { 
  name: 'name', // 组件内兼容字段 filename || name || ossKey || path
  src: 'ossKey', // 组件内兼容字段 ossKey || path || url || src || name
}
```

::: demo

```vue
<template>
  <op-file-upload v-model="attachments" :props="props" business-type="Public"></op-file-upload>
</template>
<script>
export default {
  data() {
    return {
      props: {
        name: 'name1',
        src: 'url1',
      },
      attachments: [{
        name1: 'git.png',
        url1: 'https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/MTDS/DELIVERY/630095988429991936.png',
      }]
    }
  }
}
</script>
<style lang="scss" scoped></style>
```

:::

### Attribute

| 参数                       |                  说明                  |                 类型                 | 可选值 |                           默认值                            | 版本 |
|:-------------------------|:------------------------------------:|:----------------------------------:| :---: |:--------------------------------------------------------:| :---: |
| [value](#基础使用) / v-model |               已上传文件列表                |               Array                | - |                            []                            | |                       | | 
| sysPlatForm              |             文件上传系统标识            |               String               |  |                           组件库注册的appCode                           | |
| businessType             |             文件上传业务标识(必填)             |               String               |  |                                                    | |
| authType                 |              上传储存类型(可选)              |               Number               |  |                       公有：0 默认，私有：1                       | |
| signatureOption          | authType为**1**才有效，签名有效时长和OSS图片处理样式私有(可选) |               Object               |  |                          { expires: 30, process: 'image/circle,r_100' }                          | |
| [listType](#组件风格)        |              上传文件列表的样式               |               String               | text / wall-list |                        wall-list                         | |
| [size](#组件大小)            |                组件展示大小                |               String               | medium / small / mini |                          small                           | |
| accept                   |                文件接受类型                |               String               |  |                            *                             | |
| maxSize                  |             文件接受大小 单位（M）             |               Number               |  |                            50                            | |
| maxLength                |               文件最大上传数量               |               Number               |  |                           不限制                            | |
| multiple                 |                是否支持多选                |              Boolean               |  |                          false                           | |
| isDelete                 |                是否可删除                 |              Boolean               |  |                           true                           | |
| maxDuration              |             app环境下录像最大长度             |               Number               |  |                            15                            | |
| actionsType              |               移动端可操作类型               |               Array                |  | ['camera', 'video', 'pickImg', 'pickVideo', 'pickMedia'] | |
| isDownload               |               是否显示下载按钮               |              Boolean               |  |                           true                           | |
| isUpload                 |               是否展示上传按钮               |              Boolean               |  |                           true                           | |
| [props](#配置选项)           |                 配置选项                 |               Object               | - |             { name: 'name', src: 'ossKey' }              |  > 0.0.18 |
| on-success               |              文件上传成功时的钩子              | function(response, file, fileList) | - |                                                          | > 0.0.22 |
| on-remove                |             文件列表移除文件时的钩子             |      function(file, fileList)      | - |                                                          | > 0.0.22 |
