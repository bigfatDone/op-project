import type { AdvanceParams, OpColumnProps } from '@oppein/vue-component-plus'
import { reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchAreaAssignManageRecords } from '../api'

export function useAreaAssignManageTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}_AreaAssignManageTable`
  const header = ref<OpColumnProps<any>[]>([
    {
      type: 'index',
      label: '序号',
      width: 80,
      fixed: 'left',
      prop: 'index',
    },
    {
      prop: 'belongMarketClassifyName',
      label: '所属事业部',
      width: 150,
      fixed: 'left',
    },
    {
      prop: 'name',
      label: '招商区域名称',
      width: 200,
      fixed: 'left',
    },
    {
      prop: 'channelName',
      label: '招商渠道',
      width: 150,
    },
    {
      prop: 'typeName',
      label: '招商类型',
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
      prop: 'marketLevelName',
      label: '市场级别',
      width: 150,
    },
    {
      prop: 'belongLineName',
      label: '所属线别',
      width: 150,
    },
    {
      prop: 'belongClassifySalesName',
      label: '所属经销部',
      width: 150,
    },
    {
      prop: 'telephone',
      label: '招商座机',
      width: 150,
    },
    {
      prop: 'netStaffName',
      label: '网络招商专员姓名',
      width: 150,
    },
    {
      prop: 'netStaffNo',
      label: '网络招商专员工号',
      width: 150,
    },
    {
      prop: 'offlineStaffName',
      label: '线下招商专员姓名',
      width: 150,
    },
    {
      prop: 'offlineStaffNo',
      label: '线下招商专员工号',
      width: 150,
    },
    {
      prop: 'statusName',
      label: '当前招商情况',
      width: 150,
    },
    {
      prop: 'startDt',
      label: '招商开始日期',
      type: 'date',
      width: 150,
    },
    {
      prop: 'endDt',
      type: 'date',
      label: '招商结束日期',
      width: 150,
    },
    {
      prop: 'year',
      label: '招商年份',
      width: 150,
    },
    {
      prop: 'creator',
      label: '创建人',
      width: 150,
    },
    {
      prop: 'createDt',
      label: '创建时间',
      type: 'date',
      width: 180,
    },
    {
      prop: 'lastUpdator',
      label: '更新人',
      width: 150,
    },
    {
      prop: 'lastUpdateDt',
      label: '更新时间',
      type: 'date',
      width: 180,
    },
    {
      prop: 'id',
      label: '区域编号',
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
    const res = await fetchAreaAssignManageRecords(params).finally(() => {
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
