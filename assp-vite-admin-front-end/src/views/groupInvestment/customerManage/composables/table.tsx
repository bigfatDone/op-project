import type { AdvanceParams, OpColumnProps } from '@oppein/vue-component-plus'
import { reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchCustomerManageRecords } from '../api'

export function useCustomerManageTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}_CustomerManageTable`
  const header = ref<OpColumnProps<any>[]>([
    {
      type: 'index',
      label: '序号',
      fixed: 'left',
      width: 80,
      prop: 'index',
    },
    {
      prop: 'customerName',
      label: '客户姓名',
      fixed: 'left',
      width: 150,
    },
    {
      prop: 'customerMobile',
      label: '客户手机号码',
      fixed: 'left',
      width: 150,
    },
    {
      prop: 'belongMarketClassifyName',
      label: '所属事业部',
      width: 150,
    },
    {
      prop: 'name',
      label: '招商区域名称',
      width: 220,
    },
    {
      prop: 'channelDesc',
      label: '招商渠道',
      width: 150,
    },
    {
      prop: 'brandCategoryName',
      label: '品牌-品类',
      width: 150,
    },
    {
      prop: 'province',
      label: '所属省级',
      width: 150,
    },
    {
      prop: 'city',
      label: '所属地级市',
      width: 150,
    },
    {
      prop: 'county',
      label: '所属县级',
      width: 150,
    },
    {
      prop: 'belongLineName',
      label: '所属线别',
      width: 150,
    },
    {
      prop: 'marketLevelName',
      label: '市场级别',
      width: 150,
    },
    {
      prop: 'franchiseTypeDesc',
      label: '加盟类型',
      width: 150,
    },
    {
      prop: 'createStatusName',
      label: '商场创建状态',
      width: 150,
    },
    {
      prop: 'joinDateTime',
      label: '加盟时间',
      width: 180,
    },
    {
      prop: 'id',
      label: '客户编码',
      width: 150,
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
    const res = await fetchCustomerManageRecords(params).finally(() => {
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

  return {
    header,
    data,
    tableId,

    pagination,
    total,
    loading,
    search,
    paginationSearch,
  }
}
