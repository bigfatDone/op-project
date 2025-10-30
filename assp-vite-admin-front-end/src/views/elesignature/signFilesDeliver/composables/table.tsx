import type { AdvanceParams } from '@oppein/vue-component-plus'
import dayjs from 'dayjs'
import { saveAs } from 'file-saver'
import { reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchSignFilesDeliverRecords, fetchSignFilesDeliverRecordsAuth, pubExport } from '../api'
import { useSignFilesDeliverForm } from '../composables'
import useClassifyData from '/@/views/elesignature/hooks/classifyData'
import useElesignData from '/@/views/elesignature/hooks/elesignData'

export function useSignFilesDeliverTable() {
  const route = useRoute()
  const { userType } = useClassifyData()
  const { templateTypeList, dataStatusList, getListName } = useElesignData()
  const { belongMarketClassifyOptions, isMarket, getUserClassifyData } = useSignFilesDeliverForm()
  const tableId = `${String(route.name)}_SignFilesDeliverTable`
  const groupHeader = ref<any[]>([
    {
      label: '序号',
      width: 80,
      type: 'index',
    },
    {
      label: '资料发布ID',
      prop: 'id',
      width: 180,
    },
    {
      label: '资料发布名称',
      prop: 'name',
      width: 230,
    },
    {
      label: '所属事业部',
      prop: 'belongMarketClassifyName',
      width: 170,
    },
    {
      label: '资料类型',
      prop: 'type',
      width: 130,
      template: (h: any, props: any) => {
        const typeData = getListName(templateTypeList.value, props.row.type, 'value', 'label')
        return h('div', {}, typeData)
      },
    },
    {
      label: '状态',
      prop: 'status',
      width: 130,
      template: (h: any, props: any) => {
        const statusData = getListName(dataStatusList.value, props.row.status, 'value', 'label')
        return h('div', {}, statusData)
      },
    },
    {
      label: '更新人',
      prop: 'lastUpdator',
      width: 170,
    },
    {
      label: '更新时间',
      prop: 'lastUpdateDt',
      width: 230,
      type: 'date',
    },
    {
      label: '创建人',
      prop: 'creator',
      width: 170,
    },
    {
      label: '创建时间',
      prop: 'createDt',
      width: 230,
      type: 'date',
    },
  ])
  const markeHeader = ref<any[]>([
    {
      label: '序号',
      type: 'index',
      width: 80,
    },
    {
      label: '签署资料发布ID',
      prop: 'id',
    },
    {
      label: '签署资料发布名称',
      prop: 'name',
    },
    {
      label: '所属事业部',
      prop: 'belongMarketClassifyName',
    },
    {
      label: '签署资料类型',
      prop: 'type',
      template: (h: any, props: any) => {
        const typeData = getListName(templateTypeList.value, props.row.type, 'value', 'label')
        return h('div', {}, typeData)
      },
    },
    {
      label: '要求说明',
      prop: 'requiredDesc',
    },
    {
      label: '更新时间',
      prop: 'lastUpdateDt',
      type: 'date',
    },
  ])
  const header = computed(() => {
    return isMarket.value ? markeHeader.value : groupHeader.value
  })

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
      if ((!userType.value || belongMarketClassifyOptions.value.length === 0) && !isMarket.value) {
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
          if (item.property === 'publishDt' && item.value) {
            ajaxParams.updateStartTime = item.value[0]
            ajaxParams.updateEndTime = item.value[1] + 24 * 60 * 60 * 1000 - 1
          } else {
            ajaxParams[item.property] = item.value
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
    let ajaxFn = fetchSignFilesDeliverRecords
    if (isMarket.value) {
      ajaxFn = fetchSignFilesDeliverRecordsAuth
    }
    const res = await ajaxFn(params).finally(() => {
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

  async function listExport() {
    const params = await handleParams()
    loading.value = true
    delete params.pageNo
    delete params.pageSize
    const res = await pubExport(params)
    loading.value = false
    if (res) {
      let folderName = `资料发布导出文档(${dayjs(Date.now()).format('YYYY-MM-DD')})`
      saveAs(new Blob([res as unknown as BlobPart], { type: 'application/vnd.ms-excel' }), `${folderName}.xlsx`)
    }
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
    listExport,
  }
}
