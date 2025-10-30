import type { AdvanceParams } from '@oppein/vue-component-plus'
import { reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchIntentionCustomerManageRecords } from '../api'

export function useIntentionCustomerManageTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}_IntentionCustomerManageTable`
  const header = ref([
    {
      type: 'selection',
      label: '',
      fixed: 'left',
      width: 50,
    },
    {
      type: 'index',
      label: '序号',
      fixed: 'left',
      width: 80,
    },
    {
      prop: 'channelName',
      label: '招商渠道',
      width: 150,
    },
    {
      prop: 'intendedBrandCategoryNames',
      label: '欲投资品牌-品类',
      width: 150,
    },
    {
      prop: 'intendedProvince',
      label: '欲投资省份',
      width: 150,
    },
    {
      prop: 'intendedCity',
      label: '欲投资地级市',
      width: 150,
    },
    {
      prop: 'intendedCounty',
      label: '欲投资县级',
      width: 150,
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
      prop: 'currentProgressName',
      label: '当前进度',
      width: 150,
    },
    {
      prop: 'currentBrand',
      label: '当前经营品牌',
      width: 150,
    },
    {
      prop: 'currentCategory',
      label: '当前经营品类',
      width: 150,
    },
    {
      prop: 'staffName',
      label: '招商专员姓名',
      width: 150,
    },
    {
      prop: 'staffStatusName',
      label: '招商专员职位状态',
      width: 150,
    },
    {
      prop: 'hasCustomerIntend',
      label: '客户意向',
      width: 150,
    },
    {
      prop: 'hasEarnestMoney',
      label: '是否已交意向金',
      width: 150,
    },
    {
      prop: 'hasMeeting',
      label: '有无见面',
      width: 150,
    },
    {
      prop: 'currentFollowStatusName',
      label: '跟进状态',
      width: 150,
    },
    {
      prop: 'belongMarketClassifyName',
      label: '所属事业部',
      width: 150,
    },
    {
      prop: 'regionName',
      label: '招商区域名称',
      width: 150,
    },
    {
      prop: 'typeName',
      label: '招商类型',
      width: 150,
    },
    {
      prop: 'sourceChannelName',
      label: '来源渠道',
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
    const res = await fetchIntentionCustomerManageRecords(params).finally(() => {
      loading.value = false
    })
    if (res.status) {
      data.value = res.data.records.map((item: any) => {
        item.hasCustomerIntend = item.hasCustomerIntend ? '有' : '无'
        item.hasEarnestMoney = item.hasEarnestMoney ? '有' : '无'
        item.hasMeeting = item.hasMeeting ? '有' : '无'
        return item
      })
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
