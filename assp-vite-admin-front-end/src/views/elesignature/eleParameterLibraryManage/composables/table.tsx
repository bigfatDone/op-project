import type { AdvanceParams } from '@oppein/vue-component-plus'
import { reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchEleParameterLibraryManageRecords } from '../api'
import { useEleParameterLibraryManageForm } from './form'
import useClassifyData from '/@/views/elesignature/hooks/classifyData'
import useElesignData from '/@/views/elesignature/hooks/elesignData'

export function useEleParameterLibraryManageTable() {
  const route = useRoute()
  const { userType } = useClassifyData()
  const { templateTypeList, getListName } = useElesignData()
  const { belongMarketClassifyOptions, getUserClassifyData } = useEleParameterLibraryManageForm()
  const tableId = `${String(route.name)}_EleParameterLibraryManageTable`
  const header = ref([
    {
      label: '序号',
      width: 80,
      type: 'index',
    },
    {
      prop: 'id',
      label: '参数库ID',
    },
    {
      prop: 'belongMarketClassifyName',
      label: '所属事业线',
    },
    {
      prop: 'type',
      label: '参数库类型',
      template: (h: any, props: any) => {
        const typeData = getListName(templateTypeList.value, props.row.type, 'value', 'label')
        return h('div', {}, typeData)
      },
    },
    {
      prop: 'lastUpdateDt',
      label: '更新时间',
      type: 'date',
    },
    {
      prop: 'lastUpdator',
      label: '更新人',
    },
    {
      prop: 'createDt',
      label: '创建时间',
      type: 'date',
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
  async function handleParams(): Promise<Record<string, any>> {
    await getUserClassifyData()
    return new Promise((resolve, reject) => {
      if (!userType.value || belongMarketClassifyOptions.value.length === 0) {
        reject(false)
        return
      }
      let ajaxParams: Record<string, any> = {}
      const criterias = advanceParams.value?.queryCriterias
      if (criterias && criterias.length > 0) {
        criterias.forEach((item) => {
          if (userType.value === 'isClassifyAdmin' && item.property === 'belongMarketClassify') {
            item.value = belongMarketClassifyOptions.value[0].value
          }
          ajaxParams[item.property] = item.value
        })
      }
      resolve({
        ...unref(ajaxParams),
        ...unref(pagination),
      })
    })
  }

  async function getRecords() {
    let params = await handleParams()
    loading.value = true
    params.orderDescs = [
      {
        col: 'last_update_dt',
        desc: true,
      },
    ]
    const res = await fetchEleParameterLibraryManageRecords(params).finally(() => {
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
