import type { AdvanceParams, OpColumnProps } from '@oppein/vue-component-plus'
import dayjs from 'dayjs'
import { reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchCustomerFollowListRecords } from '../api'
import { followType, investmentChannels, sourceChannels } from '/@/views/groupInvestment/intentionCustomerManage/constract/dic'

export function useCustomerFollowListTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}_CustomerFollowListTable`
  const header = ref<OpColumnProps<any>[]>([
    {
      type: 'index',
      label: '序号',
      width: 80,
      prop: 'index',
    },
    {
      prop: 'customerName',
      label: '客户姓名',
      width: 150,
    },
    {
      prop: 'customerMobile',
      label: '客户手机号码',
      width: 150,
    },
    {
      prop: 'staffName',
      label: '招商专员姓名',
      width: 150,
    },
    {
      prop: 'staffNo',
      label: '招商专员工号',
      width: 150,
    },
    {
      prop: 'type',
      label: '跟进形式',
      width: 150,
      template: (h: any, props: any) => {
        const peek = followType.find((item) => item.value == props.row.type)
        return h('span', peek ? peek.label : '')
      },
    },
    {
      prop: 'followDt',
      label: '跟进日期',
      type: 'date',
      width: 150,
    },
    {
      prop: 'situationDesc',
      label: '跟进情况描述',
      width: 150,
    },
    {
      prop: 'nextStep',
      label: '下一步计划',
      width: 150,
    },
    {
      prop: 'nextStepRemindDt',
      label: '下一步跟进计划提醒',
      width: 150,
      template: (h: any, props: any) => {
        return h('span', props.row.nextStepRemindDt && dayjs(props.row.nextStepRemindDt).format('YYYY-MM-DD HH:mm:ss'))
      },
    },
    {
      prop: 'followPersonName',
      label: '跟进人',
      width: 150,
    },
    {
      prop: 'createDt',
      label: '登记跟进时间',
      type: 'date',
      width: 150,
    },
    {
      prop: 'belongMarketClassifyName',
      label: '所属事业部',
      width: 150,
    },
    {
      prop: 'channel',
      label: '招商渠道',
      width: 150,
      template: (h: any, props: any) => {
        const peek = investmentChannels.find((item) => item.value == props.row.channel)
        return h('span', peek ? peek.label : '')
      },
    },
    {
      prop: 'brandCategoryName',
      label: '品牌-品类',
      width: 150,
    },
    {
      prop: 'province',
      label: '所属省份',
      width: 150,
    },
    {
      prop: 'city',
      label: '所属地级市',
      width: 150,
    },
    {
      prop: 'county',
      label: '所属县级',
      width: 150,
    },
    {
      prop: 'sourceChannel',
      label: '来源渠道',
      width: 150,
      template: (h: any, props: any) => {
        const peek = sourceChannels.find((item) => item.value == props.row.sourceChannel)
        return h('span', peek ? peek.label : '')
      },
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
    return {
      ...unref(advanceParams),
      ...unref(pagination),
    }
  }
  async function getRecords() {
    loading.value = true
    const params = handleParams()
    const res = await fetchCustomerFollowListRecords(params).finally(() => {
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
