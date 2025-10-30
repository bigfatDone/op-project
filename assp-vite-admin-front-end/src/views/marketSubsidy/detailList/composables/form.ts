import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import { computed, ref } from 'vue'
import { BPM_STATUS_OPTIONS, FLOW_CENTER_STATUS } from '../../contract'

export function useMarketSubsidyDetailListForm() {
  /** **** 表单options */
  const statusOptions = ref<SelectOptions>([])
  statusOptions.value = Object.entries(FLOW_CENTER_STATUS).map(([key, value]) => ({
    label: value,
    value: key,
  }))

  const bpmStatusOptions = ref<SelectOptions>([])
  bpmStatusOptions.value = BPM_STATUS_OPTIONS

  // 从这里开始实现options的获取

  // 获取字典数据

  /** *** 表单数据 */
  // searchConfig主要提供给列表搜索组件使用
  const searchConfig = computed<FormConfig[]>(() => [
    {
      label: '流程状态',
      property: 'status',
      type: 'select',
      options: statusOptions.value,
    },
    {
      label: 'bpm状态',
      property: 'bpmStatus',
      type: 'select',
      options: bpmStatusOptions.value,
    },
    {
      label: '门店编码',
      property: 'shop_code',
      type: 'input',
    },
    {
      label: '门店名称',
      property: 'shop_name',
      type: 'input',
    },
    {
      label: '流程编号',
      property: 'id',
      type: 'input',
    },
    {
      label: '标题',
      property: 'name',
      type: 'input',
    },
  ])

  return {
    searchConfig,

    statusOptions,
    bpmStatusOptions,
  }
}
