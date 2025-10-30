---
title: 区间选择器
autoSort: 90
autoGroup-1: 基础组件
---
### opIntervalsSelect 区间选择器

op-intervals-select 区间选择器统一封装区间数据，如:(1, 2) --> 1 < x < 2, [1,2) --> 1 ≤ x < 2

::: tip
移动端组件目前只展示数据，没有修改交互
:::

#### 基本使用

::: demo

```vue
<template>
  <div>
    <el-form>
      <el-form-item label="区间值：" label-width="120px">
        <div>{{rangeStr}}</div>
      </el-form-item>
      <el-form-item label="面积范围：" label-width="120px">
        <op-intervals-select v-model="rangeStr" @change="change"/>
      </el-form-item>
    </el-form>
  </div>
  
  
</template>
<script>
export default {
  data() {
    return {
      rangeStr: ''
    }
  },
  methods: {
    change(val) {
      console.log(val)
    }
  }
}
</script>
<style lang="scss" scoped></style>
```

:::

#### 相关配置

##### 自定义下拉框选项 optionFilter

该参数可传入一个方法，入参是默认下拉框options，方法必须返回options数组，数组项只能修改默认options的label。默认选项如下：

```javascript
export const GE = 'ge'
export const LE = 'le'
export const LT = 'lt'
export const GT = 'gt'
export const GTLT = 'gtlt'
export const GTLE = 'gtle'
export const GELT = 'gelt'
export const GELE = 'gele'

export const OPTIONS = [
  { label: '< x', value: GT },
  { label: '≤ x', value: GE },
  { label: 'x <', value: LT },
  { label: 'x ≤', value: LE },
  { label: '< x <', value: GTLT },
  { label: '< x ≤', value: GTLE },
  { label: '≤ x <', value: GELT },
  { label: '≤ x <', value: GELE }
]
```

::: demo

```vue
<template>
  <div>
    <el-form>
      <el-form-item label="区间值：" label-width="120px">
        <div>{{rangeStr}}</div>
      </el-form-item>
      <el-form-item label="面积范围：" label-width="120px">
        <op-intervals-select v-model="rangeStr"  :option-filter="labelFilter" />
      </el-form-item>
    </el-form>
  </div>
  
  
</template>
<script>
export default {
  data() {
    return {
      rangeStr: '',
    }
  },
    methods: {
    labelFilter(list) {
      // 将label的字符串从x替换成S
      return list.map(item => {
        item.label = item.label.replace(/x/,'S')
        return item
      })
    }
  }
}
</script>
<style lang="scss" scoped></style>
```

:::

##### 自定义无穷字符串 infiniteStr， 默认为空字符串

::: demo

```vue
<template>
  <div>
    <el-form>
      <el-form-item label="区间值1（infinite）：" label-width="180px">
        <div>{{rangeStr}}</div>
      </el-form-item>
      <el-form-item label="面积范围：" label-width="180px">
        <op-intervals-select v-model="rangeStr" infiniteStr="infinite"/>
      </el-form-item>
       <el-form-item label="区间值2（∞）：" label-width="180px">
        <div>{{rangeStr2}}</div>
      </el-form-item>
      <el-form-item label="面积范围：" label-width="180px">
        <op-intervals-select v-model="rangeStr2" infiniteStr="∞"/>
      </el-form-item>
    </el-form>
  </div>
  
  
</template>
<script>
export default {
  data() {
    return {
      rangeStr: '',
      rangeStr2: ''
    }
  }
}
</script>
<style lang="scss" scoped></style>
```

:::

##### disabled 禁用控件

::: demo

```vue
<template>
  <div>
    <el-form>
      <el-form-item label="区间值：" label-width="120px">
        <div>{{rangeStr}}</div>
      </el-form-item>
      <el-form-item label="面积范围：" label-width="120px">
        <op-intervals-select v-model="rangeStr" disabled/>
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
export default {
  data() {
    return {
      rangeStr: '(1,2]'
    }
  }
}
</script>
<style lang="scss" scoped></style>
```

:::

### Attribute

| 参数 |                  说明                  |                 类型                 | 可选值 |                           默认值                            | 版本 |
| :--- |:------------------------------------:|:----------------------------------:| :---: |:--------------------------------------------------------:| :---: |
| value（v-model） |               区间绑定值               |               String                | - |                            ''                            | |
| infiniteStr |               无穷字符串              |               String               | - |                          ''                           | |
| max |               最大值限制              |               Number               | - |                          0                          | |
| min |               最小值限制              |               Number               | - |                          0                           | |
| disabled |               控件禁用              |               Boolean               | 
| precision |              数字精度              |               Number               | - |                          2                          | |
| optionFilter |               自定义下拉框选项              |               Function               | - |                        null                         | | 
| onChange |          值变更钩子            |               Function               |  |                           function(val) {}                           | | 
| onValError |          值异常钩子            |               Function               |  |                           function(val, errVal) {}                           | | 

### Events

| name | 说明 | 回调参数 |
| :--- | :---: | :------: |
| change | 返回当前区间值 | val: 区间字符串 |