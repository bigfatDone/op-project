<script setup lang="ts">
import { getRegionConfigureVo, getRegionConfigureVoList } from '/@/views/store/storeManage/api.ts'

const modelValue = defineModel<any>()

defineProps({
  disabled: {
    type: Boolean,
    default: false,
  },
})

const labels = ref(['请选择国家', '请选择省级行政区域', '请选择地级行政区域', '请选择县级行政区域', '请选择街道'])
const isLoading = ref(false)
const options = ref<any[]>([])
const regions = ref<any[]>(Array.from({ length: 5 }).fill(null))

async function fetchListData(regionPid: any) {
  if (!regionPid) return
  const option = { regionDataType: 'lazy', regionPid }
  const { status, data } = await getRegionConfigureVoList(option)
  if (status) {
    return data
  }
  return null
}
async function fetchData(regionCode: string): Promise<any> {
  isLoading.value = true
  if (!regionCode) return
  const { status, data } = await getRegionConfigureVo({
    regionDataType: 'lazy',
    regionId: regionCode,
  }).finally(() => (isLoading.value = false))
  if (status) {
    regions.value = data.regionPids.split(',')
    const promises = ['0', ...regions.value].map((pid) => fetchListData(pid))
    options.value = await Promise.all(promises)
  }
}
async function onchange(index: number, value: any) {
  regions.value = regions.value.fill(null, index + 1)
  options.value = options.value.fill([], index + 2)
  if (value) {
    const _item = await fetchListData(value)
    options.value = options.value.map((_, i) => {
      if (i === index + 1) {
        return _item
      }
      return _
    })
  }
  await nextTick(() => {
    modelValue.value = regions.value.filter((_) => !!_).reverse()[0]
  })
}

onMounted(() => {
  fetchData(modelValue.value)
})
</script>

<template>
  <div class="flex">
    <template v-for="(list, index) in options">
      <el-select
        v-if="list.length > 0"
        :key="index"
        v-model="regions[index]"
        clearable
        :disabled="disabled"
        :placeholder="labels[index]"
        size="small"
        @change="(_value) => onchange(index, _value)"
        @clear="onchange(index, null)"
      >
        <el-option v-for="item in list" :key="item.regionCode" :label="item.regionName" :value="item.regionCode" />
      </el-select>
    </template>
  </div>
</template>
