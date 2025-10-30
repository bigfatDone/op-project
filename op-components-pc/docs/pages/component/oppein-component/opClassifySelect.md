---
title: 事业线选择组件
autoSort: 90
autoGroup-2: UC业务组件
---

### opClassifySelect 事业线选择组件

##### 基础使用

::: demo

```vue
<template>
  <el-form v-form>
    <el-form-item label="事业线：" label-width="120px">
      <op-classify-select v-model="defaultData" @chooseClassifyData="chooseClassifyData" />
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
    chooseClassifyData(){}
  }
}
</script>
<style lang="scss" scoped></style>
```

:::

##### 相关配置

###### 是否多选 `multiple=true` 默认 `true`

###### 聚焦事件 `selectFocus="selectFocus"` 默认 `-`

###### 控制组件是否可清空 `clearable="true"` 默认 `true`

###### 控制组件是否可编辑 `disabled="true"` 默认 `false`

###### 输入框提示语 `placeholder="请选择"` 默认 `请选择`

::: demo

```vue
<template>
  <el-form v-form>
    <el-form-item label="事业线：" label-width="120px">
      <op-classify-select v-model="defaultData" @chooseClassifyData="chooseClassifyData" />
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
    chooseClassifyData(){}
  }
}
</script>
<style lang="scss" scoped></style>
```

:::

##### 配置选项

```js
const props = { 
  selectFocus: Function, // 聚焦事件
  clearable: false, // 控制组件是否可清空
  disabled: false, // 控制组件是否可编辑
  multiple: true, // 是否多选
  value: []
}
```

### Attribute

| name | 说明 | 类型 | 可选值 | 默认值 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| value/v-model(#基础使用) | 已选择事业线列表 | Array | - | [] |
| multiple | 是否多选 | Boolean | - | true |
| selectFocus | 聚焦事件 | Function | - | - |
| clearable | 控制组件是否可清空 | Boolean | false / true | true |
| disabled | 控制组件是否可编辑 | Boolean | false / true | false |

### Events

| name | 说明 | 回调参数 |
| :--- | :---: | :------: |
| chooseClassifyData | 返回当前选中的事业线 | ['OP_OBLD0'] |
