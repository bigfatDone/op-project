---
title: 地图选择组件
autoSort: 90
autoGroup-1: 基础组件
---

### OpMapSelect 地图选择组件

#### 基础使用

::: demo

```vue
<template>
  <div>
    <div>地址：{{address}}</div>
    <div>经纬度：{{`[${lng}, ${lat}]`}}</div>
    <el-button type="primary" @click="openMap">地图</el-button>
  </div>
</template>
<script>
export default {
  data() {
    return {
      address: '',
      lat:'',
      lng: ''
    }
  },
  methods: {
    openMap() {
      this.$mapSelect({
        lnglat: [113.376011, 23.137141]
      }).then((res) => {
        console.log(res)
        this.address = res.address
        this.lng = res.lnglat.lng
        this.lat = res.lnglat.lat
      })
    }
  }
}
</script>
<style lang="scss" scoped></style>
```

:::

#### 错误处理

可以传入onError方法自定义处理错误场景

```javascript
const ERROR_TYPE = {
  NO_LOCATION: {
    type: 'no_location',
    message: '没有选择位置'
  }
}
```

::: demo

```vue
<template>
  <div>
    <div>地址：{{address}}</div>
    <div>经纬度：{{`[${lng}, ${lat}]`}}</div>
    <el-button type="primary" @click="openMap">地图</el-button>
  </div>
</template>
<script>
export default {
  data() {
    return {
      address: '',
      lat:'',
      lng: ''
    }
  },
  methods: {
    handleError(error, cb) {
      console.log(error)
      if(error.type === 'no_location') {
        this.$message.warning('请选择位置信息')
        // cb()，该回调函数目前用于关闭对话框
      }
    },
    openMap() {
      this.$mapSelect({
        onError: this.handleError
      }).then((res) => {
        console.log(res)
        this.address = res.address
        this.lng = res.lnglat.lng
        this.lat = res.lnglat.lat
      })
    }
  }
}
</script>
<style lang="scss" scoped></style>
```

:::


### 全局方法

Vue.prototype 添加了全局方法$mapSelect。因此在 vue instance 中可以采用本页面中的方式调用 MapSelect

### 单独引用

```javascript
import { DialogMapFnc } from "@oppein/oppein-component/lib/es/op-map-select"
```

此时调用方法为 DialogMapFnc(options)。我们也为每个 type 定义了各自的方法，如 DialogMapFnc.success(options)

### 数据结构

```typescript
interface Location {
  address: String
  lnglat: Amap.LngLat // https://developer.amap.com/api/jsapi-v2/documentation#lnglat
  localCity: (new AMap.CitySearch()).getLocalCity // https://developer.amap.com/api/jsapi-v2/documentation#citysearch
  regeocode: (new AMap.Geocoder()).getAddress// https://developer.amap.com/api/jsapi-v2/documentation#geocoder
}
```

### Attribute

| name | 说明 | 类型 | 可选值 | 默认值 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| lnglat | 初始化经纬度 | Array/高德lnglat对象 | - | - |
| address | 初始化地址 | String | - | - |
| height | 对话框高度 | String | - | '500px' |
| width | 对话框宽度 | String | - | '80%' |

### handler

| name | 说明 | 参数 |
| :--- | :---: |  :---: |
| onError | 错误处理 | (error: {type:String,message:String,data:Location}, cb) |

