import type { AdvanceParams } from '@oppein/vue-component-plus'
import dayjs from 'dayjs'
import { saveAs } from 'file-saver'
import { reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { useSignFilesDeliverDetailForm } from '../../signFilesDeliverDetail/composables'
import { fetchSignFilesDeliverDetailRecords, notAuthExport } from '../api'
import { useUserStore } from '/@/store/modules/user.ts'
import useClassifyData from '/@/views/elesignature/hooks/classifyData'
import useElesignData from '/@/views/elesignature/hooks/elesignData'

export function useSignFilesDeliverDetailTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}_SignFilesDeliverDetailTable`
  const { userType } = useClassifyData()
  const { userInfo } = useUserStore()
  const { belongMarketClassifyOptions, modelKey, statusOptions, isMarket, getFlowCenterParams, getUserClassifyData } =
    useSignFilesDeliverDetailForm()
  const { templateTypeList, flowStatusOptions, getListName } = useElesignData()
  const header = ref<any[]>([
    {
      label: '序号',
      width: 80,
      type: 'index',
    },
    {
      label: '流程编号',
      prop: 'id',
      width: 180,
    },
    {
      label: '标题',
      prop: 'name',
      width: 230,
    },
    {
      label: '商场组织编码',
      prop: 'dyfo_elec_data_apply.zzbm',
      width: 150,
    },
    {
      label: '商场名称',
      prop: 'dyfo_elec_data_apply.scmc',
      width: 150,
    },
    {
      label: '所属事业部',
      prop: 'dyfo_elec_data_apply.scsssyxmc',
      width: 170,
    },
    {
      label: '所属线别',
      prop: 'dyfo_elec_data_apply.ssxb',
      width: 150,
    },
    {
      label: '市场级别',
      prop: 'dyfo_elec_data_apply.scjb',
      width: 150,
    },
    {
      label: '所属经销部',
      prop: 'dyfo_elec_data_apply.ssjxb',
      width: 170,
    },
    {
      label: '资料类型',
      prop: 'dyfo_elec_data_apply.zllx',
      width: 130,
      format: {
        type: 'DICT',
        enumFormat: templateTypeList.value
          .filter((x) => x.value != 'PROMISE')
          .map((x) => {
            return {
              key: x.value,
              value: x.label,
            }
          }),
      },
      template: (h: any, props: any) => {
        const typeData = getListName(
          templateTypeList.value.filter((x) => x.value != 'PROMISE'),
          props.row.dyfo_elec_data_apply.zllx,
          'value',
          'label'
        )
        return h('div', {}, typeData)
      },
    },
    {
      label: '状态',
      prop: 'status',
      width: 130,
      template: (h: any, props: any) => {
        const statusData = getListName(flowStatusOptions.value, props.row.status, 'value', 'label')
        return h('div', {}, statusData)
      },
    },
    {
      label: '当前节点',
      prop: 'groupTaskAliasName',
      width: 130,
    },
    {
      label: '当前处理人',
      prop: 'groupUserName',
      width: 170,
    },
    {
      label: '关联资料发布名称',
      prop: 'dyfo_elec_data_apply.glqszlfbmc',
      width: 170,
    },
    {
      label: '关联资料发布 ID',
      prop: 'dyfo_elec_data_apply.glqszlfbid',
      width: 180,
    },
    {
      label: '申请时间',
      prop: 'startTime',
      width: 200,
      type: 'date',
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
      if ((!userType.value || belongMarketClassifyOptions.value.length === 0) && !isMarket.value) {
        reject(false)
        return
      }
      let ajaxParams: Record<string, any> = {
        in: {},
      }
      const criterias = advanceParams.value?.queryCriterias
      if (criterias && criterias.length > 0) {
        criterias.forEach((item: any) => {
          if (userType.value === 'isClassifyAdmin' && item.property === 'belongMarketClassify') {
            item.value = belongMarketClassifyOptions.value[0].value
          }
          if (item.property === 'belongMarketClassify' && item.value) {
            ajaxParams.scsssyx = item.value
          }
          if (item.property === 'type' && item.value) {
            ajaxParams.zllx = item.value
          }
          if (item.property === 'glqszlfbid' && item.value) {
            ajaxParams.glqszlfbid = item.value
          }
        })
      }
      ajaxParams.eq = {}
      const params: Record<string, any> = {
        rolePlatformType: 'ASSP',
        processInstanceParam: {
          modelKey: {
            value: [modelKey.value],
            queryType: 'IN',
          },
        },
        formTableParam: [getFlowCenterParams('dyfo_elec_data_apply', ajaxParams)],
      }
      if (criterias && criterias.length > 0) {
        criterias.forEach((item: any) => {
          if (item.property === 'status' && item.value) {
            params.processInstanceParam.status = {
              value: [item.value],
              queryType: 'EQ',
            }
          } else {
            params.processInstanceParam.status = {
              value: statusOptions.value.map((x: any) => x.value),
              queryType: 'IN',
            }
          }
          if (item.property === 'startDt' && item.value && item.value.length == 2) {
            params.processInstanceParam.startTime = {
              value: [item.value[0], item.value[1] + 24 * 60 * 60 * 1000 - 1],
              queryType: 'BETWEEN',
            }
          }
          if (item.property === 'node' && item.value) {
            params.processInstanceParam.groupNodeId = {
              value: [item.value],
              queryType: 'EQ',
            }
          }
          if (item.property === 'id' && item.value) {
            params.processInstanceParam.id = {
              value: [item.value],
              queryType: 'EQ',
            }
          }
          if (item.property === 'keyword' && item.value) {
            params.processInstanceParam.name = {
              value: [item.value],
              queryType: 'LIKE',
            }
          }
        })
      }
      if (isMarket.value) {
        params.processInstanceParam.starterUserId = {
          value: [userInfo?.userId],
          queryType: 'EQ',
        }
      }
      resolve({
        ...unref(params),
        ...unref(pagination),
      })
    })
  }
  async function getRecords() {
    const params = await handleParams()
    loading.value = true
    const res = await fetchSignFilesDeliverDetailRecords(params).finally(() => {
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
    let params = await handleParams()
    loading.value = true
    delete params.pageNo
    delete params.pageSize
    params.exportFileName = '资料申请明细'
    let copyTableHeader = JSON.parse(JSON.stringify(header.value))
    copyTableHeader.shift()
    copyTableHeader = copyTableHeader.map((x: any) => {
      return {
        headerName: x.label,
        field: x.prop,
        width: x.width,
        type: x.type,
        format: x.format,
      }
    })
    params.exportSheets = [
      {
        sheetName: '资料申请明细',
        headers: copyTableHeader,
      },
    ]
    const res = await notAuthExport(params)
    loading.value = false
    if (res) {
      let folderName = '资料申请明细'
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
    search,
    paginationSearch,
    listExport,
  }
}
