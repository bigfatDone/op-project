import type { AdvanceParams } from '@oppein/vue-component-plus'
import { reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchGroupInvestmentRegisterCustomerRecords } from '../api'

export function useGroupInvestmentRegisterCustomerTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}_GroupInvestmentRegisterCustomerTable`
  const header = ref([
    {
      prop: 'customerName',
      label: '客户姓名',
      width: 140,
    },
    {
      prop: 'customerMobile',
      label: '客户手机号码',
      width: 140,
    },
    {
      prop: 'intendedBrandCategoryName',
      label: '欲投资品牌-品类',
      width: 140,
    },
    {
      prop: 'intendedProvince',
      label: '欲投资省级',
      width: 140,
    },
    {
      prop: 'intendedCity',
      label: '欲投资地级市',
      width: 140,
    },
    {
      prop: 'intendedCounty',
      label: '欲投资县级',
      width: 140,
    },
    {
      prop: 'channelName',
      valueProperty: 'channel',
      label: '招商渠道',
      width: 140,
    },
    {
      prop: 'sourceChannelName',
      valueProperty: 'sourceChannel',
      label: '来源渠道',
      width: 140,
    },
    {
      valueProperty: 'assignType',
      prop: 'assignTypeName',
      label: '分配状态',
      width: 140,
    },
    {
      prop: 'createDt',
      label: '创建时间',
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
    const res = await fetchGroupInvestmentRegisterCustomerRecords(params).finally(() => {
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

// 导出
export function useExport() {
  const loading = ref(false)
  async function handleExport() {
    const searchParams = {
      intendedProvinceCode: '',
      intendedCityCode: '',
      intendedCountyCode: '',
      intendedBrandCategoryCode: '',
      assignType: '',
      searchKeyWord: '',
      time: '',
      orderDescs: [
        {
          col: 'create_dt',
          desc: true,
        },
      ],
    }

    console.log('导出')
  }

  return {
    handleExport,
    loading,
  }
}
