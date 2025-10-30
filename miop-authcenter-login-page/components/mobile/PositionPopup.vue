<script setup lang="ts">
import {OAuth} from "#imports";
import {Position} from "~/composables/oauth";

const props = defineProps({
  modelValue: {
    type: String,
    default: ""
  }
})
const emit = defineEmits<{
  (e: "update:modelValue", val: any): void
}>()
const show = ref(false)
const positionValue = computed({
  get: () => props.modelValue,
  set: (val) => emit("update:modelValue", val)
})
onMounted(() => fetchData())

const list = ref<Position[]>([])
async function fetchData() {
  const { status, data } = await OAuth.getPositionTypeList()
  if(status) {
    list.value = data || []
  }
}

function onselect(item: Position) {
  positionValue.value = item.positionType
  show.value = false
}

function setPosition() {
  return list.value.find(_ => _.positionType === positionValue.value)?.positionTypeName || "请选择"
}
</script>

<template>
  <van-cell
    title="岗位类型"
    :value="setPosition()"
    @click="show=true"
    is-link
  />
  <van-popup v-model:show="show"
             position="bottom"
             closeable
             :style="{ height: '100vh', width: '100vw', maxWidth: '100vw', margin:0, padding:0 }">
    <van-nav-bar title="选择岗位" />
    <van-cell-group class="bg-gray-500">
      <van-cell :title="item.positionTypeName"
                @click="onselect(item)"
                is-link v-for="(item, index) in list"
                :key="index" />
    </van-cell-group>
  </van-popup>
</template>

<style scoped>

</style>
