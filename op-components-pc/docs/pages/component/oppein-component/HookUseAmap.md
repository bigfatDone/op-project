---
title: useAmapJsApi
autoSort: 90
autoGroup-2: hooks
---

### useAmapJsApi

获取高德地图工具

::: tip
在项目中通过以下方式引入

```javascript
import { HookFunction } from "@oppein/oppein-component" 
const { useAmapJsApi } = HookFunction
```

:::

#### demo

::: demo

```vue
<template>
  <div>
    <div
      id="amapContainer"
      style="height: 300px;"
    ></div>
  </div>
</template>
<script>
import HookFunction from "../../../../packages/oppein-component/lib/es/hook-function/index.js"
import { defineComponent, ref, computed } from "vue-demi"
const { useAmapJsApi } = HookFunction
export default defineComponent({
  setup() {
    const {map, location, initMap, EVENT_TYPE} = useAmapJsApi({
      elIds: {
        container: 'amapContainer',
      },
      callback: handleEvent
    })

    function handleEvent(event) {
      if (event === EVENT_TYPE.SET_MARKER) {
        console.log(location.value)
      }
    }

    initMap()
    
    return {
      location
    }
  }
})
</script>
```

:::

#### 用法

```javascript
const { 
  // const
  EVENT_TYPE,

  // ref
  map, // 地图实例 (https://developer.amap.com/api/jsapi-v2/documentation#map)
  AMap, // AMap实例
  autoComplete, // 地址自动搜索实例 (https://developer.amap.com/api/jsapi-v2/documentation#autocomplete)
  geocoder, // 位置解析实例 (https://developer.amap.com/api/jsapi-v2/documentation#geocoder)
  location,
  marker, // 标记实例，目前地图只允许唯一标记 (https://developer.amap.com/api/jsapi-v2/documentation#marker)

  // function
  setSingleMarker,
  getAddressByLnglat,
  initMap,
  setCenter,
  translateLnglat
 } = useAmapJsApi({
  elIds: {
    container: 'amapContainer',
    // search: 'search-input'
  },
  mapConfig: {},
  plugin: [],
  callback: handleEvent,
})

```

##### location

位置数据

```typescript
interface Location {
  address: String
  lnglat: Amap.LngLat // https://developer.amap.com/api/jsapi-v2/documentation#lnglat
  localCity: (new AMap.CitySearch()).getLocalCity // https://developer.amap.com/api/jsapi-v2/documentation#citysearch
  regeocode: (new AMap.Geocoder()).getAddress// https://developer.amap.com/api/jsapi-v2/documentation#geocoder
}
```

##### EVENT_TYPE

```javascript
const AUTO_COMPLETE_SELECT = 'autoCompleteSelect'
const SET_MARKER = 'setMarker'

const EVENT_TYPE = {
  AUTO_COMPLETE_SELECT,
  SET_MARKER
}
```

##### setSingleMarker

在地图上设置单个marker

```typescript
export declare function setSingleMarker(
  lnglat: AMap.LngLat | Array<Number>, // 高德经纬度对象
  customAddress: String, // 自定义地址
): void
```

##### getAddressByLnglat

根据lnglat获取地址解析对象

```typescript
export declare function getAddressByLnglat(
  lnglat: AMap.LngLat | Array<Number>, // 高德经纬度对象
): Promise<Location>
```

##### initMap

地图初始化，调用后才会生成map实例

```typescript
export declare function initMap(): void
```

##### setCenter

设置地图中心点

```typescript
export declare function setCenter(
  lnglat: AMap.LngLat | Array<Number>, // 高德经纬度对象
  zoom: Number, // 缩放单位
): void
```

##### translateLnglat

转译lnglat数据

```typescript
export declare function translateLnglat(
  lnglat: AMap.LngLat | Array<Number>, // 高德经纬度对象
): AMap.LngLat
```


### params

| name | 类型 | 说明 |
| :--- | :---: | :------: |
| elIds | Object | 绑定元素id, 目前提供container(地图主容器)和search(地址搜索框)两个属性 |
| mapConfig | Object | AMap.map的[参数](https://developer.amap.com/api/jsapi-v2/documentation#map) |
| plugins | - | AMap.plugin数组 |
| callback | - | 事件回调，(event) => void, event参数是EVENT_TYPE的值 |
