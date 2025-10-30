---
title: 渠道选择组件
autoSort: 90
autoGroup-2: UC业务组件
---

### opChannelSelect 渠道选择组件

##### 基础使用

::: demo

```vue
<template>
  <el-form v-form>
    <el-form-item label="渠道：" label-width="120px">
      <op-channel-select v-model="defaultData" @change="change" />
    </el-form-item>
  </el-form>
  
</template>
<script>
export default {
  data() {
    return {
      defaultData: []
    }
  },
  methods:{
    change(){}
  }
}
</script>
<style lang="scss" scoped></style>
```

:::

##### 相关配置

###### 是否多选 `multiple=true` 默认 `true`

###### 组件大小 `size="small"` 默认 `-`

###### 控制组件是否可编辑 `disabled="true"` 默认 `false`

###### 控制组件是否可清空 `clearable="true"` 默认 `true`

::: demo

```vue
<template>
  <el-form v-form>
    <el-form-item label="渠道：" label-width="120px">
      <op-channel-select v-model="defaultData" @change="change" />
    </el-form-item>
  </el-form>
</template>
<script>
export default {
  data() {
    return {
      defaultData: []
    }
  },
  methods:{
    change(){}
  }
}
</script>
<style lang="scss" scoped></style>
```

:::

##### 配置选项

```js
const props = {
  size: 'small',
  clearable: false, // 控制组件是否可清空
  disabled: false, // 控制组件是否可编辑
  multiple: true, // 是否多选
  value: ''
}
```

### Attribute

| name | 说明 | 类型 | 可选值 | 默认值 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| value/v-model(#基础使用) | 已选择渠道 | string | - | - |
| multiple | 是否多选 | Boolean | - | true |
| size | 尺寸大小 | String | medium / small / mini | samll |
| clearable | 控制组件是否可清空 | Boolean | false / true | true |
| disabled | 控制组件是否可编辑 | Boolean | false / true | false |

### Events

| name | 说明 | 回调参数 |
| :--- | :---: | :------: |
| change | 返回当前选中的渠道 | {label: '零售/橱柜/集成厨房,零售/橱柜/常规', value: 'LCJ,LCC'} |
