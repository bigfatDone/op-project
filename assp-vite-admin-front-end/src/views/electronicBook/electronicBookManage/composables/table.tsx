import type { AdvanceParams } from '@oppein/vue-component-plus'
import dayjs from 'dayjs'
import { reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchElectronicBookManageRecords } from '../api'

export function useElectronicBookManageTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}curdDemoTable`
  const header = ref([
    // {
    //   "type": "selection",
    //   "width": 50
    // },
    {
      prop: 'name',
      label: '电子书籍名称',
      width: 280,
    },
    {
      prop: 'categoryName',
      label: '分类',
      width: 120,
    },
    {
      prop: 'startDt',
      label: '有效时间',
      width: 300,
      template: (h: any, props: any) => {
        return h('div', [
          h('span', dayjs(props.row.startDt).format('YYYY-MM-DD HH:mm:ss')),
          h('span', ' 至 '),
          h('span', dayjs(props.row.endDt).format('YYYY-MM-DD HH:mm:ss')),
        ])
      },
    },
    {
      prop: 'status',
      label: '状态',
      width: 120,
    },
    {
      prop: 'downloadTimes',
      label: '下载次数',
      width: 120,
    },
    {
      prop: 'onlineDt',
      label: '上线时间',
      type: 'date',
      width: 180,
    },
    {
      prop: 'lastUpdator',
      label: '更新人',
      width: 160,
    },
    {
      prop: 'lastUpdateDt',
      label: '更新时间',
      type: 'date',
      width: 180,
    },
    {
      prop: 'creator',
      label: '创建人',
      width: 120,
    },
    {
      prop: 'createDt',
      label: '创建时间',
      type: 'date',
      width: 180,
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
    const res = await fetchElectronicBookManageRecords(params).finally(() => {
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
