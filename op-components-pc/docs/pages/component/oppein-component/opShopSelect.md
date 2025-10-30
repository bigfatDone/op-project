---
title: 门店选择组件组件
autoSort: 90
autoGroup-2: UC业务组件
---

### opShopSelect 门店选择组件组件

##### 基础使用

::: demo

```vue
<template>
  <el-form v-form>
    <el-form-item label="门店：" label-width="120px">
      <op-market-select v-model="defaultData" @chooseShopData="chooseShopData" />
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
    chooseShopData(){}
  }
}
</script>
<style lang="scss" scoped></style>
```

:::

##### 相关配置

###### 弹窗标题 `title="选择品牌品类"` 默认 `选择品牌品类`

###### 输入框提示语 `placeholder="请选择"` 默认 `请选择`

###### 控制组件是否可编辑 `disabled="true"` 默认 `false`

###### 是否多选 `multiple=true` 默认 `true`

###### 是否虚拟门店 `isVirtual=true` 默认 `true`

###### 搜索参数配置  `defaultSearchConfig = {}` formItem目前只支持input，select类型

###### 表头展示数据 `tableHead = [{ label: '商场编码', value: 'id', width: '50' }]`

###### 回显数据 defaultData

::: demo

```vue
<template>
   <el-form v-form>
    <el-form-item label="门店：" label-width="120px">
      <op-market-select v-model="defaultData" @chooseShopData="chooseShopData" />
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
    chooseShopData(){}
  }
}
</script>
<style lang="scss" scoped></style>
```

:::

##### 配置选项

```js
const props = { 
  title: '门店选择',
  placeholder:'请选择门店',
  disabled: false,
  multiple: true,
  defaultSearchConfig: {
    labelWidth: '50px',
    align: 'right',
    formItem: [
      {
        key: 'orgId',
        value: 'c2a6fcf3ba7342729fd0c2c20e420526'  // 必填
      },
      {
        type: 'input',
        label: '关键字',
        labelWidth: '60px',
        value: null,
        key: 'searchStr',
        placeholder: '999',
        span: 4
      },
      {
        type: 'select',
        label: '品牌',
        key: 'brandName',
        value: null,
        clearable: true,
        multiple: true,
        span: 6,
        options: [
          {
            value: 1,
            label: '1'
          },
          {
            value: 2,
            label: '3'
          }
        ]
      }
    ]
  },
  tableHead: [
    { label: '商场编码', value: 'orgNo', width: '50' },
    { label: '商场名称', value: 'orgName', width: '50' },
    { label: '门店编码', value: 'shopNo', width: '50' },
    { label: '门店名称', value: 'shopName', width: '50' },
    { label: '门店地址', value: 'shopLocationAddress', width: '100' }
  ],
  value: [],
  isVirtual: true
}
```

### Attribute

| name | 说明 | 类型 | 可选值 | 默认值 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| value/v-model(#基础使用) | 已选择门店列表 | Array | - | [] |
| title | 弹窗标题 | String |  | 选择品牌品类 |
| placeholder | 输入框提示语 | String |  | 请选择 |
| multiple | 是否多选 | Boolean | - | true |
| clearable | 控制组件是否可清空 | Boolean | false / true | true |
| disabled | 控制组件是否可编辑 | Boolean | false / true | false |
| isVirtual | 是否虚拟门店 | Boolean | false / true | true |
| defaultSearchConfig | 搜索参数配置（formItem目前只支持input，select类型） | Object | - | 看配置项 |
| tableHead | 表头展示数据 | Array | - | [{ label: '商场编码', value: 'id', width: '50' }] |

### Events

| name | 说明 | 回调参数 |
| :--- | :---: | :------: |
| chooseShopData | 返回当前选中的门店 | - |
