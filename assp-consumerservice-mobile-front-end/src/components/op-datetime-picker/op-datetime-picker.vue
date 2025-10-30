<template>
  <view>
    <wd-cell :title="label">
      {{showValue}}
    </wd-cell>
  </view>
</template>
<!--<script lang="ts">-->
<!--export default {-->
<!--  name: 'wd-datetime-picker',-->
<!--  options: {-->
<!--    virtualHost: true,-->
<!--    addGlobalClass: true,-->
<!--    styleIsolation: 'shared'-->
<!--  }-->
<!--}-->
<!--</script>-->

<script setup>
import {computed, getCurrentInstance, nextTick, onBeforeMount, onMounted, ref, watch} from 'vue'
import dayjs from "dayjs";

const props = defineProps({
  modelValue: [String, Number, Date, Array],
  // 选择器左侧文案
  label: String,
  /* popup */
  // 弹出层标题
  title: String,
  size: String,
  // 自定义过滤选项的函数，返回列的选项数组
  // eslint-disable-next-line @typescript-eslint/ban-types
  filter: Function,
  // 自定义弹出层选项文案的格式化函数，返回一个字符串
  // eslint-disable-next-line @typescript-eslint/ban-types
  formatter: Function,
  // 自定义展示文案的格式化函数，返回一个字符串
  // eslint-disable-next-line @typescript-eslint/ban-types
  displayFormat: Function,
  // 自定义展示文案的格式化函数，返回一个字符串
  // eslint-disable-next-line @typescript-eslint/ban-types
  beforeConfirm: Function,
  // 自定义展示文案的格式化函数，返回一个字符串
  // eslint-disable-next-line @typescript-eslint/ban-types
  displayFormatTabLabel: Function,
  defaultValue: [String, Number, Date, Array],
  // zIndex: Number,
  customClass: String,
  customViewClass: String,
  customLabelClass: String,
  customValueClass: String,
  // 选择器占位符
  placeholder: '请选择',
  // 禁用
  disabled: false,
  // 只读
  readonly: false,
  loading: false,
  loadingColor: '#4D80F0',
  /* popup */
  // 取消按钮文案
  cancelButtonText: '取消',
  // 确认按钮文案
  confirmButtonText: '完成',
  // 是否必填
  required: {
    type: Boolean,
    default: false
  },
  labelWidth: '33%',
  useDefaultSlot: {
    type: Boolean,
    default: false
  },
  useLabelSlot: {
    type: Boolean,
    default: false
  },
  error: {
    type: Boolean,
    default: false
  },
  alignRight: {
    type: Boolean,
    default: false
  },
  closeOnClickModal: true,
  safeAreaInsetBottom: true,
  ellipsis: {
    type: Boolean,
    default: false
  },
  // 选项总高度
  columnsHeight: 217,
  // 选项对象中，value对应的 key
  valueKey: 'value',
  // 选项对象中，展示的文本对应的 key
  labelKey: 'label',

  // 时间选择器的类型
  type: 'datetime',
  // 最小日期 20(x-10)年1月1日
  minDate: new Date(new Date().getFullYear() - 10, 0, 1).getTime(),
  // 最大日期 20(x+10)年1月1日
  maxDate: new Date(new Date().getFullYear() + 10, 11, 31).getTime(),
  // 最小小时
  minHour: 0,
  // 最大小时
  maxHour: 23,
  // 最小分钟
  minMinute: 0,
  // 最大分钟
  maxMinute: 59,
  zIndex: 15
})

const showValue = computed({
  get: function () {
    console.log(props.modelValue, formatByType(props.modelValue))
    if(Array.isArray(props.modelValue)) {
      return [
        formatByType(props.modelValue[0]),
        formatByType(props.modelValue[1]),
      ];
    } else {
      return formatByType(props.modelValue)
    }
  },
  set: function (val) {
    emit("update:modelValue", val)
  }
})
function formatByType(date) {
  switch (props.type) {
    case "datetime":
      return dayjs(date).format("YYYY-MM-DD HH:mm:ss");
  }
  console.log('dayjs(date).format("YYYY-MM-DD HH:mm:ss")', dayjs(date).format("YYYY-MM-DD HH:mm:ss"))
}

defineExpose({
})
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
