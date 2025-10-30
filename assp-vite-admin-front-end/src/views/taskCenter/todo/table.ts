import type { AdvanceParams } from '@oppein/vue-component-plus'
import { getTodoList } from '/@/api/taskCenter.ts'
import type { Task } from '/@/views/taskCenter/todo/type.ts'
// import {taskCenterNavigateTo} from "/@/views/taskCenter/composables/navigateMethods.ts";

export function useTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}_completedTasksTable`
  const header = ref<any>([
    {
      label: '流程编号',
      prop: 'procInstId',
      width: '180',
    },
    {
      label: '标题',
      showTooltip: true,
      template: (h: any, params: any) => {
        return h(
          'div',
          {
            class: 'text-[var(--el-color-primary)] overflow-hidden text-ellipsis cursor-pointer!',
            onClick: () => {
              // taskCenterNavigateTo(params.row)
            },
          },
          [`DATA TYPE:「${params.row.dataType}」${params.row.subject}`]
        )
      },
    },
    {
      label: '流程名称',
      prop: 'procDefName',
      width: '180',
    },
    {
      label: '任务名称',
      prop: 'name',
      width: '120px',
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
      label: '发起人',
      prop: 'creator',
      width: '120px',
    },
    {
      label: '类型',
      prop: 'status',
      width: '120px',
    },
  ])
  const data = ref<Task[]>([])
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
    const res = await getTodoList(params).finally(() => {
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
