import type { AdvanceParams } from '@oppein/vue-component-plus'
import dayjs from 'dayjs'
import { saveAs } from 'file-saver'
import { computed, reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { useEleDeliverManageForm } from '../../eleDeliverManage/composables'
import {
  cancelExport,
  fetchEleSignManageRecords,
  fetchEleSignManageRecordsByAuth,
  instanceCount,
  instanceCountByAuth,
  instanceExport,
  instanceExportByAuth,
} from '../api'
import { useUserStore } from '/@/store/modules/user.ts'
import useClassifyData from '/@/views/elesignature/hooks/classifyData'
import useElesignData from '/@/views/elesignature/hooks/elesignData'

interface CountData {
  allNum: number
  signingNum: number
  signedNum: number
  cancelNum: number
  freezeNum: number
  nodeNotProcessNum: number
  nodeProcessedNum: number
  rejectNum: number
  expiredNum: number
}

export function useEleSignManageTable() {
  const route = useRoute()
  const { userInfo } = useUserStore()
  const { userType } = useClassifyData()
  const { flowStatusList, cancelFlowStatusList, myFlowStatusList, getListName } = useElesignData()
  const { belongMarketClassifyOptions, getUserClassifyData } = useEleDeliverManageForm()
  const tableId = `${String(route.name)}_EleSignManageTable`
  const isSignFilesDetail = computed(() => {
    return route.name === 'SignFilesDetail'
  })
  const isCancelFilesDetail = computed(() => {
    return route.name === 'CancelFilesDetail'
  })
  const isMyFilesDetail = computed(() => {
    return route.name === 'MyEleSign'
  })
  const isMarket = computed(() => {
    return userInfo?.attributes.departmentType.toLowerCase() !== 'oppein'
  })
  const signFilesDetailTableHeader = ref<any[]>([
    { width: 60, type: 'selection', fixed: 'left' },
    { label: '序号', width: 60, type: 'index' },
    { label: '流程编号', prop: 'id', width: 180 },
    { label: '文档标题', prop: 'docTitle', width: 380 },
    { label: '所属事业部', prop: 'belongMarketClassifyName', width: 170 },
    { label: '所属线别', prop: 'belongLineName', width: 130 },
    { label: '商场组织编码', prop: 'orgNo', width: 130 },
    { label: '商场名称', prop: 'orgName', width: 170 },
    { label: '商场省份', prop: 'orgProvince', width: 150 },
    { label: '发起时间', prop: 'flowStartDt', width: 170, type: 'date' },
    {
      label: '状态',
      prop: 'flowStatus',
      width: 130,
      template: (h: any, props: any) => {
        const flowStatusData = getListName(flowStatusList.value, props.row.flowStatus, 'value', 'label')
        return h('div', {}, flowStatusData)
      },
    },
    { label: '签署方', prop: 'flowSigners', width: 330 },
    { label: '待签署人姓名', prop: 'signer', width: 130 },
    { label: '待签署人手机号码', prop: 'signerMobile', width: 150 },
    { label: '待签署人工号', prop: 'signerNo', width: 150 },
    { label: '签署时间', prop: 'flowEndDt', width: 170, type: 'date' },
    { label: '发布年份', prop: 'pubYear', width: 130 },
    { label: '发布省份', prop: 'pubProvince', width: 170 },
    { label: '发布品类', prop: 'pubCategory', width: 130 },
    { label: '发布人', prop: 'publisher', width: 130 },
    { label: '作废原因', prop: 'flowCancelReason', width: 180 },
    { label: '电子签发布ID', prop: 'pubId', width: 180 },
    { label: '电子签发布名称', prop: 'pubName', width: 180 },
    { label: '所属电子签模板ID', prop: 'tempBusinessKey', width: 180 },
    { label: '所属电子签模板版本', prop: 'tempVersion', width: 180 },
  ])

  const myEleSignTableHeader = ref<any[]>([
    { width: 80, type: 'selection', fixed: 'left' },
    { label: '序号', width: 80, type: 'index' },
    { label: '流程编号', prop: 'id', width: 180 },
    { label: '文档标题', prop: 'docTitle', width: 380 },
    { label: '所属事业部', prop: 'belongMarketClassifyName', width: 170 },
    { label: '所属线别', prop: 'belongLineName', width: 130 },
    { label: '商场组织编码', prop: 'orgNo', width: 130 },
    { label: '商场名称', prop: 'orgName', width: 170 },
    { label: '商场省份', prop: 'orgProvince', width: 150 },
    { label: '发起时间', prop: 'flowStartDt', width: 170, type: 'date' },
    {
      label: '状态',
      prop: 'flowStatus',
      width: 130,
      template: (h: any, props: any) => {
        const flowStatusData = getListName(flowStatusList.value, props.row.flowStatus, 'value', 'label')
        return h('div', {}, flowStatusData)
      },
    },
    { label: '签署方', prop: 'flowSigners', width: 330 },
    { label: '待签署人姓名', prop: 'signer', width: 130 },
    { label: '待签署人手机号码', prop: 'signerMobile', width: 150 },
    { label: '签署时间', prop: 'flowEndDt', width: 170, type: 'date' },
    { label: '发布人', prop: 'publisher', width: 130 },
    { label: '作废原因', prop: 'flowCancelReason', width: 180 },
  ])

  const searchQtyObj = ref<any>({
    ALL: 0,
    SIGNING: 0,
    SIGNED: 0,
    CANCEL: 0,
    FREEZE: 0,
    NOT_PROCESS: 0,
    PROCESSED: 0,
    REJECT: 0,
    EXPIRED: 0,
  })

  const marketMyEleSignTableHeader = ref<any[]>([
    { width: 80, type: 'selection', fixed: 'left' },
    { label: '序号', width: 80, type: 'index' },
    { label: '流程编号', prop: 'id', width: 180 },
    { label: '文档标题', prop: 'docTitle', width: 380 },
    { label: '签署方', prop: 'flowSigners', width: 330 },
    { label: '待签署人姓名', prop: 'signer', width: 130 },
    { label: '待签署人手机号码', prop: 'signerMobile', width: 150 },
    { label: '签署时间', prop: 'flowEndDt', width: 170, type: 'date' },
    {
      label: '状态',
      prop: 'flowStatus',
      width: 130,
      template: (h: any, props: any) => {
        const flowStatusData = getListName(flowStatusList.value, props.row.flowStatus, 'value', 'label')
        return h('div', {}, flowStatusData)
      },
    },
    { label: '发起时间', prop: 'flowStartDt', width: 170, type: 'date' },
    { label: '发布人', prop: 'publisher', width: 130 },
    { label: '作废原因', prop: 'flowCancelReason', width: 180 },
    { label: '所属事业部', prop: 'belongMarketClassifyName', width: 170 },
    { label: '所属线别', prop: 'belongLineName', width: 130 },
    { label: '商场组织编码', prop: 'orgNo', width: 130 },
    { label: '商场名称', prop: 'orgName', width: 170 },
    { label: '商场省份', prop: 'orgProvince', width: 150 },
  ])

  const header = computed(() => {
    if (isSignFilesDetail.value) {
      return signFilesDetailTableHeader.value
    } else if (isCancelFilesDetail.value) {
      const copyTableHeader = JSON.parse(JSON.stringify(signFilesDetailTableHeader.value))
      copyTableHeader.push({
        label: '原文档流程编号',
        prop: 'cancelId',
        width: 190,
      })
      const statusObj = copyTableHeader.find((x: any) => x.prop === 'flowStatus')
      if (!statusObj.template) {
        statusObj.template = (h: any, props: any) => {
          const flowStatusData = getListName(flowStatusList.value, props.row.flowStatus, 'value', 'label')
          return h('div', {}, flowStatusData)
        }
      }
      return copyTableHeader
    } else if (isMyFilesDetail.value && !isMarket.value) {
      return myEleSignTableHeader.value
    } else {
      return marketMyEleSignTableHeader.value
    }
  })

  const statusSelectList = computed(() => {
    if (isSignFilesDetail.value) {
      return flowStatusList.value
    } else if (isCancelFilesDetail.value) {
      return cancelFlowStatusList.value
    } else {
      return myFlowStatusList.value
    }
  })

  const data = ref<any[]>([])

  // 搜索
  const advanceParams = ref<AdvanceParams>()
  const flowStatusListParams = ref([])
  const nodeStatusListParams = ref('')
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
        loading.value = false
        reject(false)
        return
      }
      let ajaxParams: Record<string, any> = {}
      const criterias = advanceParams.value?.queryCriterias
      if (criterias && criterias.length > 0) {
        criterias.forEach((item: any) => {
          if (userType.value === 'isClassifyAdmin' && item.property === 'belongMarketClassify') {
            item.value = belongMarketClassifyOptions.value[0].value
          }
          if (item.property === 'initiationDt' && item.value) {
            ajaxParams.startTime = item.value[0]
            ajaxParams.endTime = item.value[1] + 24 * 60 * 60 * 1000 - 1
          } else {
            ajaxParams[item.property] = item.value
          }
          ajaxParams[item.property] = item.value
        })
      }
      ajaxParams.orderDescs = [
        {
          col: 'last_update_dt',
          desc: true,
        },
      ]
      if (isMyFilesDetail.value && !isMarket.value) {
        ajaxParams.accountNo = userInfo?.account
      }
      ajaxParams.sendStatusList = ['SUCCESS']
      if (isCancelFilesDetail.value) {
        ajaxParams.isCancelFlow = 1
      } else if (isSignFilesDetail.value) {
        ajaxParams.isCancelFlow = 0
      }
      delete ajaxParams.flowStatusList
      if (flowStatusListParams.value) {
        ajaxParams.flowStatusList = flowStatusListParams.value
      }
      if (nodeStatusListParams.value) {
        ajaxParams.nodeStatusList = nodeStatusListParams.value
      }
      if (isMyFilesDetail.value) {
        if (['NOT_PROCESS', 'PROCESSED'].includes(nodeStatusListParams.value)) {
          ajaxParams.nodeStatusList = [ajaxParams.nodeStatusList]
        } else if (['CANCEL', 'FREEZE', 'REJECT', 'EXPIRED'].includes(ajaxParams.nodeStatusList)) {
          ajaxParams.flowStatusList = [ajaxParams.nodeStatusList]
          ajaxParams.nodeStatusList = []
        }
      } else {
        delete ajaxParams.nodeStatusList
      }
      if (isMarket.value) {
        ajaxParams.orgNo = userInfo?.attributes.departmentNo
        ajaxParams.positionId = userInfo?.attributes.positionId
      }
      resolve({
        ...unref(ajaxParams),
        ...unref(pagination),
      })
    })
  }
  async function getRecords() {
    loading.value = true
    const params = await handleParams()
    let ajaxFn = fetchEleSignManageRecords
    if (isMyFilesDetail.value) {
      ajaxFn = fetchEleSignManageRecordsByAuth
    }
    const res = await ajaxFn(params).finally(() => {
      loading.value = false
    })
    if (res.status) {
      data.value = res.data.records
      total.value = res.data.total
      getNodeStatusCountObj(params)
    }
  }
  async function getNodeStatusCountObj(params: any) {
    const ajaxParams = params
    if (ajaxParams.nodeStatusList) {
      ajaxParams.nodeStatusList = []
    }
    ajaxParams.flowStatusList = []
    let ajaxFn = instanceCount
    if (isMyFilesDetail.value) {
      ajaxFn = instanceCountByAuth
    }
    const res = (await ajaxFn(ajaxParams)) as unknown as { status: boolean; data: CountData }
    if (res.status) {
      searchQtyObj.value.ALL = res.data.allNum
      searchQtyObj.value.SIGNING = res.data.signingNum
      searchQtyObj.value.SIGNED = res.data.signedNum
      searchQtyObj.value.CANCEL = res.data.cancelNum
      searchQtyObj.value.FREEZE = res.data.freezeNum
      searchQtyObj.value.NOT_PROCESS = res.data.nodeNotProcessNum
      searchQtyObj.value.PROCESSED = res.data.nodeProcessedNum
      searchQtyObj.value.REJECT = res.data.rejectNum
      searchQtyObj.value.EXPIRED = res.data.expiredNum
    }
  }
  async function search(params: AdvanceParams, flowStatusList?: any, nodeStatusList?: any) {
    advanceParams.value = params
    flowStatusListParams.value = flowStatusList
    nodeStatusListParams.value = nodeStatusList
    await getRecords()
  }

  async function paginationSearch(currentPage: number, pageSize: number) {
    pagination.pageNo = currentPage
    pagination.pageSize = pageSize
    await getRecords()
  }

  async function listExport() {
    loading.value = true
    const params = await handleParams()
    delete params.pageNo
    delete params.pageSize
    let ajaxFn = instanceExport
    if (isCancelFilesDetail.value) {
      ajaxFn = cancelExport
    }
    if (isMyFilesDetail.value) {
      ajaxFn = instanceExportByAuth
    }
    const res = await ajaxFn(params)
    loading.value = false
    if (res) {
      let folderName = '签署文档导出明细'
      if (isCancelFilesDetail.value) {
        folderName = '作废文档导出明细'
      } else if (isMyFilesDetail.value) {
        folderName = '我的签署文档导出明细'
      }
      folderName += `(${dayjs(Date.now()).format('YYYY-MM-DD')})`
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
    statusSelectList,
    searchQtyObj,
    isMyFilesDetail,
    isSignFilesDetail,
    isCancelFilesDetail,
    myFlowStatusList,
    isMarket,
    search,
    paginationSearch,
    listExport,
  }
}
