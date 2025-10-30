import type { AdvanceParams, OpColumnProps } from '@oppein/vue-component-plus'
import { reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { getAsspApiParams } from '~/src/utils/flowCenterQuery'
import { useReportFlowRelation } from '../../composables/useReportFlowRelation'
import { fetchMarketReportActivityListRecords } from '../api'

export function useMarketReportActivityListTable() {
  const { selection, classifyCodeOptions, typeOptions, processKeyOptions, allTypeOptions, onClassifyCodeChange, onTypeChange } =
    useReportFlowRelation()
  const route = useRoute()
  const tableId = `${String(route.name)}_MarketReportActivityListTable`
  const header = ref<OpColumnProps<any>[]>([
    {
      prop: 'activityName',
      label: '活动名称',
      valueProperty: '',
      width: 400,
      fixed: 'left',
    },
    {
      prop: 'classifyName',
      label: '所属事业部',
      width: 200,
    },
    {
      prop: 'typeName',
      label: '填报类型',
      width: 100,
    },
    {
      prop: 'processName',
      label: '所属流程',
      width: 200,
    },
    {
      prop: 'startDt',
      label: '填报开始时间',
      width: 180,
      type: 'date',
    },
    {
      prop: 'endDt',
      label: '填报截止时间',
      width: 180,
      type: 'date',
    },
    {
      prop: 'createDt',
      label: '创建时间',
      width: 180,
      type: 'date',
    },
    {
      prop: 'status',
      label: '状态',
      template: (h, { row }) => {
        if (row.status === 1) {
          return '上线'
        } else {
          return '下线'
        }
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
    const pageBean = {
      page: pagination.pageNo,
      pageSize: pagination.pageSize,
    }
    const querys = (unref(advanceParams)?.queryCriterias || [])
      .map((item) => {
        return {
          group: 'main',
          operation: item.sign as any,
          property: item.property,
          relation: 'AND',
          value: item.value,
        }
      })
      .filter((item) => item.value)

    if (selection.value.classify_code) {
      querys.push(getAsspApiParams('classify_code', selection.value.classify_code))
    } else {
      querys.push(
        getAsspApiParams(
          'classify_code',
          classifyCodeOptions.value.map((item) => item.value),
          'AND',
          'IN'
        )
      )
    }

    if (selection.value.type) {
      querys.push(getAsspApiParams('type', selection.value.type))
    }
    if (selection.value.process_key) {
      querys.push(getAsspApiParams('process_key', selection.value.process_key))
    }
    return {
      querys,
      pageBean,
    }
  }
  async function getRecords() {
    loading.value = true
    const params = handleParams()
    const res = await fetchMarketReportActivityListRecords(params).finally(() => {
      loading.value = false
    })
    if (res.rows) {
      data.value = res.rows.map((item) => {
        const find = allTypeOptions.value.find((val) => val.value === String(item.type))
        item.typeName = find ? find.label : item.type
        return item
      })
      total.value = res.total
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

    selection,
    classifyCodeOptions,
    typeOptions,
    processKeyOptions,
    onClassifyCodeChange,
    onTypeChange,
  }
}
