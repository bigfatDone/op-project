<script setup lang="ts">
import { ElOption, ElSelect } from 'element-plus'
import { computed, onMounted, ref, watch, withDefaults } from 'vue'
import { useScreenInfo } from '@oppein-component-plus/hooks'
import { getRegionCountryListByPid, getRegionListByPid, getUCRegionById } from './api'

defineOptions({
  name: 'OpRegionSelect',
})

const props = withDefaults(defineProps<{
  disabled?: boolean
  disableLevel?: REGION_ENUM
  level?: REGION_ENUM
  showCountry?: boolean
  readonly?: boolean
  split?: string
}>(), {
  disabled: false,
  disableLevel: 0,
  level: 4,
  split: '',
})

const emit = defineEmits(['onPick', 'onPickFinish'])

enum REGION_ENUM {
  COUNTRY = 0,
  PROVINCE = 1,
  CITY = 2,
  DISTRICT = 3,
  COUNTY = 4,
}

const regionList = ref<Record<REGION_ENUM | number, any[]>>({
  [REGION_ENUM.COUNTRY]: [],
  [REGION_ENUM.PROVINCE]: [],
  [REGION_ENUM.CITY]: [],
  [REGION_ENUM.DISTRICT]: [],
  [REGION_ENUM.COUNTY]: [],
})
const regionSelected = ref<Record<REGION_ENUM | number, string>>({
  [REGION_ENUM.COUNTRY]: '',
  [REGION_ENUM.PROVINCE]: '',
  [REGION_ENUM.CITY]: '',
  [REGION_ENUM.DISTRICT]: '',
  [REGION_ENUM.COUNTY]: '',
})

const singleVal = defineModel<string>()
const regionNames = defineModel<string[]>('regionNames')
const showNameText = computed(() => {
  if (!props.showCountry) {
    return regionNames.value?.slice(1).join(props.split || '')
  }
  else {
    return regionNames.value?.join(props.split || '')
  }
})
const multipleVal = defineModel<string[]>('multipleVal')

const countryVal = defineModel<string>('countryVal')
const provinceVal = defineModel<string>('provinceVal')
const cityVal = defineModel<string>('cityVal')
const districtVal = defineModel<string>('districtVal')
const countyVal = defineModel<string>('countyVal')

const countryName = defineModel<string>('countryName')
const provinceName = defineModel<string>('provinceName')
const cityName = defineModel<string>('cityName')
const districtName = defineModel<string>('districtName')
const countyName = defineModel<string>('countyName')

function selectDisable(type: REGION_ENUM) {
  if (props.disabled) {
    return true
  }

  const previousType: REGION_ENUM = type - 1
  return props.disableLevel >= type || !regionSelected.value[previousType]
}

function handleSelectChange(val: string, type: REGION_ENUM) {
  // 选择后清空下级
  for (let i: REGION_ENUM = type + 1; i <= REGION_ENUM.COUNTY; i++) {
    regionSelected.value[i] = ''
    regionList.value[i] = []
  }

  singleVal.value = regionSelected.value[type]
  multipleVal.value = Object.values(regionSelected.value).filter(item => !!item)

  countryVal.value = regionSelected.value[REGION_ENUM.COUNTRY]
  provinceVal.value = regionSelected.value[REGION_ENUM.PROVINCE]
  cityVal.value = regionSelected.value[REGION_ENUM.CITY]
  districtVal.value = regionSelected.value[REGION_ENUM.DISTRICT]
  countyVal.value = regionSelected.value[REGION_ENUM.COUNTY]

  // 拿到当前选择项
  const regionItem = regionList.value[type].find(item => item.id === val)

  regionNames.value = regionItem.pidsName.split('.')
  if (regionNames.value) {
    countryName.value = regionNames.value[0] || ''
    provinceName.value = regionNames.value[1] || ''
    cityName.value = regionNames.value[2] || ''
    districtName.value = regionNames.value[3] || ''
    countyName.value = regionNames.value[4] || ''
  }
  emit('onPick', regionItem)

  // 当前选择项为最后一级时触发
  if (type === props.level) {
    emit('onPickFinish', regionItem)
  }
}

const isInit = ref(false)
function setDefaultVal() {
  if (isInit.value) {
    return
  }
  if (multipleVal.value && multipleVal.value.length) {
    singleVal.value = multipleVal.value[multipleVal.value.length - 1]
  }
  if (countryVal.value || provinceVal.value || cityVal.value || districtVal.value || countyVal.value) {
    singleVal.value = countyVal.value || districtVal.value || cityVal.value || provinceVal.value || countryVal.value
  }

  // 值处理
  if (singleVal.value) {
    isInit.value = true
    getUCRegionById({ regionId: singleVal.value }).then((res) => {
      if (!res.data)
        return
      const pids = res.data.pids.split(',')
      const pidsName = res.data.pidsName.split('.')
      regionSelected.value[REGION_ENUM.COUNTRY] = pids[0]
      regionSelected.value[REGION_ENUM.PROVINCE] = pids[1]
      regionSelected.value[REGION_ENUM.CITY] = pids[2]
      regionSelected.value[REGION_ENUM.DISTRICT] = pids[3]
      regionSelected.value[REGION_ENUM.COUNTY] = pids[4]

      countryVal.value = regionSelected.value[REGION_ENUM.COUNTRY]
      provinceVal.value = regionSelected.value[REGION_ENUM.PROVINCE]
      cityVal.value = regionSelected.value[REGION_ENUM.CITY]
      districtVal.value = regionSelected.value[REGION_ENUM.DISTRICT]
      countyVal.value = regionSelected.value[REGION_ENUM.COUNTY]

      multipleVal.value = Object.values(regionSelected.value).filter(item => !!item)

      regionNames.value = pidsName
      if (pidsName) {
        countryName.value = pidsName[0] || ''
        provinceName.value = pidsName[1] || ''
        cityName.value = pidsName[2] || ''
        districtName.value = pidsName[3] || ''
        countyName.value = pidsName[4] || ''
      }

      pids.forEach((id: string, index: number) => {
        regionList.value[index] = [
          {
            id,
            name: pidsName[index],
            pids: pids.slice(0, index + 1).join(','),
            pidsName: pidsName.slice(0, index + 1).join('.'),
          },
        ]
      })
    })
  }
}

function showSelect(event: Event, type: REGION_ENUM) {
  // 当前select已加载 则无需调用接口(type为0 则为国家，国家数据list大于1 则无需再加载，其余需判断现有list的pid是否等于上层code)
  // 大于1时才代表options已加载
  if (regionList.value[type].length > 1) {
    if (type === REGION_ENUM.COUNTRY) {
      return false
    }
    else if (regionList.value[type][0].pid === regionSelected.value[type - 1]) {
      return false
    }
  }

  if (type === REGION_ENUM.COUNTRY) {
    getRegionCountryListByPid().then((res) => {
      regionList.value[REGION_ENUM.COUNTRY] = res.data
    })
  }
  else {
    getRegionListByPid({ regionPid: regionSelected.value[type - 1] }).then((res) => {
      regionList.value[type] = res.data
    })
  }
}

function selectorShow(type: REGION_ENUM) {
  return regionSelected.value[REGION_ENUM.COUNTRY] === '1' && props.level > type - 1
}

// grid布局自动响应
const { isXsScreen } = useScreenInfo()
const gridColumn = computed(() => {
  let columns = props.level
  if (props.showCountry) {
    columns += 1
  }
  if (!isXsScreen.value) {
    return `width:100%;display:grid; grid-template-columns: repeat(${columns}, minmax(0, 1fr));`
  }
  else {
    return 'width:100%;'
  }
})

watch([singleVal, multipleVal, countryVal, provinceVal, cityVal, districtVal, countyVal], () => {
  setDefaultVal()
})

onMounted(() => {
  if (!singleVal.value && (multipleVal.value === undefined || multipleVal.value.length === 0)) {
    regionSelected.value[REGION_ENUM.COUNTRY] = '1'
  }
  setDefaultVal()
})
</script>

<template>
  <div v-if="readonly">
    {{ showNameText }}
  </div>
  <div v-else :style="gridColumn">
    <ElSelect
      v-if="props.showCountry"
      v-model="regionSelected[REGION_ENUM.COUNTRY]"
      style="width: 100%"
      filterable
      :disabled="selectDisable(REGION_ENUM.COUNTRY)"
      placeholder="选择国家"
      @change="handleSelectChange($event, REGION_ENUM.COUNTRY)"
      @visible-change="showSelect($event, REGION_ENUM.COUNTRY)"
    >
      <ElOption v-for="item in regionList[REGION_ENUM.COUNTRY]" :key="item.id" :value="item.id" :label="item.name" />
    </ElSelect>
    <ElSelect
      v-model="regionSelected[REGION_ENUM.PROVINCE]"
      style="width: 100%"
      filterable
      :disabled="selectDisable(REGION_ENUM.PROVINCE)"
      :placeholder="regionSelected[REGION_ENUM.COUNTRY] === '1' ? '选择省份' : '选择地区'"
      @change="handleSelectChange($event, REGION_ENUM.PROVINCE)"
      @visible-change="showSelect($event, REGION_ENUM.PROVINCE)"
    >
      <ElOption v-for="item in regionList[REGION_ENUM.PROVINCE]" :key="item.id" :value="item.id" :label="item.name" />
    </ElSelect>
    <ElSelect
      v-if="selectorShow(REGION_ENUM.CITY)"
      v-model="regionSelected[REGION_ENUM.CITY]"
      style="width: 100%"
      filterable
      :disabled="selectDisable(REGION_ENUM.CITY)"
      placeholder="选择城市"
      @change="handleSelectChange($event, REGION_ENUM.CITY)"
      @visible-change="showSelect($event, REGION_ENUM.CITY)"
    >
      <ElOption v-for="item in regionList[REGION_ENUM.CITY]" :key="item.id" :value="item.id" :label="item.name" />
    </ElSelect>
    <ElSelect
      v-if="selectorShow(REGION_ENUM.DISTRICT)"
      v-model="regionSelected[REGION_ENUM.DISTRICT]"
      style="width: 100%"
      filterable
      :disabled="selectDisable(REGION_ENUM.DISTRICT)"
      placeholder="选择地区"
      @change="handleSelectChange($event, REGION_ENUM.DISTRICT)"
      @visible-change="showSelect($event, REGION_ENUM.DISTRICT)"
    >
      <ElOption v-for="item in regionList[REGION_ENUM.DISTRICT]" :key="item.id" :value="item.id" :label="item.name" />
    </ElSelect>
    <ElSelect
      v-if="selectorShow(REGION_ENUM.COUNTY)"
      v-model="regionSelected[REGION_ENUM.COUNTY]"
      style="width: 100%"
      filterable
      :disabled="selectDisable(REGION_ENUM.COUNTY)"
      placeholder="选择县/街道"
      @change="handleSelectChange($event, REGION_ENUM.COUNTY)"
      @visible-change="showSelect($event, REGION_ENUM.COUNTY)"
    >
      <ElOption v-for="item in regionList[REGION_ENUM.COUNTY]" :key="item.id" :value="item.id" :label="item.name" />
    </ElSelect>
  </div>
</template>
