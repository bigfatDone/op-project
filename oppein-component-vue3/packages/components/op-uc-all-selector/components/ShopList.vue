<script setup lang="ts">
import { useClassify, useScreenInfo, useTableSelection } from '@oppein-component-plus/hooks'
import type { ListData } from '@oppein-component-plus/services'
import { request } from '@oppein-component-plus/services'
import { ElButton, ElCol, ElInput, ElPagination, ElRow } from 'element-plus'
import { computed, reactive, ref, watch } from 'vue'
import { OpColumn, OpTable } from '../../op-table/index'
import type { ShopChecked, ShopData } from '../types'

const props = defineProps({
  classify: {
    type: Array<string>,
  },
  shopIsPhysicalShop: {
    type: Number,
    default: 1,
  },
  height: {
    type: Number,
  },
})

const { isLgScreen } = useScreenInfo()
const layout = computed(() => {
  return isLgScreen ? 'sizes, prev,pager, next, jumper, total' : 'sizes, prev, next, total'
})
/** ************* 商场列表选择 */
const classifySelected = ref<string>('')
const modelValue = defineModel<ShopChecked[]>({
  default: [],
})
const opTableRef = ref<InstanceType<typeof OpTable>>()
const { selection, initSelection, handleSelectionChange, handleRowClick, updateRowSelection } = useTableSelection<ShopData>(opTableRef, 'shopId')
watch(selection, (val) => {
  modelValue.value = val
})

function onRemove(row: ShopData) {
  updateRowSelection(row)
}

defineExpose({
  onRemove,
})
/** ************* 商场列表选择 */

/** ****************** 商场列表搜索 */
const searchParams = ref({
  shopNo: '',
  shopName: '',
  orgNo: '',
  orgBelongMarketClassifyList: [] as string[],
  shopIsPhysicalShop: props.shopIsPhysicalShop, // 是否实体门店（默认：0未定义，1实体，2虚拟）
})

// 分页
const pageInfo = reactive({
  pageNo: 1,
  pageSize: 20,
  total: 0,
})

const loading = ref(false)
const tableData = ref<ShopData[]>([])
async function getMarketData() {
  if (classifySelected.value) {
    searchParams.value.orgBelongMarketClassifyList = [classifySelected.value]
  }
  else {
    searchParams.value.orgBelongMarketClassifyList = props.classify || []
  }

  loading.value = true
  const { status, data } = await request <ListData<ShopData>, any> ('GET_SHOP_PAGE_LIST_BY_CON_TO_POST', {
    ...pageInfo,
    ...searchParams.value,
  }).finally(() => {
    loading.value = false
  })
  if (status) {
    tableData.value = data.records
    pageInfo.total = data.total
    pageInfo.pageNo = data.current
    pageInfo.pageSize = data.size
    initSelection(modelValue.value as ShopData[])
  }
}

const tableHeader = [
  { label: '门店编码', prop: 'shopNo', width: '120' },
  { label: '门店名称', prop: 'shopName' },
  { label: '门店简称', prop: 'shopSimpleName' },
  { label: '商场编号', prop: 'orgNo', width: '120' },
  { label: '商场名称', prop: 'orgName' },
  {
    label: '详细地址',
    prop: 'shopAddress',
    width: '300',
  },
]
/** ****************** 商场列表搜索 */

// 事业线选择
const { classifyList } = useClassify(props.classify)
</script>

<template>
  <ElRow :gutter="10">
    <ElCol :lg="6" :md="6" :xl="6" :sm="8" :xs="8" class="mb-2">
      <ElInput v-model="searchParams.orgNo" placeholder="请输入商场编码" clearable />
    </ElCol>
    <ElCol :lg="6" :md="6" :xl="6" :sm="8" :xs="8" class="mb-2">
      <ElInput v-model="searchParams.shopNo" placeholder="请输入门店编码" clearable />
    </ElCol>
    <ElCol :lg="6" :md="6" :xl="6" :sm="8" :xs="8" class="mb-2">
      <ElInput v-model="searchParams.shopName" placeholder="请输入商场名称" clearable />
    </ElCol>
    <ElCol v-if="!props.classify || props.classify.length === 0" :lg="6" :md="6" :xl="6" :sm="8" :xs="8" class="mb-2">
      <ElSelect v-model="classifySelected" placeholder="请选择事业线" clearable>
        <ElOption v-for="item in classifyList" :key="item.value" :label="item.label" :value="item.value" />
      </ElSelect>
    </ElCol>
    <ElCol :span="6" class="mb-2">
      <ElButton type="primary" @click="getMarketData">
        搜索
      </ElButton>
    </ElCol>
  </ElRow>
  <ElRow>
    <OpTable ref="opTableRef" class="w-full" :data="tableData" :max-height="height" :loading="loading" @selection-change="handleSelectionChange" @row-click="handleRowClick">
      <OpColumn type="selection" reserve-selection width="40" />
      <OpColumn v-for="item in tableHeader" :key="item.prop" align="center" :label="item.label" :prop="item.prop" :width="item.width" />
    </OpTable>
  </ElRow>
  <ElRow :gutter="10" class="my-2">
    <ElCol :span="24">
      <ElPagination
        v-model:currentPage="pageInfo.pageNo"
        v-model:page-size="pageInfo.pageSize"
        :total="pageInfo.total"
        :layout="layout"
        background
        @current-change="getMarketData"
      />
    </ElCol>
  </ElRow>
</template>
