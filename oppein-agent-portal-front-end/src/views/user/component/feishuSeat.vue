<template>
  <div>
    <van-field
      v-model="value"
      readonly
      required
      label="飞书席位"
      class="seat-field"
      :rules="[{ required: true, message: '请选择飞书席位' }]"
      @click="show = true"
    >
      <template #input>
        <van-icon
          name="warning-o"
          class="relative -left-[18px] !text-lg cursor-pointer"
          @click.stop="showDes"
        />
        <van-cell :value="selectedPosition" is-link class="!p-0" />
      </template>
    </van-field>

    <van-popup v-model:show="show" position="bottom" destroy-on-close>
      <van-picker
        :columns="seatOptions"
        :columns-field-names="columnsFieldNames"
        :model-value="pickerValue"
        @confirm="onSelect"
        @cancel="show = false"
      />
    </van-popup>

    <seat-des-popup v-model="isShowDes" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import seatDesPopup from './seatDesPopup.vue'

interface SeatOption {
  label: string
  value: string
}

const props = defineProps<{
  modelValue: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', val: string): void
}>()

const show = ref(false)
const isShowDes = ref(false)
const pickerValue = ref<string[]>([])

const value = computed({
  get: () => props.modelValue,
  set: val => emit('update:modelValue', val),
})

const seatOptions = ref<SeatOption[]>([
  {
    label: '专业版Pro(A)',
    value: 'A',
  },
  {
    label: '一线标准版(A1)',
    value: 'A1',
  },
  {
    label: '一线专业版(A2)',
    value: 'A2',
  },
])

const columnsFieldNames = {
  text: 'label',
  value: 'value',
  children: 'children',
}

const selectedPosition = computed(
  () => seatOptions.value.find(item => item.value === value.value)?.label || '请选择'
)

function showDes() {
  isShowDes.value = true
}

function onSelect(params: { selectedValues: string[]; selectedOptions: SeatOption[] }) {
  value.value = params.selectedOptions[0]?.value
  pickerValue.value = params.selectedValues
  show.value = false
}
</script>

<style lang="postcss" scoped>
.feishu-seat {
  :deep(.van-cell--clickable) {
    padding: 0;
  }
}
</style>
