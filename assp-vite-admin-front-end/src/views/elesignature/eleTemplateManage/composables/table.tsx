import type { AdvanceParams } from '@oppein/vue-component-plus'
import { reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchEleTemplateManageRecords } from '../api'
import { useEleTemplateManageForm } from './form'
import useClassifyData from '/@/views/elesignature/hooks/classifyData'
import useElesignData from '/@/views/elesignature/hooks/elesignData'

export function useEleTemplateManageTable() {
  const route = useRoute()
  const { userType } = useClassifyData()
  const { templateTypeList, statusList, getListName } = useElesignData()
  const { belongMarketClassifyOptions, getUserClassifyData } = useEleTemplateManageForm()
  const tableId = `${String(route.name)}_EleTemplateManageTable`
  const header = ref([
    {
      label: '序号',
      width: 80,
      type: 'index',
    },
    {
      label: '电子签模板ID',
      prop: 'businessKey',
      width: 180,
    },
    {
      label: '电子签模板名称',
      prop: 'name',
      width: 200,
    },
    {
      label: '所属事业部',
      prop: 'belongMarketClassifyName',
      width: 180,
    },
    {
      label: '模板类型',
      prop: 'type',
      width: 180,
      template: (h: any, props: any) => {
        const typeData = getListName(templateTypeList.value, props.row.type, 'value', 'label')
        return h('div', {}, typeData)
      },
    },
    {
      label: '状态',
      prop: 'status',
      width: 160,
      template: (h: any, props: any) => {
        const statusData = getListName(statusList.value, props.row.status, 'value', 'label')
        return h('div', {}, statusData)
      },
    },
    {
      label: '版本号',
      prop: 'version',
      width: 140,
    },
    {
      label: '更新时间',
      prop: 'lastUpdateDt',
      width: 160,
      type: 'date',
    },
    {
      label: '更新人',
      prop: 'lastUpdator',
      width: 100,
    },
    {
      label: '创建时间',
      prop: 'busCreateDt',
      width: 160,
      type: 'date',
    },
    {
      label: '创建人',
      prop: 'busCreator',
      width: 100,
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
          if (item.property === 'lastUpdateDt' && item.value) {
            ajaxParams.lastUpdateDtStart = item.value[0]
            ajaxParams.lastUpdateDtEnd = item.value[1] + 24 * 60 * 60 * 1000 - 1
          } else {
            ajaxParams[item.property] = item.value
          }
        })
      }
      resolve({
        ...unref(ajaxParams),
        ...unref(pagination),
      })
    })
  }
  async function getRecords() {
    const params = await handleParams()
    loading.value = true
    params.orderDescs = [
      {
        col: 'last_update_dt',
        desc: true,
      },
    ]
    const res = await fetchEleTemplateManageRecords(params).finally(() => {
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
