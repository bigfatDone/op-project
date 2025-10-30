import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import { computed, ref } from 'vue'

export function usePayCenterBpmReconcilationForm() {
  /** **** 表单options */
  const typeOptions = ref<SelectOptions>([
    { label: '日对账', value: 1 },
    { label: '月对账', value: 2 },
  ])

  const statusOptions = ref<SelectOptions>([
    { label: '成功', value: 1 },
    { label: '失败', value: 0 },
  ])

  // 从这里开始实现options的获取

  // 获取字典数据

  /** *** 表单数据 */
  // searchConfig主要提供给列表搜索组件使用
  const searchConfig = computed<FormConfig[]>(() => [
    {
      label: '对账类型',
      property: 'type',
      type: 'select',
      options: typeOptions.value,
    },
    {
      label: '状态',
      property: 'status',
      type: 'select',
      options: statusOptions.value,
    },
    {
      label: '支付平台总金额',
      property: 'paymentTotalAmount',
      type: 'input',
    },
    {
      label: 'bpm总金额',
      property: 'bpmTotalAmount',
      type: 'input',
    },
    {
      label: '支付平台总笔数',
      property: 'paymentNum',
      type: 'input',
    },
    {
      label: 'bpm总笔数',
      property: 'bpmNum',
      type: 'input',
    },
    {
      label: '账单的日期',
      property: 'date',
      type: 'input',
    },
    {
      label: '创建时间',
      property: 'createDt',
      type: 'date',
    },
  ])

  return {
    searchConfig,

    typeOptions,
    statusOptions,
  }
}
