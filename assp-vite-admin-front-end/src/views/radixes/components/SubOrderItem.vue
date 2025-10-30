<script setup lang="ts">
defineOptions({
  name: 'SubOrderItem',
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
    type: Object,
    default: () => ({}),
  },
})
const orderStatus = ref<OrderStatus[]>([
  {
    name: '派单',
    time: '',
  },
  {
    name: '开料',
    time: '',
  },
  {
    name: '包装',
    time: '',
  },
  {
    name: '进仓',
    time: '',
  },
])
const peekOrderStatus = ref<OrderStatus[]>([])
const flowStatus = ref<FlowStatus[]>([
  {
    status: '未开始',
    icon: 'checkbox-circle-line',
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
    peekOrderStatus.value = []
    if (value.SInfo && Array.isArray(value.SInfo)) {
      orderStatus.value.forEach((item: OrderStatus) => {
        let peek = getPeek(item.name, value.SInfo)
        if (peek) {
          peekOrderStatus.value.push({
            name: peek.Name,
            time: peek.Date,
          })
        } else {
          peekOrderStatus.value.push(item)
        }
      })
    }
  },
  { immediate: true, deep: true }
)
function getPeek(name: string, list: any[]) {
  let peek = list.find((item) => item.Name.includes(name))
  return peek
}
function getFlowStatus(type: string, item: OrderStatus) {
  let peek: any = {}
  if (item.time) {
    peek = flowStatus.value[1]
  } else {
    peek = flowStatus.value[0]
  }
  return peek[type]
}
</script>

<template>
  <div class="rounded-lg border-solid border border-[#e5e5e5] relative mt-4">
    <div class="absolute py-1.5 text-[var(--el-color-primary)] w-[90px] text-center bg-[#ededed] rounded-tl-lg rounded-br-lg">
      {{ props.order.SCName }}
    </div>
    <el-scrollbar>
      <div class="flex mt-10 mb-2">
        <div v-for="(item, index) in peekOrderStatus" :key="index" class="w-[80px] text-center relative flex flex-col items-center grow">
          <div
            v-if="index !== 0"
            :class="['absolute', 'w-[40%]', 'h-[2px]', getFlowStatus('bg', peekOrderStatus[index - 1]), 'top-[10px]', 'left-0']"
          ></div>
          <vab-icon :class="['w-[20px]', 'h-[20px]', getFlowStatus('color', item)]" :icon="getFlowStatus('icon', item)" />
          <div :class="['my-0.5', getFlowStatus('color', item)]">{{ item.name }}</div>
          <div class="w-[80px] text-center text-[#9e9e9e]">{{ item.time }}</div>
          <div v-if="index != 3" :class="['absolute', 'w-[40%]', 'h-[2px]', getFlowStatus('bg', item), 'top-[10px]', 'right-0']"></div>
        </div>
      </div>
    </el-scrollbar>
  </div>
</template>
