<script setup lang="ts">
import {OAuth} from "#imports";
import {Shop} from "~/composables/oauth";

const props = defineProps({
  modelValue: {
    type: String,
    default: ""
  },
  orgNo: {
    type: String,
    default: ""
  }
})
const emit = defineEmits<{
  (e: "update:modelValue", val: any): void
}>()
const show = ref(false)
const shopId = computed({
  get: () => props.modelValue,
  set: (val) => emit("update:modelValue", val)
})
onMounted(() => fetchData())

const list = ref<Shop[]>([])
async function fetchData() {
  if(!props.orgNo) {
    return showFailToast("缺少组织编码，请先填写！")
  }
  const { status, data } = await OAuth.getShopListByMarket({ orgNo: props.orgNo })
  if(status) {
    list.value = data || []
  }
}

function onselect(item: Shop) {
  shopId.value = item.shopId
  show.value = false
}

function setPosition() {
  return list.value.find(_ => _.shopId === shopId.value)?.shopName || "请选择"
}
</script>

<template>
  <van-cell
    title="门店名称"
    :value="setPosition()"
    @click="show=true"
    is-link
  />
  <van-popup v-model:show="show"
             position="bottom"
             closeable
             :style="{ height: '100vh', width: '100vw', maxWidth: '100vw', margin:0, padding:0 }">
    <van-nav-bar title="选择门店" />
    <van-cell-group class="bg-gray-500">
      <van-cell :title="item.shopName"
                @click="onselect(item)"
                is-link v-for="(item, index) in list"
                :key="index" />
    </van-cell-group>
  </van-popup>
</template>

<style scoped>

</style>
