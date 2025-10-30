---
title: 品牌品类选择组件
autoSort: 90
autoGroup-2: UC业务组件
---

### opBrandCategorySelect 品牌品类选择组件

##### 基础使用

::: demo

```vue
<template>
  <el-form v-form>
    <el-form-item label="品牌品类：" label-width="120px">
      <op-brand-category-select v-model="selection" model-type="popup" @chooseBrandCategoryData="getBrandCategoryData" />
    </el-form-item>
  </el-form>
</template>
<script>
export default {
  data() {
    return {
      selection: []
    }
  },
  methods:{
    getBrandCategoryData(){}
  }
}
</script>
<style lang="scss" scoped></style>
```

:::

##### 相关配置

###### 是否多选 `multiple=true` 默认 `true`

###### 配置弹框宽度config.contentWidth/选项宽度config.tagWidth `config={tagWidth: '200px',contentWidth: '1200px' }` 默认 `config={tagWidth: '200px',contentWidth: '1200px' }`

###### 模式 `modelType="normal"` 默认 `normal`

###### 弹窗标题 `title="选择品牌品类"` 默认 `选择品牌品类`

###### 控制组件是否可编辑 `disabled="true"` 默认 `false`

###### 输入框提示语 `placeholder="请选择"` 默认 `请选择`

::: demo

```vue
<template>
  <el-form v-form>
    <el-form-item label="品牌品类：" label-width="120px">
      <op-brand-category-select v-model="selection" model-type="popup" @chooseBrandCategoryData="getBrandCategoryData" />
    </el-form-item>
  </el-form>
</template>
<script>
export default {
  data() {
    return {
      selection: []
    }
  },
  methods:{
    getBrandCategoryData(){}
  }
}
</script>
<style lang="scss" scoped></style>
```

:::

##### 配置选项

```js
const props = { 
  config: {
    tagWidth: '200px',
    contentWidth: '1200px'
  },
  modelType: 'normal', // normal(普通平铺),popup(弹框模式)
  title: '选择品牌品类', // 标题
  placeholder: '请选择', // 输入框提示语
  disabled: false, // 控制组件是否可编辑
  multiple: true, // 是否多选
  value: []
}
```

### Attribute

| name | 说明 | 类型 | 可选值 | 默认值 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| value/v-model(#基础使用) | 已选择品牌品类列表 | Array | - | [] |
| multiple | 是否多选 | Boolean | - | true |
| config | 配置弹框宽度 | Object | - | { tagWidth: '200px',contentWidth: '1200px' } |
| modelType | 模式 | String | normal(普通平铺),popup(弹框模式) | normal |
| title | 弹窗标题 | String |  | 选择品牌品类 |
| placeholder | 输入框提示语 | String |  | 请选择 |
| disabled | 控制组件是否可编辑 | Boolean | false / true | false |

### Events

| name | 说明 | 回调参数 |
| :--- | :---: | :------: |
| chooseBrandCategoryData | 返回当前选中的品牌品类 | [{brandId: null,brandCode: 'brand_oppein',brandName: '欧派',categoryId: null,categoryCode: 'category_chugui',categoryName: '橱柜',brandCategoryCode: 'brand_oppein_category_chugui',brandCategoryName: '欧派_橱柜'}] |
