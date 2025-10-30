<script setup lang="ts">
import { ref } from 'vue'
import { useDictData } from '@oppein-component-plus/hooks'

const { getDictData, returnDictData } = useDictData(['ROOT_SEX', 'ROOT_ASSP_new_shop_type'])
const data = ref()
getDictData().then((res) => {
  data.value = res.ROOT_SEX.value
})
const { ROOT_ASSP_new_shop_type } = returnDictData()
</script>

<template>
  <pre>
    {{ data }}
  </pre>
</template>
