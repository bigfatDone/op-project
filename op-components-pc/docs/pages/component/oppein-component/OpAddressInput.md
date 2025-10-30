---
title: 地址选择组件
autoSort: 90
autoGroup-1: 基础组件
---

### OpAddressInput 地址选择组件

#### 基础使用

::: demo

```vue
<template>
  <div>
    <div style="margin-bottom: 1em;">地址：{{address}}</div>
    <op-address-input v-model="address" clearable @change="addressChange" />
  </div>
</template>
<script>
export default {
  data() {
    return {
      address: '',
    }
  },
  methods: {
    addressChange(obj) {
      console.log(obj)
    }
  }
}
</script>
<style lang="scss" scoped></style>
```

:::

#### 忽略当前定位城市

::: demo

```vue
<template>
  <div>
    <div style="margin-bottom: 1em;">地址：{{address}}</div>
    <op-address-input
      v-model="address"
      placeholder="不带定位的搜索,失去焦点后自动关闭"
      hide-position
      :auto-hide-after-blur="100"
      clearable
      @change="addressChange"
    />
  </div>
</template>
<script>
export default {
  data() {
    return {
      address: '',
    }
  },
  methods: {
    addressChange(obj) {
      console.log(obj)
    }
  }
}
</script>
<style lang="scss" scoped></style>
```

:::

#### 与行政区域选择器联动

::: demo

```vue
<template>
  <div>
    <div style="margin-bottom: 1em;">地址：{{address}}</div>
    <op-address-input v-model="address" clearable @change="addressChange" />
    <op-region-select v-model="customerRegionCode" :is-show-country="true" :mutiple-val="false" :type="4" @chooseRegionData="chooseData" />
  </div>
</template>
<script>
export default {
  data() {
    return {
      address: '',
      customerRegionCode: ''
    }
  },
  methods: {
    addressChange(obj) {
      console.log('op-address-input',obj)
      if (obj) {
        this.customerRegionCode = `${obj.adcode}000000`
      } else {
        this.customerRegionCode = ''
      }
    },
    chooseData(obj) {
      console.log('op-region-select',obj)
    }
  }
}
</script>
<style lang="scss" scoped></style>
```

:::

### Attribute

| name | 说明 | 类型 | 可选值 | 默认值 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| [value](#基础使用) | v-model | String | - | - |
| autoHideAfterBlur | 是否失去焦点后自动隐藏，true默认3秒，传入时间毫秒 | Boolean / Number | - | false |
| hidePosition | 是否隐藏当前定位行，隐藏后查询地址不再限制当前省市 | Boolean | - | false |
| poiParams |[POI参数](https://developer.amap.com/api/webservice/guide/api/newpoisearch#t5) [POI分类编码](https://developer.amap.com/api/webservice/download) | Object | - | - |
| disabled | 是否禁用 | Boolean | - | false |
| clearable | 是否可清除 | Boolean | - | false |
| placeholder | 输入提示 | String | - | '输入地址关键字后按回车搜索' |

### handler

| name | 说明 | 参数 |
| :--- | :---: |  :---: |
| onError | 错误处理 | (error: {type:String,message:String,data:Location}, cb) |


### Events

| name | 说明 | 回调参数 |
| :--- | :---: | :------: |
| change | 返回当前选中的位置对象 | (obj) |