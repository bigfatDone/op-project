<template>
  <div class="chat-message" v-if="show">
    <div
      v-for="production of productionOrderList"
      class="border border-gray-200 bg-white text-gray-600 overflow-hidden rounded-md p-4 my-2"
    >
      <div>
        <div
          class="my-2 cursor-pointer border-b pb-1 hover:text-blue-400"
          v-for="item of handleInfo(production)"
        >
          {{ item }}
        </div>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { computed } from 'vue'

const props = defineProps<{ variables?: Record<string, any> }>()

const productionOrderList = computed(() => {
  const _list = props.variables?.production_order_list
  return _list
})
const show = computed(() => {
  return props.variables?.last_intent === '订单查询' && productionOrderList.value?.length
})

function handleInfo(item: Record<string, string>): string[] {
  const str = [
    `合同自编号：${item.productionOrderContractNo}`,
    `客户：${item.customerName}`,
    `手机号：${item.customerTel}`,
    `订单编号：${item.relationNo}`,
    `地址：${item.customerAddress}`,
    `当前进度：${item.progressName}`,
    `订单状态：${item.statusName || ''}`,
  ]
  return str
}
</script>
