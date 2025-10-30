<script setup lang="ts">
import { useAdaptHeight, useDictData } from '@oppein-component-plus/hooks'
import { dateFilter } from '@oppein-component-plus/utils'
import { openMTDSOrderLink } from '../utils'
import OrderItem from './OrderItem.vue'
import SubOrderItem from './SubOrderItem.vue'
import {
  type ProductionOrder,
  getChatAIList,
  getDetailInfoList,
  getFactoryExpectedDeliveryDate,
  getLogistics,
  getOrderDetail,
  getUnshippedLogistics,
} from '/@/api/productionOrder.ts'
import { formatDate } from '/@/utils/time.ts'

defineOptions({
  name: 'OrderDetail',
})

interface BaseInfo {
  name: string
  key: string
}
const props = defineProps({
  order: {
    type: Object as PropType<ProductionOrder>,
    default: () => ({}),
  },
})
const activeName = ref('base')
const productionOrderId = ref(null)
const loading = ref<boolean>(false)
const detail = ref<any>({})
const orderDetail = ref<any>({})
const planTime = ref<string>('')

// 设置高度
const orderInfoTabs = ref()
const { adaptHeight } = useAdaptHeight(orderInfoTabs as any, 80)
const tableHeight = computed(() => {
  const heightNum = adaptHeight.value.replace('px', '')
  return heightNum - 100
})

const baseInfoList = ref<BaseInfo[]>([
  { name: '订单自编号', key: 'OrderSelfNum' },
  { name: '订单类型', key: 'OrderType' },
  { name: '订单类别', key: 'OrderCategory' },
  { name: '商场名称', key: 'DealerName' },
  { name: '商场编号', key: 'DealerCode' },
  { name: '客户姓名', key: 'CusName' },
  { name: '客户电话', key: 'CusPhone' },
  { name: '客户地址', key: 'CustomAddress' },
  { name: '品牌', key: 'BrandName' },
  { name: '品类', key: 'BuName' },
  { name: '二级品类', key: 'SecondaryCategory' },
  { name: '期望交期', key: 'ReqDate' },
  { name: '工厂交货期', key: 'DueDate' },
  { name: '预计完工时间', key: 'PlanTime' },
  { name: '生产车间', key: 'WorkshopName' },
])

/**************** 生产进度 *****************/
const SCSInfo = ref<any>([])

/*************** 物流信息 *****************/
const logisticsLoading = ref(false)
const logisticsData = ref<any>([])
const unshippedLogisticsData = ref<any>({
  customissionProductItems: [],
  standardProductItems: [],
})
const paginationLogistics = reactive({
  pageSizes: [10, 20, 30, 50],
  pageSize: 10,
  pageNo: 1,
  total: 0,
})
// 指定页码
function onCurrentChangeLogistics(page: number) {
  paginationLogistics.pageNo = page
  getLogisticsData()
}

// 切换每页显示条数
function onPageSizeChangeLogistics(size: number) {
  paginationLogistics.pageSize = size
  getLogisticsData()
}

// mtds物流接口获取信息
async function getLogisticsData() {
  logisticsLoading.value = true
  const { status, data } = await getLogistics({
    pageNo: paginationLogistics.pageNo,
    pageSize: paginationLogistics.pageSize,
    productionOrderId: productionOrderId.value,
    scenarioFlag: 'productionOrderLogisticsDeliveredQueryPageOrder',
  }).finally(() => (logisticsLoading.value = false))
  if (status) {
    logisticsData.value = data.records
    paginationLogistics.total = data.total
  }
}

async function getUnshippedLogisticsData() {
  const { status, data } = await getUnshippedLogistics({
    productionOrderId: productionOrderId.value,
  })
  if (status) {
    data.data.customissionProductItems = data.data.customissionProductItems.map((item: any) => {
      return {
        name: `${item.secondPackName}-${item.thirdPackName}`,
        status: item.status,
        ...item,
      }
    })
    data.data.standardProductItems = data.data.standardProductItems.map((item: any) => {
      return {
        name: `${item.productName}`,
        status: item.status,
        ...item,
      }
    })
    unshippedLogisticsData.value = data.data
  }
}
const hasUnshipped = computed(() => {
  return unshippedLogisticsData.value.customissionProductItems.length > 0 || unshippedLogisticsData.value.standardProductItems.length > 0
})

// 调用mtds接口获取物流信息
async function getChatAIListData() {
  loading.value = true
  const { status, data } = await getChatAIList({
    pageNo: 1,
    pageSize: 10,
    productionOrderContractNo: props.order.productionOrderContractNo,
    orderCategoryInclude: ['GCD', 'LSD', 'WMD'],
    // productionOrderContractNo: 'OPLPC测试商场YXXF241100002FA1-1',
  })
  if (status && data && data.records && data.records.length > 0) {
    productionOrderId.value = data.records[0].id
    orderDetail.value = data.records[0]
    getLogisticsData()
    getDetailInfoListByMTDS()
    getUnshippedLogisticsData()
  }
}

/************* 订单详细进度 ****************/
const scheduleLoading = ref(false)
const { getDictData, returnDictData } = useDictData(['ROOT_MTDS_pro_order_status'])
const { ROOT_MTDS_pro_order_status } = returnDictData()
const mscsOrderSchedule = ref<any>([])
const paginationDetail = reactive({
  pageSizes: [10, 20, 30, 50],
  pageSize: 10,
  pageNo: 1,
  total: 0,
})
// 切换每页显示条数
function onPageSizeChangeDetail(size: number) {
  paginationDetail.pageSize = size
  getDetailInfoListByMTDS()
}
// 指定页码
function onCurrentChangeDetail(page: number) {
  paginationDetail.pageNo = page
  getDetailInfoListByMTDS()
}
async function getDetailInfoListByMTDS() {
  scheduleLoading.value = true
  const { status, data } = await getDetailInfoList(
    {
      pageNo: paginationDetail.pageNo,
      pageSize: paginationDetail.pageSize,
      businessId: productionOrderId.value,
    },
    orderDetail.value.orderCategory
  ).finally(() => (scheduleLoading.value = false))
  if (status) {
    await getDictData()
    mscsOrderSchedule.value = data.records.map((item: any) => {
      const label = ROOT_MTDS_pro_order_status.value.find((dict) => dict.value === item.orderStatus)?.label
      return {
        ProcessName: item.name,
        Content: item.content,
        OperateTime: dateFilter(item.operateDt),
        Operator: item.operator,
        BusinessStatusName: label,
        // SourceSystem: item.sourceSystem,
      }
    })
    paginationDetail.total = data.total
  }
}

/************* 订单基本信息 ***************/
// 欠物料信息
const lackMaterialRemark = ref('')
async function getDetail() {
  loading.value = true
  const { status, data } = await getOrderDetail({ productionOrderContractNo: props.order.productionOrderContractNo }).finally(
    () => (loading.value = false)
  )
  if (status) {
    detail.value = data
    detail.value.ReqDate = dateFilter(new Date(detail.value.ReqDate).getTime().toString(), 'YYYY-MM-DD')
    detail.value.DueDate = dateFilter(new Date(detail.value.DueDate).getTime().toString(), 'YYYY-MM-DD')
    SCSInfo.value = detail.value.SCSInfo
    lackMaterialRemark.value = detail.value.lackMaterialRemark.lackMaterialRemarkList
    paginationDetail.total = detail.value.mscsOrderSchedule.length
    onCurrentChangeDetail(1)
  }
}

// 获取预计完工时间
async function getPlanTime() {
  const res = await getFactoryExpectedDeliveryDate(props.order.productionOrderContractNo)
  if (res && res.length > 0) {
    planTime.value = res[0].planEndDate
    if (planTime.value) {
      detail.value.PlanTime = dateFilter(new Date(planTime.value).getTime().toString(), 'YYYY-MM-DD')
    }
  }
}
watch(
  () => props.order,
  (newVal) => {
    if (newVal.productionOrderContractNo) {
      paginationDetail.pageNo = 1
      paginationLogistics.pageNo = 1
      getDetail()
      getChatAIListData()
      getPlanTime()
    }
  },
  {
    immediate: true,
    deep: true,
  }
)
</script>

<template>
  <div v-loading="loading">
    <order-item
      v-if="props.order.productionOrderContractNo"
      :mscs-order-schedule="detail.mscsOrderSchedule"
      :order="props.order"
      :plan-time="planTime"
      @order-select="openMTDSOrderLink($event.productionOrderContractNo)"
    />
    <el-tabs ref="orderInfoTabs" v-model="activeName" class="demo-tabs mt-8" :style="{ height: adaptHeight }">
      <el-tab-pane label="基本信息" name="base">
        <div class="py-3 px-5">
          <div v-for="item in baseInfoList" :key="item.key" class="flex pb-4">
            <div class="w-[100px] text-left text-slate-500 dark:text-slate-400">{{ item.name }}</div>
            <div class="ml-2 font-medium text-slate-700 w-[90%] dark:text-slate-300">{{ detail[item.key] }}</div>
          </div>
          <div v-if="lackMaterialRemark" class="flex pb-4">
            <div class="w-[100px] text-left text-slate-500 dark:text-slate-400">欠料信息</div>
            <div class="ml-2 font-medium text-slate-700 w-[90%] dark:text-slate-300">{{ lackMaterialRemark }}</div>
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane label="生产进度" name="production">
        <div v-for="orderItem in SCSInfo" :key="orderItem.code">
          <sub-order-item :order="orderItem" />
        </div>
      </el-tab-pane>
      <el-tab-pane label="物流进度" name="logistics">
        <el-row :gutter="10">
          <el-col :span="hasUnshipped ? 20 : 24">
            <el-table v-loading="logisticsLoading" border :data="logisticsData" :height="tableHeight" style="width: 100%">
              <el-table-column label="二级品类名称" prop="secondPackName" />
              <el-table-column label="三级品类名称" prop="thirdPackName" />
              <el-table-column label="发货仓" prop="warehouseName" />
              <el-table-column label="货运商" prop="carrierName" />
              <el-table-column label="货运回执号" prop="shipReturnNum" width="180" />
              <el-table-column label="发货时间" prop="shipDate" width="180">
                <template #default="scope">
                  <span>{{ formatDate(scope.row.shipDate) }}</span>
                </template>
              </el-table-column>
              <el-table-column label="状态" prop="status" />
              <el-table-column label="包条码" prop="barCode" width="180" />
            </el-table>
            <el-pagination
              v-model:current-page="paginationLogistics.pageNo"
              v-model:page-size="paginationLogistics.pageSize"
              layout="total,prev,pager,next"
              :pager-count="5"
              :total="paginationLogistics.total"
              @current-change="onCurrentChangeLogistics"
              @size-change="onPageSizeChangeLogistics"
            />
          </el-col>
          <el-col v-if="hasUnshipped" :span="4">
            <el-row class="font-600 mb-2">未发货明细</el-row>
            <el-table border class="mb-2" :data="unshippedLogisticsData.customissionProductItems" style="width: 100%">
              <el-table-column label="定制品" prop="name" />
              <el-table-column label="状态" prop="status" />
            </el-table>
            <el-table border :data="unshippedLogisticsData.standardProductItems" style="width: 100%">
              <el-table-column label="标准品" prop="name" />
              <el-table-column label="状态" prop="status" />
            </el-table>
          </el-col>
        </el-row>
      </el-tab-pane>
      <el-tab-pane label="详细进度" name="detail">
        <el-table v-loading="scheduleLoading" border :data="mscsOrderSchedule" :height="tableHeight" style="width: 100%">
          <el-table-column label="进度名称" prop="ProcessName" />
          <el-table-column label="消息文本" :min-width="300" prop="Content" />
          <el-table-column label="操作时间" prop="OperateTime" />
          <el-table-column label="操作人" prop="Operator" />
          <el-table-column label="订单状态" prop="BusinessStatusName" />
          <!-- <el-table-column label="来源系统" prop="SourceSystem" /> -->
        </el-table>
        <el-pagination
          v-model:current-page="paginationDetail.pageNo"
          v-model:page-size="paginationDetail.pageSize"
          layout="total,prev,pager,next"
          :pager-count="5"
          :total="paginationDetail.total"
          @current-change="onCurrentChangeDetail"
          @size-change="onPageSizeChangeDetail"
        />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
