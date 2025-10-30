<script setup lang="ts">
import { useClassify, useDictData, useMarketChannel, useMarketLine, useScreenInfo, useTableSelection } from '@oppein-component-plus/hooks'
import type { ListData } from '@oppein-component-plus/services'
import { request } from '@oppein-component-plus/services'
import { ElButton, ElCascader, ElCol, ElInput, ElOption, ElPagination, ElRow, ElSelect } from 'element-plus'
import { computed, reactive, ref, watch } from 'vue'
import { OpColumn, OpTable } from '../../op-table/index'
import type { MarketChecked, MarketData } from '../types'

const props = defineProps({
  classify: {
    type: Array<string>,
  },
  outList: {
    type: Array<MarketData>,
    default: () => [],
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
const modelValue = defineModel<MarketChecked[]>({
  default: [],
})
const opTableRef = ref<InstanceType<typeof OpTable>>()
const { selection, initSelection, handleSelectionChange, handleRowClick, updateRowSelection } = useTableSelection<MarketData>(opTableRef, 'orgNo')
watch(selection, (val) => {
  modelValue.value = val
})

function onRemove(row: MarketData) {
  updateRowSelection(row)
}

defineExpose({
  onRemove,
})
/** ************* 商场列表选择 */

/** ****************** 商场列表搜索 */
const classifySelected = ref('')
const searchParams = ref({
  orgNo: '',
  orgMarketRank: '',
  orgBelongMarketClassify: '',
  regexpLineId: '',
  channelCodeList: [],
})

// 分页
const pageInfo = reactive({
  pageNo: 1,
  pageSize: 20,
  total: 0,
})

const loading = ref(false)
const tableData = ref<MarketData[]>([])
async function getMarketData() {
  if (props.outList && props.outList.length) {
    tableData.value = props.outList
    pageInfo.total = props.outList.length
    initSelection(modelValue.value as MarketData[])
  }
  searchParams.value.orgBelongMarketClassify = classifySelected.value
  loading.value = true
  const { status, data } = await request <ListData<MarketData>, any> ('GET_ORG_PAGE_LIST_BY_CON_TO_POST', {
    ...pageInfo,
    leaved: 0,
    delFlag: 0,
    ...searchParams.value,
  }).finally(() => {
    loading.value = false
  })
  if (status) {
    tableData.value = data.records
    pageInfo.total = data.total
    pageInfo.pageNo = data.current
    pageInfo.pageSize = data.size
    initSelection(modelValue.value as MarketData[])
  }
}

const tableHeader = [
  { label: '商场编号', prop: 'orgNo', width: '120' },
  { label: '商场名称', prop: 'orgName' },
  {
    label: '商场行政区划',
    prop: 'orgRegionPidsName',
    width: '300',
  },
]
/** ****************** 商场列表搜索 */

// 获取市场级别
const { getDictData, dictData } = useDictData(['ROOT_MARKETLEVEL'])
const { ROOT_MARKETLEVEL } = dictData
getDictData()

// 事业线选择
const { classifyList } = useClassify(props.classify)

// 获取商场线别
const { getTreeData, marketLineTreeDataWithClassify } = useMarketLine(classifySelected)
getTreeData()

// 获取商场渠道
const { getChannel, channelData } = useMarketChannel()
getChannel()
</script>

<template>
  <ElRow :gutter="10">
    <ElCol :lg="6" :md="6" :xl="6" :sm="8" :xs="8" class="mb-2">
      <ElInput v-model="searchParams.orgNo" placeholder="请输入商场编码" clearable />
    </ElCol>
    <ElCol :lg="6" :md="6" :xl="6" :sm="8" :xs="8" class="mb-2">
      <ElSelect v-model="searchParams.orgMarketRank" placeholder="请选择市场级别" clearable>
        <ElOption v-for="item in ROOT_MARKETLEVEL" :key="item.value" :label="item.label" :value="item.value" />
      </ElSelect>
    </ElCol>
    <ElCol :lg="6" :md="6" :xl="6" :sm="8" :xs="8" class="mb-2">
      <ElSelect v-model="classifySelected" placeholder="请选择事业线" clearable>
        <ElOption v-for="item in classifyList" :key="item.value" :label="item.label" :value="item.value" />
      </ElSelect>
    </ElCol>
    <ElCol :lg="6" :md="6" :xl="6" :sm="8" :xs="8" class="mb-2">
      <ElCascader
        v-model="searchParams.regexpLineId"
        class="w-full"
        :options="marketLineTreeDataWithClassify"
        :props="{
          emitPath: false,
          value: 'id',
          label: 'name',
        }"
        clearable
        placeholder="请选择线别"
        :show-all-levels="false"
      />
    </ElCol>
    <ElCol :lg="6" :md="6" :xl="6" :sm="8" :xs="8" class="mb-2">
      <ElCascader
        v-model="searchParams.channelCodeList"
        :options="channelData"
        class="w-full"
        collapse-tags
        collapse-tags-tooltip
        :props="{
          value: 'value',
          label: 'dictLabel',
          emitPath: false,
          multiple: true,
        }"
        clearable
        placeholder="请选择渠道"
      />
    </ElCol>
    <!-- TODO: 还差一个批量查询 -->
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
