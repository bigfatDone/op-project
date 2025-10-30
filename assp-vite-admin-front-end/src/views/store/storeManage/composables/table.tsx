import type { AdvanceParams } from '@oppein/vue-component-plus'
import { reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchStoreManageRecords } from '../api'

export function useStoreManageTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}curdDemoTable`
  const header = ref([
    {
      label: '店面编码',
      prop: 'shopNo',
      width: 140,
    },
    {
      label: '店面名称',
      prop: 'shopName',
      width: 180,
    },
    {
      label: '店面自编号',
      prop: 'shopCode',
      width: 200,
    },
    {
      label: '店面类型',
      prop: 'shopTypeName',
      width: 120,
    },
    {
      label: '商场名称',
      prop: 'orgName',
      width: 180,
    },
    {
      label: '招商渠道',
      prop: 'channelNameList',
      width: 220,
    },
    {
      label: '店面状态',
      prop: 'closedName',
      width: 120,
    },
    {
      label: '所属经销部',
      prop: 'belongClassifySalesName',
      width: 200,
    },
    {
      label: '所属线别',
      prop: 'belongClassifyName',
      width: 140,
    },
    {
      label: '市场级别',
      prop: 'marketRank',
      width: 100,
    },
    {
      label: '所属营销线',
      prop: 'marketClassifyName',
      width: 200,
    },
    {
      label: '省、地、县级行政区',
      prop: 'shopRegionName',
      width: 280,
    },
    {
      label: '地址详情信息',
      prop: 'shopAddress',
      align: 'left',
      width: 280,
    },
    {
      label: '商场组织编码',
      prop: 'orgNo',
      width: 120,
    },
    {
      label: '更新人',
      prop: 'updateByName',
      width: 120,
    },
    {
      label: '更新时间',
      prop: 'updateDate',
      width: 180,
      type: 'date',
    },
    {
      label: '创建人',
      prop: 'createByName',
      width: 120,
    },
    {
      label: '创建时间',
      prop: 'createDate',
      width: 180,
      type: 'date',
    },
  ])

  const data = ref<any[]>([])

  // 搜索
  const advanceParams = ref<AdvanceParams>()
  const pagination = reactive({
    pageNo: 1,
    pageSize: 20,
  })
  const total = ref(0)
  const loading = ref(false)

  // 搜索
  function handleParams() {
    return {
      ...unref(advanceParams),
      ...unref(pagination),
    }
  }
  async function getRecords() {
    loading.value = true
    const params = handleParams()
    const res = await fetchStoreManageRecords(params).finally(() => {
      loading.value = false
    })
    if (res.status) {
      data.value = res.data.records
      total.value = res.data.total
    }
  }
  async function search(params: AdvanceParams) {
    advanceParams.value = params
    await getRecords()
  }

  async function paginationSearch(currentPage: number, pageSize: number) {
    pagination.pageNo = currentPage
    pagination.pageSize = pageSize
    await getRecords()
  }

  onMounted(() => {
    getRecords()
  })

  return {
    header,
    data,
    tableId,

    pagination,
    total,
    loading,
    search,
    paginationSearch,
    handleParams,
  }
}
