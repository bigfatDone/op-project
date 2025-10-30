---
title: 行政区域选择组件
autoSort: 90
autoGroup-1: 基础组件
---
### RegionSelect 行政区域选择组件

op-region-select 国家省市区街道选择组件

### 基本用法

:::demo

```vue
<template>
  <div>
    <op-region-select v-model="areaCode"></op-region-select>
  </div>
</template>
<script>
export default {
  data() {
    return {
      areaCode: ''
    };
  },
};
</script>
```

:::

### 禁用状态

:::demo

```vue
<template>
  <div>
    <op-region-select v-model="areaCode" :disabled="true"></op-region-select>
  </div>
</template>
<script>
export default {
  data() {
    return {
      areaCode: ''
    };
  },
};
</script>
```

:::

### 展示区域类型

目前支持配置定制展示区域类型
:::demo

```vue
<template>
  <div>
    <op-region-select v-model="areaCode" :type="3"></op-region-select>
  </div>
</template>
<script>
export default {
  data() {
    return {
      areaCode: ''
    };
  },
};
</script>
```

:::

### 展示国家

:::demo

```vue
<template>
  <div>
    <op-region-select v-model="areaCode" :type="4" :isShowCountry="true"></op-region-select>
  </div>
</template>
<script>
export default {
  data() {
    return {
      areaCode: ''
    };
  },
};
</script>
```

:::

### 绑定值类型

配置mutipleVal，可以指定绑定值的类型；false时，只返回最终的行政区域编码，true时，返回各个级别的行政区域编码，','号间隔
:::demo

```vue
<template>
  <div>
    <div>
      <div>单个值： {{singleCode}}</div>
       <op-region-select v-model="singleCode" :type="3" :mutipleVal="false"></op-region-select>
    </div>
    <div>
      <div>多个值： {{mutipleCode}}</div>
      <op-region-select v-model="mutipleCode" :type="3" :mutipleVal="true"></op-region-select>
    </div>
  </div>
  
  
</template>
<script>
export default {
  data() {
    return {
      singleCode: '',
      mutipleCode: ''
    };
  },
};
</script>
```

:::

### Attribute

#### 公共属性

| 参数 | 说明 | 类型 | 可选值 | 默认值 | 版本 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| value / v-model | 绑定值 | String | - | - | |
| disabled | 组件是否禁用 | Boolean | true/false | false | |
| isShowCountry | 是否展示国家 | Boolean | true/false | false| |
| type | 可选类型：国家country(0)，省province(1)，市city(2)，区area(3)，镇county(4) | Number | 0～4 | 4 | |
| mutipleVal | 绑定值类型，true时返回‘,’号间隔的多个行政区域编码，false时只返回最终的行政区域编码 | String | true/false | false | |

#### PC端属性

| 参数 | 说明 | 类型 | 可选值 | 默认值 | 版本 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| disabledLength | 禁用可操作个数 | Number | 0～4  | 0 | |

#### 移动端属性

| 参数 | 说明 | 类型 | 可选值 | 默认值 | 版本 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| showRegExp | 政区域的展示方式，以什么字符串间隔，默认：xxx/xxx/xxx | String | -  | / | |

### Event

| 事件命 | 说明 | 参数 |
| :--- | :---: | :---: |
| chooseRegionData | 返回当前的行政码、行政名 | (regionData:{pids: String, pidsName: String})|
