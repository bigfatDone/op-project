import type { AdvanceParams } from '@oppein/vue-component-plus'
import dayjs from 'dayjs'
import { saveAs } from 'file-saver'
import { reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchEleDeliverManageRecords, reportPubContract } from '../api'
import { useEleDeliverManageForm } from './form'
import useClassifyData from '/@/views/elesignature/hooks/classifyData'
import useElesignData from '/@/views/elesignature/hooks/elesignData'

export function useEleDeliverManageTable() {
  const route = useRoute()
  const { userType } = useClassifyData()
  const { deliverStatusList, deliverFlowStatusList, templateTypeList, getListName } = useElesignData()
  const { belongMarketClassifyOptions, getUserClassifyData } = useEleDeliverManageForm()
  const tableId = `${String(route.name)}_EleDeliverManageTable`
  const header = ref([
    {
      label: '序号',
      prop: 'index',
      width: 60,
      type: 'index',
    },
    {
      label: '电子签发布ID',
      prop: 'id',
      width: 180,
    },
    {
      label: '电子签发布名称',
      prop: 'name',
      width: 200,
    },
    {
      label: '所属事业部',
      prop: 'belongMarketClassifyName',
      width: 160,
    },
    {
      label: '发布状态',
      prop: 'status',
      width: 120,
      template: (h: any, props: any) => {
        const statusData = getListName(deliverStatusList.value, props.row.status, 'value', 'label')
        return h('div', {}, statusData)
      },
    },
    {
      label: '发布总数',
      prop: 'pubTotal',
      width: 100,
      template: (h: any, props: any) => {
        return h(
          'div',
          {
            class: 'primaryColor',
          },
          props.row.status === 'PUBLISHED' ? props.row.pubTotal : null
        )
      },
    },
    {
      label: '发布成功数量',
      prop: 'pubSucess',
      width: 140,
      template: (h: any, props: any) => {
        return h(
          'div',
          {
            class: 'primaryColor',
          },
          props.row.status === 'PUBLISHED' ? props.row.pubSucess : null
        )
      },
    },
    {
      label: '发布失败数量',
      prop: 'pubFail',
      width: 120,
      template: (h: any, props: any) => {
        return h(
          'div',
          {
            class: 'primaryColor',
          },
          props.row.status === 'PUBLISHED' ? props.row.pubFail : null
        )
      },
    },
    {
      label: '发布省份',
      prop: 'province',
      width: 200,
    },
    {
      label: '发布品类',
      prop: 'category',
      width: 120,
    },
    {
      label: '发布年份',
      prop: 'year',
      width: 100,
    },
    {
      label: '流程状态',
      prop: 'wfStatus',
      width: 100,
      template: (h: any, props: any) => {
        const wfStatusData = getListName(deliverFlowStatusList.value, props.row.wfStatus, 'value', 'label')
        return h('div', {}, wfStatusData)
      },
    },
    {
      label: '当前节点',
      prop: 'wfCurNode',
      width: 140,
    },
    {
      label: '当前节点处理人',
      prop: 'wfCurAssignees',
      width: 140,
    },
    {
      label: '电子签发布类型',
      prop: 'type',
      width: 180,
      template: (h: any, props: any) => {
        const typeData = getListName(templateTypeList.value, props.row.type, 'value', 'label')
        return h('div', {}, typeData)
      },
    },
    {
      label: '发布部门',
      prop: 'department',
      width: 120,
    },
    {
      label: '接收范围',
      prop: 'receiveRange',
      width: 200,
      template: (h: any, props: any) => {
        return h(
          'div',
          {},
          Object.entries(JSON.parse(props.row.receiveRange)).map(([key, value]: any) => {
            if (value.length > 0) {
              return value.map((item: any, index: number) => {
                return h('el-tag', { key: index }, [item.label || item.name || item.orgName])
              })
            }
            return []
          })
        )
      },
    },
    {
      label: '发布人',
      prop: 'publisher',
      width: 140,
    },
    {
      label: '发布时间',
      prop: 'pubDt',
      width: 200,
      type: 'date',
    },
    {
      label: '创建人',
      prop: 'creator',
      width: 140,
    },
    {
      label: '所属电子签模板ID',
      prop: 'tempBusinessKey',
      width: 180,
    },
    {
      label: '所属电子签模板版本',
      prop: 'tempVersion',
      width: 160,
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
          if (item.property === 'publishDt' && item.value) {
            ajaxParams.pubStartDt = item.value[0]
            ajaxParams.pubEndDt = item.value[1] + 24 * 60 * 60 * 1000 - 1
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
    const res = await fetchEleDeliverManageRecords(params).finally(() => {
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
  async function report() {
    loading.value = true
    let params = await handleParams()
    const ajaxParams = Object.assign({}, params)
    delete ajaxParams.pageNo
    delete ajaxParams.pageSize
    const res = await reportPubContract(ajaxParams)
    loading.value = false
    if (res) {
      const folderName = `电子签发布导出文档(${dayjs(Date.now()).format('YYYY-MM-DD')})`
      saveAs(new Blob([res as any], { type: 'application/vnd.ms-excel' }), `${folderName}.xlsx`)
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
    report,
  }
}
