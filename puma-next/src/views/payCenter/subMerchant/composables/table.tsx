import type { AdvanceParams } from '@oppein/vue-component-plus'
import { reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchPayCenterSubMerchantRecords } from '../api'

export function usePayCenterSubMerchantTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}_PayCenterSubMerchantTable`
  const header = ref([
    {
      prop: 'id',
      label: '主键ID',
      width: 140,
    },
    {
      prop: 'orgId',
      label: '归属经销商ID',
      width: 140,
    },
    {
      prop: 'spMerchantNo',
      label: '服务商商户号',
      width: 140,
    },
    {
      prop: 'subMerchantNo',
      label: '子商户商户号',
      width: 140,
    },
    {
      prop: 'companyName',
      label: '子商户公司名称',
      width: 140,
    },
    {
      prop: 'merchantName',
      label: '子商户名称',
      width: 140,
    },
    {
      prop: 'merchantLogoUrl',
      label: '子商户LOGO',
      width: 140,
    },
    {
      prop: 'remark',
      label: '备注',
      width: 140,
    },
    {
      prop: 'bankNo',
      label: '银行卡号',
      width: 140,
    },
    {
      prop: 'extendParams',
      label: '拓展参数',
      width: 140,
    },
    {
      prop: 'bankName',
      label: '所属银行',
      width: 140,
    },
    {
      prop: 'bankBranchName',
      label: '所属支行',
      width: 140,
    },
    {
      prop: 'creator',
      label: '创建人',
      width: 140,
    },
    {
      prop: 'createDt',
      label: '创建时间',
      width: 140,
    },
    {
      prop: 'merchantTypeName',
      label: '商户类型',
      valueProperty: 'merchantType',
      width: 140,
    },
    {
      prop: 'statusName',
      label: '子商户状态',
      valueProperty: 'status',
      width: 140,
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
    const res = await fetchPayCenterSubMerchantRecords(params).finally(() => {
      loading.value = false
    })
    if (res.status) {
      data.value = res.data.records
      total.value = res.data.total
    }
  }
  async function search(params: AdvanceParams) {
    advanceParams.value = params
    if (route.query.spMerchantNo) {
      advanceParams.value.queryCriterias.push({
        property: 'spMerchantNo',
        sign: 'LIKE',
        value: route.query.spMerchantNo,
      })
    }
    debugger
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
