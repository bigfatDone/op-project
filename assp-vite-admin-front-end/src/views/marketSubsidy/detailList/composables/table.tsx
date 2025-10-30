import type { AdvanceParams } from '@oppein/vue-component-plus'
import { reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '~/src/store/modules/user'
import type { FlowSearchParams, MongoDbParam, ProcessInstanceParam } from '~/src/utils/flowCenterQuery'
import { getFlowCenterParams } from '~/src/utils/flowCenterQuery'
import { useSystemSelect } from '../../composables/index'
import type { FlowRelativeSelection } from '../../composables/types'
import { BPM_STATUS_OPTIONS, FLOW_CENTER_STATUS } from '../../contract'
import * as subsidyMarket from '/@/api/marketSubsidy'

export function useMarketSubsidyDetailListTable() {
  const { getUserId, getAccount } = useUserStore()
  const { classifyList } = useSystemSelect()

  const route = useRoute()
  const tableId = `${String(route.name)}_Table`
  const header = ref([
    {
      label: '标题',
      prop: 'name',
      width: 300,
    },
    {
      label: '流程编号',
      prop: 'id',
      width: 200,
    },
    {
      label: '审核状态',
      prop: 'status',
      width: 120,
      template: (h: any, props: any) => {
        // @ts-ignore
        return h('span', FLOW_CENTER_STATUS[props.row.status])
      },
    },
    {
      label: '申请商场',
      prop: 'dyfo_ad_subsidy_assp_ba.org_name',
      width: 120,
    },
    {
      label: '商场组织编码',
      prop: 'dyfo_ad_subsidy_assp_ba.shop_no',
      width: 120,
    },
    {
      label: '店面名称',
      prop: 'dyfo_ad_subsidy_assp_ba.shop_name',
      width: 120,
    },
    {
      label: '店面编码',
      prop: 'dyfo_ad_subsidy_assp_ba.shop_code',
      width: 120,
    },
    {
      label: '所属事业部',
      prop: 'dyfo_ad_subsidy_assp_ba.belong_classify_type_name',
      width: 120,
    },
    {
      label: '所属线别',
      prop: 'dyfo_ad_subsidy_assp_ba.belong_classify',
      width: 120,
    },
    {
      label: '关联活动',
      prop: 'dyfo_ad_subsidy_assp_ba.activity_name',
      width: 200,
    },
    {
      label: '当前处理人',
      prop: 'groupUserName',
      width: 200,
    },
    {
      label: '填报提交时间',
      prop: 'startTime',
      type: 'date',
      width: 200,
    },
    {
      label: '当前节点',
      prop: 'groupTaskName',
      width: 200,
    },
    {
      label: 'bpm创建',
      prop: 'dyfo_subsidy_bpm.bpmStatus',
      template: (h: any, props: any) => {
        const label = BPM_STATUS_OPTIONS.find((item) => item.value === props.row.dyfo_subsidy_bpm?.bpmStatus)?.label
        return h('span', label || ' - ')
      },
      width: 200,
    },
  ])

  const data = ref<any[]>([])

  // 搜索
  const advanceParams = ref<AdvanceParams>()
  const flowParams = ref<FlowRelativeSelection>()
  const pagination = reactive({
    pageNo: 1,
    pageSize: 20,
  })
  const total = ref(0)
  const loading = ref(false)

  // bpm我经办的
  const bpmMyHandle = ref(false)
  // 批量操作
  const batchOperation = ref(false)

  // 搜索
  function handleParams() {
    const params: MongoDbParam & { tyBt: boolean } = {
      ...unref(pagination),
      tyBt: false,
    }

    // 处理工作流相关参数
    const baSearchParams: FlowSearchParams = {}
    const bpmSearchParams: FlowSearchParams = {}
    const processInstanceParam: ProcessInstanceParam = {}
    if (route.query.activeId) {
      baSearchParams.activity_id = route.query.activeId as string
    }
    // 处理表单相关参数
    // 1、选择了事业线就用事业线code搜索
    // 2、没有选择事业线则用事业线选项的全部code搜索
    if (flowParams.value?.businessOnlineId) {
      baSearchParams.belong_classify_type = flowParams.value.businessOnlineId
    } else {
      baSearchParams.belong_classify_type = classifyList.value.map((item) => item.value) as string[]
    }

    if (flowParams.value?.businessType) {
      baSearchParams.eq = {}
      baSearchParams.eq.business_type_code = `${flowParams.value.businessType}`
    }
    if (flowParams.value?.year) {
      baSearchParams.business_year = flowParams.value.year
    }

    if (flowParams.value?.modelKey) {
      processInstanceParam.modelKey = {
        value: flowParams.value.modelKey,
        queryType: 'IN',
      }
    }

    // 处理高级搜索参数
    processInstanceParam.status = {
      value: Object.keys(FLOW_CENTER_STATUS).map((key) => key),
      queryType: 'IN',
    }

    if (advanceParams.value?.queryCriterias) {
      advanceParams.value.queryCriterias.forEach((item) => {
        if (!item.value) return
        switch (item.property) {
          case 'shop_code':
          case 'shop_name': {
            baSearchParams[item.property] = item.value

            break
          }
          case 'bpmStatus': {
            bpmSearchParams[item.property] = item.value

            break
          }
          case 'status': {
            processInstanceParam.status = {
              value: [item.value],
              queryType: 'EQ',
            }

            break
          }
          case 'id': {
            processInstanceParam.id = {
              value: [item.value],
              queryType: 'EQ',
            }

            break
          }
          case 'name': {
            processInstanceParam.name = {
              value: [item.value],
              queryType: 'LIKE',
            }
            break
          }
          // No default
        }
      })
    }

    // 批量操作搜索
    if (batchOperation.value && getUserId) {
      processInstanceParam.groupUserId = {
        value: [getUserId],
        queryType: 'EQ',
      }
      // TODO: 这里暂时先限制财务审批和事业部负责人批准可以批量操作
      processInstanceParam.groupTaskName = {
        value: ['财务审批', '财务审核', '事业部负责人批准'],
        queryType: 'IN',
      }
    }

    params.formTableParam = []

    // 我的bpm经办
    if (bpmMyHandle.value && getAccount) {
      if (['4', '6', '11', '12'].includes(String(flowParams.value?.businessType))) {
        bpmSearchParams.applyPersonNo = getAccount
      } else if (['9', '13'].includes(String(flowParams.value?.businessType))) {
        params.formTableParam.push(
          getFlowCenterParams('dyfo_subsidy_bpm_item', {
            applyPersonNo: getAccount,
          })
        )
      }
    }
    params.formTableParam.push(getFlowCenterParams('dyfo_ad_subsidy_assp_ba', baSearchParams))
    if (Object.values(bpmSearchParams).length > 0) {
      params.formTableParam.push(getFlowCenterParams('dyfo_subsidy_bpm', bpmSearchParams))
    }
    params.processInstanceParam = processInstanceParam

    return params
  }
  async function getRecords() {
    loading.value = true
    const params = handleParams()
    const res = await subsidyMarket.fetchMarketSubsidyDetailListRecords(params).finally(() => {
      loading.value = false
    })
    if (res.status) {
      data.value = res.data.records
      total.value = res.data.total
    }
  }
  async function search(params: AdvanceParams, subsidyParams: FlowRelativeSelection) {
    flowParams.value = subsidyParams
    advanceParams.value = params
    await getRecords()
  }

  async function paginationSearch(currentPage: number, pageSize: number) {
    pagination.pageNo = currentPage
    pagination.pageSize = pageSize
    await getRecords()
  }

  watch(batchOperation, () => {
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

    bpmMyHandle,
    batchOperation,
  }
}
