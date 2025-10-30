import type { AdvanceParams } from '@oppein/vue-component-plus'
import type { TransferItemType } from './type.ts'
import { getDelegate } from '/@/api/taskCenter.ts'

export function useTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}_completedTasksTable`
  const header = ref<any>([
    {
      label: '流程编号',
      prop: 'id',
      width: '180',
    },
    {
      label: '标题',
      showTooltip: true,
      template: (h: any, params: any) => {
        return h(
          'div',
          {
            class: 'text-[var(--el-color-primary)] overflow-hidden text-ellipsis',
          },
          [params.row.taskSubject]
        )
      },
    },
    {
      label: '任务名称',
      prop: 'taskName',
      width: '180',
    },
    {
      label: '分类',
      prop: 'typeName',
      width: '200px',
    },
    {
      label: '到达时间',
      prop: 'createTime',
      width: '180px',
    },
    {
      label: '任务完成时间',
      prop: 'finishTime',
      width: '180px',
    },
    {
      label: '被转办人',
      prop: 'assigneeName',
      width: '120px',
    },
    {
      label: '类型',
      prop: 'turnType',
      width: '120px',
    },
  ])
  const data = ref<TransferItemType[]>([])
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
    const _pageBean = unref(pagination)
    return {
      pageBean: {
        page: _pageBean.pageNo,
        pageSize: _pageBean.pageSize,
        showTotal: 'true',
      },
      // querys: [...unref(advanceParams)],
    }
  }
  async function getRecords() {
    loading.value = true
    const params = handleParams()
    const res = await getDelegate(params).finally(() => {
      loading.value = false
    })
    if (res.status) {
      data.value = res.data.rows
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

  onMounted(() => {
    getRecords()
  })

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
