<script setup lang="ts">
import { openMTDSOrderLink } from '../utils'
import type { ProductionOrder } from '/@/api/productionOrder.ts'
import { formatDate } from '/@/utils/time.ts'

defineOptions({
  name: 'OrderItem',
})

interface OrderStatus {
  name: string
  time: string
}
interface FlowStatus {
  status: string
  icon: string
  color: string
  bg: string
}
const props = defineProps({
  order: {
    type: Object as PropType<ProductionOrder>,
    default: () => ({}),
  },
  mscsOrderSchedule: {
    type: Array,
    default: () => [],
  },
  planTime: {
    type: String,
    default: '',
  },
})
const newTimeIndex: Ref<number | null> = ref(null)
const portionTime: Ref<string | null> = ref(null)
const emit = defineEmits(['orderSelect'])
const orderStatus = ref<OrderStatus[]>([
  {
    name: '接单',
    time: 'uploadTime',
  },
  {
    name: '技术审核',
    time: 'technicalReviewDate',
  },
  {
    name: '价格审核',
    time: 'priceReviewDate',
  },
  {
    name: '已排期',
    time: 'apSchedulingDate',
  },
  {
    name: '已排AS',
    time: 'asSchedulingDate',
  },
  {
    name: '已入库',
    time: 'stockInTime',
  },
  {
    name: '已发货',
    time: 'shipmentTime',
  },
])
const flowStatus = ref<FlowStatus[]>([
  {
    status: '未开始',
    icon: 'circle-line',
    color: 'text-[#C2C2BC]',
    bg: 'bg-[#C2C2BC]',
  },
  {
    status: '进行中',
    icon: 'circle-line',
    color: 'text-[#C2C2BC]',
    bg: 'bg-[#C2C2BC]',
  },
  {
    status: '完成',
    icon: 'checkbox-circle-line',
    color: 'text-[var(--el-color-primary)]',
    bg: 'bg-[var(--el-color-primary)]',
  },
])
watch(
  () => props.order,
  (value) => {
    let newTime = 0
    newTimeIndex.value = null
    orderStatus.value.forEach((item, index) => {
      if (value[item.time] > newTime) {
        newTime = value[item.time]
        newTimeIndex.value = index
      }
    })
  },
  { immediate: true, deep: true }
)
watch(
  [() => props.mscsOrderSchedule, () => props.order],
  ([scheduler, order]) => {
    // 如果order传了partialDeliveryTime，并且没有已发货，说明是部分发货
    if (order.partialDeliveryTime && !order.shipmentTime) {
      orderStatus.value[6] = {
        name: '部分发货',
        time: 'portionTime',
      }
      portionTime.value = formatDate(order.partialDeliveryTime)
      return
    }
    // partialDeliveryTime 没有值，就去找工厂开始发货
    if (Array.isArray(scheduler) && scheduler.some((i: any) => i.ProcessName == '工厂开始发货') && order.orderAllStatusName != '已发货') {
      const find: any = scheduler.find((i: any) => i.ProcessName == '工厂开始发货')
      orderStatus.value[6] = {
        name: '部分发货',
        time: 'portionTime',
      }
      portionTime.value = find?.OperateTime
    } else {
      orderStatus.value[6] = {
        name: '已发货',
        time: 'shipmentTime',
      }
      portionTime.value = null
    }
  },
  { immediate: true, deep: true }
)
function getFlowStatus(type: string, index: number) {
  let peek: any = {}
  if (newTimeIndex.value === null) {
    // 没有接单
    if (index === 0) {
      peek = flowStatus.value[1]
    } else {
      peek = flowStatus.value[0]
    }
  } else {
    if (index <= newTimeIndex.value) {
      peek = flowStatus.value[2]
    } else if (index === newTimeIndex.value + 1) {
      peek = flowStatus.value[1]
    } else {
      peek = flowStatus.value[0]
    }
  }
  if (portionTime.value && index == orderStatus.value.length - 1 && ['color', 'icon'].includes(type)) {
    peek = flowStatus.value[2]
  }
  return peek[type]
}
function handleClick() {
  emit('orderSelect', props.order)
  // const searchParams = new URLSearchParams()
  // searchParams.append('Oauth2-AccessToken', getOauth2AccessToken())
  // searchParams.append('search', `searchKeyWord>${props.order.productionOrderContractNo}`)
  // const url = `${import.meta.env.VITE_APP_MTDS2_FRONT}/#/child/microapp-handbill/project-order/all-order?${searchParams.toString()}`
  // window.open(url, '_blank')
}
</script>

<template>
  <el-tooltip content="可点击查看详情" placement="top" :show-after="500">
    <div
      class="rounded-lg border-solid border border-[#e5e5e5] relative mt-4 cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
      @click="handleClick()"
    >
      <div class="absolute py-1.5 bg-[var(--el-color-primary)] w-[90px] text-center text-white rounded-tl-lg rounded-br-lg">
        {{ props.order.category }}
      </div>
      <div class="absolute right-1 top-1">
        <div class="flex items-center gap-2 <md:flex-col">
          <div v-if="props.order.dueDate" class="text-[#9e9e9e] xl:mr-2 md:mr-0">工厂交货期：{{ props.order.dueDate }}</div>
          <el-tooltip v-if="props.planTime" content="AS下发车间生产预计完成日期，入库出库请以实际为准" placement="top">
            <div class="text-[#9e9e9e] xl:mr-2 cursor-help <md:mr-0">预计完工时间：{{ props.planTime }}</div>
          </el-tooltip>
          <el-button
            class="!hidden md:!block"
            size="small"
            type="primary"
            @click.stop="openMTDSOrderLink(props.order.productionOrderContractNo)"
          >
            加急
          </el-button>
        </div>
      </div>
      <div class="text-[var(--el-color-primary)] text-center mt-8 <md:mt-13">
        {{ props.order.productionOrderContractNo }}
      </div>
      <el-scrollbar>
        <div class="flex my-4 mx-2">
          <div v-for="(item, index) in orderStatus" :key="index" class="w-[80px] text-center relative flex flex-col items-center grow">
            <div
              v-if="index !== 0"
              :class="['absolute', 'w-[40%]', 'h-[2px]', getFlowStatus('bg', index - 1), 'top-[10px]', 'left-0']"
            ></div>
            <vab-icon :class="['w-[20px]', 'h-[20px]', getFlowStatus('color', index)]" :icon="getFlowStatus('icon', index)" />
            <div :class="['my-0.5', getFlowStatus('color', index)]">{{ item.name }}</div>
            <div class="w-[80px] text-center text-[#9e9e9e]">
              {{ item.time == 'portionTime' ? portionTime : formatDate(props.order[item.time] || null) }}
            </div>
            <div
              v-if="index !== orderStatus.length - 1"
              :class="['absolute w-[40%]', 'h-[2px]', getFlowStatus('bg', index), 'top-[10px]', 'right-0']"
            ></div>
          </div>
        </div>
      </el-scrollbar>
    </div>
  </el-tooltip>
</template>
