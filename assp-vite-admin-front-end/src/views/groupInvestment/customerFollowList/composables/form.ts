import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import { computed, ref } from 'vue'

export function useCustomerFollowListForm() {
  /** **** 表单options */
  const belongMarketClassifyOptions = ref<SelectOptions>([])

  const channelOptions = ref<SelectOptions>([])

  // 从这里开始实现options的获取

  // 获取字典数据

  /** *** 表单数据 */
  // searchConfig主要提供给列表搜索组件使用
  const searchConfig = computed<FormConfig[]>(() => [
    {
      label: '所属事业部',
      property: 'belongMarketClassify',
      type: 'select',
      options: belongMarketClassifyOptions.value,
    },
    {
      label: '招商渠道',
      property: 'channel',
      type: 'select',
      options: channelOptions.value,
    },
    {
      label: '欲投资城市',
      property: 'district',
      type: 'region',
    },
  ])

  return {
    searchConfig,

    belongMarketClassifyOptions,
    channelOptions,
  }
}
