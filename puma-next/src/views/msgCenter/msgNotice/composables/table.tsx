import { reactive, ref, unref } from 'vue'
import type { AdvanceParams } from '@oppein/vue-component-plus'
import { useRoute } from 'vue-router'
import { fetchMsgcenterSmsNoticeRecords } from '../api'

export function useMsgcenterSmsNoticeTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}_MsgcenterSmsNoticeTable`
  const header = ref([
    {
      prop: 'traceId',
      label: 'traceId',
      width: 220,
    },
    {
      prop: 'sysPlatform',
      label: '系统',
      width: 140,
    },
    {
      prop: 'sysModule',
      label: '模块',
      width: 160,
    },
    {
      prop: 'sysNode',
      label: '节点',
      width: 140,
    },
    {
      prop: 'receiverId',
      label: '手机号',
      width: 120,
    },
    {
      prop: 'title',
      label: '标题',
      width: 220,
    },
    {
      prop: 'content',
      label: '内容',
      minWidth: 300,
    },
    {
      prop: 'pushResult',
      label: '推送结果',
      width: 120,
    },
    {
      prop: 'createDt',
      label: '创建时间',
      width: 160,
      type: 'date',
    },
    {
      prop: 'lastUpdateDt',
      label: '最后更新时间',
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
    const res = await fetchMsgcenterSmsNoticeRecords(params).finally(() => {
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
