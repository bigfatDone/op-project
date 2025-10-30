import { reactive, ref, unref } from 'vue'
import type { AdvanceParams } from '@oppein/vue-component-plus'
import { useRoute } from 'vue-router'
import { fetchMsgcenterMessageTemplateRecords } from '../api'

export function useMsgcenterMessageTemplateTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}_MsgcenterMessageTemplateTable`
  const header = ref([
    {
      prop: 'sysPlatform',
      label: '系統',
      width: 140,
      align: 'left',
    },
    {
      prop: 'sysModule',
      label: '模块',
      width: 140,
      align: 'left',
    },
    {
      prop: 'sysNode',
      label: '节点',
      width: 200,
      align: 'left',
    },
    {
      prop: 'title',
      label: '标题',
      width: 200,
    },
    {
      prop: 'content',
      label: '内容',
      width: 300,
    },
    {
      prop: 'businessLabel',
      label: '业务标签',
      width: 140,
    },
    {
      prop: 'channels',
      label: '渠道',
      width: 180,
    },
    {
      prop: 'description',
      label: '描述',
      width: 140,
    },
    {
      prop: 'cron',
      label: '定时表达式',
      width: 140,
    },
    {
      prop: 'threshold',
      label: '阈值',
      width: 140,
    },
    {
      prop: 'lastUpdator',
      label: '最后修改人',
      width: 140,
    },
    {
      prop: 'lastUpdateDt',
      label: '最后修改时间',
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
    const res = await fetchMsgcenterMessageTemplateRecords(params).finally(() => {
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
