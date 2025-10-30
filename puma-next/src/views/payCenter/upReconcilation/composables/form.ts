import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import { computed, ref } from 'vue'

export function usePayCenterUpReconcilationForm() {
  /** **** 表单options */

  const statusOptions = ref<SelectOptions>([
    { label: '成功', value: 'SUCCESSS' },
    { label: '失败', value: 'FAIL' },
  ])

  // 从这里开始实现options的获取

  // 获取字典数据

  /** *** 表单数据 */
  // searchConfig主要提供给列表搜索组件使用
  const searchConfig = computed<FormConfig[]>(() => [
    {
      label: '对账日期',
      property: 'date',
      type: 'date',
    },
    {
      label: '支付平台账单数',
      property: 'paymentNum',
      type: 'input',
    },
    {
      label: '银联账单数',
      property: 'upNum',
      type: 'input',
    },
    {
      label: '支付平台总金额',
      property: 'paymentAmount',
      type: 'input',
    },
    {
      label: '银联总金额',
      property: 'upAmount',
      type: 'input',
    },
    {
      label: '对账结果',
      property: 'status',
      type: 'select',
      options: statusOptions.value,
    },
    {
      label: '备注',
      property: 'remark',
      type: 'input',
    },
    {
      label: '创建时间',
      property: 'createDt',
      type: 'input',
    },
    {
      label: '最后更新时间',
      property: 'lastUpdateDt',
      type: 'input',
    },
  ])

  return {
    searchConfig,

    statusOptions,
  }
}
