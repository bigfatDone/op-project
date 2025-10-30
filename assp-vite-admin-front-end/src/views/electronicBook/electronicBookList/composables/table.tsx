import type { AdvanceParams } from '@oppein/vue-component-plus'
import dayjs from 'dayjs'
import { reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchElectronicBookManageRecords } from '../api'

export function useElectronicBookManageTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}curdDemoTable`
  const header = ref([
    {
      prop: 'name',
      label: '电子书籍名称',
    },
    {
      prop: 'categoryName',
      label: '分类',
    },
    {
      prop: 'startDt',
      label: '有效时间',
      template: (h: any, props: any) => {
        return h(
          'div',
          {
            style: {
              color: props.row.download == 'true' ? '##a1aaa5' : '#4b4545',
            },
          },
          [
            h('span', dayjs(props.row.startDt).format('YYYY-MM-DD HH:mm:ss')),
            h('span', ' 至 '),
            h('span', dayjs(props.row.endDt).format('YYYY-MM-DD HH:mm:ss')),
          ]
        )
      },
    },
    {
      prop: 'download',
      label: '是否已下载',
      width: 120,
      template: (h: any, props: any) => {
        return h(
          'div',
          {
            style: {
              color: props.row.download == 'true' ? '##a1aaa5' : '#4b4545',
            },
          },
          [h('span', props.row.download == true ? '已下载' : '未下载')]
        )
      },
    },
    {
      prop: 'onlineDt',
      label: '上线时间',
      template: (h, props) => {
        let txt = props.row.status == 2 ? dayjs(props.row.onlineDt).format('YYYY-MM-DD HH:mm:ss') : '-'
        return h(
          'div',
          {
            style: {
              color: props.row.download == 'true' ? '##a1aaa5' : '#4b4545',
            },
          },
          txt
        )
      },
    },
    {
      prop: 'creator',
      label: '创建人',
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
