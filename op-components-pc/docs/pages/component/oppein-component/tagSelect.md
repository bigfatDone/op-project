---
title: 查询标签组件
autoSort: 90
autoGroup-1: 基础组件
---

### tagSelect 查询标签组件

#### 组件引入方式

> 全组件引入

#### 基础用法

:::demo

```vue
<template>
  <div>
    <op-tag-select v-model="tagSelectData"></op-tag-select>
  </div>
</template>
<script>
export default {
  data() {
    return {
      tagSelectData: {
        applicableBusinessType: 'catalog',
        appCode: 'DZSC',
        selectList: [
          {
            tagId: '888',
            tagCode: 'CoatingMaterial',
            tagName: '表材',
            tagValues: [
              {
                valueId: '9999',
                valueCode: 'NWX-B103',
                valueName: 'NWX-B103',
              },
            ],
          },
        ],
      },
    };
  },
};
</script>
```

:::

### 参数属性

| 参数 | 说明 | 类型 | 可选值 | 默认值
| :---: | :---: | :---: | :---: | :---: | :---: |
| value / v-model | 绑定值,数据结构具体看下表，必填 | object | - | - |

### value绑定值

| 参数 | 说明 | 类型 | 可选值 | 默认值
| :---: | :---: | :---: | :---: | :---: | :---: |
| applicableBusinessType | 系统平台，必填 | string | - | - |
| appCode | 应用码，选填 | string | - | - |
| valueLimit | 标签值的显示数量，选填 | number | - | 20 |
| selectList | 已有标签,类型具体看下表，必填 | array | - | - |

### selectList绑定值

| 参数 | 说明 | 类型 | 可选值 | 默认值
| :---: | :---: | :---: | :---: | :---: | :---: |
| tagId | 标签id，必填 | string/number | - | - |
| tagCode | 标签代码，必填 | string | - | - |
| tagName | 标签名，必填 | string | - | - |
| tagValues | 标签值集合,类型具体看下表，选填 | array | - | - |

### tagValues绑定值

| 参数 | 说明 | 类型 | 可选值 | 默认值
| :---: | :---: | :---: | :---: | :---: | :---: |
| valueId | 标签值id，必填 | string/number | - | - |
| valueCode | 标签值代码，必填 | string | - | - |
| valueName | 标签值名，必填 | string | - | - |
