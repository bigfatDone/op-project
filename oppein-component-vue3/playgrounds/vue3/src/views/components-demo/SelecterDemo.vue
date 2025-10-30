<script setup lang="ts">
import { OpRegionSelect } from '@oppein-component-plus/components'
import { ref } from 'vue'

const region = ref('')
const regionNames = ref([])

const regions = ref([])
const country = ref('')
const province = ref('')
function handleProvinceChange(val) {
  province.value = val
}
const city = ref('')
const district = ref('')
const county = ref('')

setTimeout(() => {
  region.value = '110100000000'
}, 2000)
</script>

<template>
  <div>
    <div>区域编码: {{ region }}</div>
    <div>区域编码: {{ regions }}</div>
    <div>区域名: {{ regionNames }}</div>
    <div>国家: {{ country }}</div>
    <div>省份: {{ province }}</div>
    <div>城市: {{ city }}</div>
    <div>区县: {{ district }}</div>
    <div>乡镇: {{ county }}</div>
    <OpRegionSelect
      v-model="region"
      v-model:region-names="regionNames"
      v-model:multiple-val="regions"
      v-model:city-val="city"
      v-model:country-val="country"
      v-model:district-val="district"
      v-model:county-val="county"
      :level="3"
      :province-val="province"
      @update:province-val="handleProvinceChange"
    />
  </div>
</template>
