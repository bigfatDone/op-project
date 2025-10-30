import type { AdvanceParams } from '@oppein/vue-component-plus'
import { getDoneInstList } from '/@/api/taskCenter.ts'
import type { CompletedType } from '/@/views/taskCenter/completed/type.ts'

export function useTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}_completedTasksTable`
  const header = ref([
    {
      label: '序号',
      type: 'index',
      width: 60,
      align: 'center',
    },
    {
      label: '流程编号',
      prop: 'id',
      width: '180',
    },
    {
      label: '标题',
      showTooltip: true,
      width: 280,
      template: (h: any, params: any) => {
        return h('div', { class: 'w-[280px] text-[var(--el-color-primary)] overflow-hidden text-ellipsis!' }, [params.row.subject])
      },
    },
    {
      label: '流程名称',
      prop: 'procDefName',
      width: '180',
    },
    {
      label: '分类',
      prop: 'typeName',
      width: '200px',
    },
    {
      label: '是否办结',
      prop: 'status',
      width: '120px',
    },
    {
      label: '操作时间',
      prop: 'completeTime',
      width: '180px',
    },
    {
      label: '发起时间',
      prop: 'createTime',
      width: '180px',
    },
    {
      label: '发起人',
      prop: 'creator',
      width: '120px',
    },
  ])
  const data = ref<CompletedType[]>([])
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
    const res = await getDoneInstList(params).finally(() => {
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
