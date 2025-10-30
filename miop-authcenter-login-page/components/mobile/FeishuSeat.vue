<script setup lang="ts">
import SeatDesPopup from "~/components/mobile/SeatDesPopup.vue";
import {SelectItem} from "~/composables/type";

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
const isShowDes = ref(false)
const pickerValue = ref([]);
const value = computed({
  get: () => props.modelValue,
  set: (val) => emit("update:modelValue", val)
})

const list = ref<SelectItem[]>([
  {
    label: "专业版Pro(A)",
    value: "A"
  },{
    label: "一线标准版(A1)",
    value: "A1"
  },{
    label: "一线专业版(A2)",
    value: "A2"
  }
])
function showDes() {
  isShowDes.value = true
}
function onselect({ selectedValues, selectedOptions }: { selectedValues: any, selectedOptions: any }) {
  debugger
  value.value = selectedOptions[0]?.value;
  pickerValue.value = selectedValues;
  show.value = false
}
function setPosition() {
  return list.value.find(_ => _.value === value.value)?.label || "请选择"
}
</script>

<template>
  <van-field
    class="feishu-seat"
    v-model="value"
    readonly
    label="飞书席位"
    @click="show = true"
    :rules="[{ required: true, message: '请选择飞书席位' }]"
  >
    <template #input>
      <van-icon name="warning-o"  class="ml-[-18px] !text-lg" @click.stop="showDes"/>
      <van-cell
        :value="setPosition()"
        is-link
      />
    </template>
  </van-field>
  <van-popup v-model:show="show"
      position="bottom"
      destroy-on-close
    >
    <van-picker
      :columns="list"
      :columns-field-names="{ text: 'label', value: 'value', children: 'children' }"
      :model-value="pickerValue"
      @confirm="onselect"
      @cancel="show = false"
    />
  </van-popup>
  <seat-des-popup v-model="isShowDes" />
  
</template>

<style lang="scss" scoped>
  .feishu-seat {
    :deep(.van-cell--clickable) {
      padding: 0;
    }
  }
</style>
