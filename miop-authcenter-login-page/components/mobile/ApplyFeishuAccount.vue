<script setup lang="ts">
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
const pickerValue = ref([]);
const value = computed({
  get: () => props.modelValue,
  set: (val) => emit("update:modelValue", val)
})

const list = ref<SelectItem[]>([
  {
    label: "是",
    value: "是"
  },{
    label: "否",
    value: "否"
  }
])

function onselect({ selectedValues, selectedOptions }: { selectedValues: any, selectedOptions: any }) {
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
    class="apply-feishu-account"
    v-model="value"
    readonly
    label="申请飞书账号"
    @click="show = true"
    :rules="[{ required: true, message: '请选择申请飞书账号' }]"
  >
    <template #input>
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
  
</template>

<style lang="scss" scoped>
  .apply-feishu-account {
    :deep(.van-cell--clickable) {
      padding: 0;
    }
  }
</style>
