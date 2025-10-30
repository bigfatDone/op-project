import { reactive, ref, unref } from 'vue'
import type { AdvanceParams } from '@oppein/vue-component-plus'
import { smartQueryToObj } from '@oppein/vue-component-plus'
import { useRoute } from 'vue-router'
import { fetchStoreStoreFlowTaskRecords } from '../api'
import dayjs from 'dayjs'
import { useUserStore } from '/@/store/modules/user.ts'

export function useStoreStoreFlowTaskTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}_StoreStoreFlowTaskTable`
  const header = ref([
    {
      label: '标题',
      property: 'name',
      width: 460,
    },
    {
      label: '流程编码',
      property: 'id',
      width: 220,
    },
    {
      label: '店面编码',
      property: 'shop_no',
      width: 120,
    },
    {
      label: '店面名称',
      property: 'shop_name',
      width: 120,
    },
    {
      label: '商场名称',
      property: 'org_no',
      width: 180,
    },
    {
      label: '商场名称',
      property: 'org_name',
      width: 120,
    },
    {
      label: '流程状态',
      property: 'status_name',
      width: 120,
    },
    {
      label: '所属营销线',
      property: 'belong_market_classify_name',
      width: 200,
    },
    {
      label: '所属经销部',
      property: 'belong_classify_sales_name',
      width: 200,
    },
    {
      label: '所属线别',
      property: 'belong_classify_name',
      width: 120,
    },
    {
      label: '市场级别',
      property: 'market_rank',
      width: 120,
    },
    {
      label: '当前节点',
      property: 'groupTaskName',
      width: 120,
    },
    {
      label: '当前节点审核人',
      property: 'groupUserName',
      width: 180,
    },
    {
      label: '申请人',
      property: 'starterUserName',
      width: 120,
    },
    {
      label: '申请时间',
      property: 'startTime',
      width: 180,
      type: 'date',
    },
  ])
  const { userInfo } = useUserStore()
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
  // 是否在外部嵌入页面
  const isExternal = computed(() => {
    return route.path.includes('external')
  })

  function getParams() {
    const _params = handleParams()
    const params = smartQueryToObj(_params as any)
    return {
      processInstanceParam: {
        status: {
          value: params.status ? [params.status] : [],
          queryType: 'IN',
        },
        name: {
          value: params.name ? [params.name] : [],
          queryType: 'LIKE',
        },
        id: {
          value: params.id && typeof params.id === 'string' ? params.id.split(',') : [],
          queryType: 'IN',
        },
        starterUserId: {
          value: isExternal.value ? [userInfo && userInfo.id] : [],
          queryType: 'EQ',
        },
        startTime: {
          value:
            params.startTime && Array.isArray(params.startTime) && params.startTime.length > 0
              ? [dayjs(params.startTime[0]).startOf('day').valueOf(), dayjs(params.startTime[1]).endOf('day').valueOf()]
              : [],
          queryType: 'BETWEEN',
        },
      },
      formTableParam: [
        {
          formTableName: 'dyfo_shop_process_info',
          selectFieldList: [
            {
              fieldName: 'belong_market_classify',
              value: params.belong_market_classify ? [params.belong_market_classify] : [],
              queryType: 'IN',
            },
            {
              queryType: 'IN',
              fieldName: 'process_type',
              value: params.processType ? [params.processType] : [],
            },
          ],
        },
      ],
      pageNo: _params.pageNo,
      pageSize: _params.pageSize,
    }
  }
  async function getRecords() {
    loading.value = true
    const params = getParams()
    const res = await fetchStoreStoreFlowTaskRecords(params).finally(() => {
      loading.value = false
    })
    if (res.status) {
      data.value = res.data.records.map((item) => {
        return {
          ...item,
          ...item.dyfo_shop_process_info,
          id: `${item.id}`,
        }
      })
      total.value = res.data.total
    }
  }
  function search(params: AdvanceParams) {
    advanceParams.value = params
    getRecords()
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
    getParams,
  }
}
