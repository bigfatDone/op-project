import { reactive, ref, unref } from 'vue'
import type { AdvanceParams } from '@oppein/vue-component-plus'
import { useRoute } from 'vue-router'
import { fetchMsgCenterAppRecords } from '../api'

export function useMsgCenterAppTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}_MsgCenterAppTable`
  const header = ref([
    {
      prop: 'id',
      label: '主键id',
      width: 140,
    },
    {
      prop: 'userId',
      label: '用户id',
      width: 140,
    },
    {
      prop: 'userName',
      label: '用户名',
      width: 140,
    },
    {
      prop: 'phone',
      label: '手机号',
      width: 140,
    },
    {
      prop: 'terminal',
      label: '终端',
      minWidth: 140,
    },
    {
      prop: 'terminalOS',
      label: '终端系统',
      width: 140,
    },
    {
      prop: 'terminalOSVersion',
      label: '终端系统版本',
      width: 140,
    },
    {
      prop: 'clientId',
      label: '客户端id',
      width: 140,
    },
    {
      prop: 'clientAlias',
      label: '客户端别名',
      width: 140,
    },
    {
      prop: 'createDt',
      label: '创建时间',
      width: 160,
      type: 'date',
    },
    {
      prop: 'lastUpdateDt',
      label: '最后修改时间',
      width: 160,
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
    const res = await fetchMsgCenterAppRecords(params).finally(() => {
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
