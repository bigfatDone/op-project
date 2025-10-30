---
title: useDictionary
autoSort: 90
autoGroup-2: hooks
---

### useDictionary

用于获取uc字典，hook返回获取uc字典方法，和根据参数动态生成字典对象

::: tip
在项目中通过以下方式引入

```javascript
import { HookFunction } from "@oppein/oppein-component" 
const { useDictData } = HookFunction
```

:::

#### 基本用法
通过传入uc字典code数组，use方法返回对应以code命名的变量和统一的获取字典方法

```javascript
const { getDictData, ROOT_SEX, ROOT_category } = useDictData(['ROOT_SEX', 'ROOT_category'])
```

::: demo

```vue
<template>
  <div>
    <code>{{ROOT_SEX}}</code>
  </div>
</template>
<script>
import HookFunction from "../../../../packages/oppein-component/lib/es/hook-function/index.js"
import { defineComponent, ref, computed, onMounted } from "vue-demi"
const { useDictData } = HookFunction
export default defineComponent({
  setup() {
    const { getDictData, ROOT_SEX } = useDictData(['ROOT_SEX'])

    onMounted(() => {
      getDictData()
    })
    
    return {
      ROOT_SEX
    }
  }
})
</script>
```

:::


#### 获取树形字典数据

如果需要获取字典的树形结构数据，可以调用getTreeDictData(code)方法拓展字典数据;

```javascript
export default defineComponent({
  setup() {
    const { 
      ROOT_ASSP_CS_goods_category,
      ROOT_SEX,
      ROOT_category,
      
      getTreeDictData,
      getDictData 
    } = useDictData(['ROOT_ASSP_CS_goods_category', 'ROOT_SEX', 'ROOT_category'])

    getDictData()
    getTreeDictData('ROOT_ASSP_CS_goods_category')
    getTreeDictData('ROOT_SEX')
    return {
      ROOT_ASSP_CS_goods_category,
      ROOT_SEX,
      ROOT_category
    }
  }
})
```