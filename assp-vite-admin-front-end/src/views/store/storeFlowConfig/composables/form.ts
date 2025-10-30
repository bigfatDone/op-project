import type { Ref } from 'vue'
import { computed, reactive, ref } from 'vue'
import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'

import { useDictData, useFormValidate } from '@oppein-component-plus/hooks'
import { updateObject } from '@oppein-component-plus/utils'
import { readStoreFlowConfigDetail } from '../api'

export interface FormData {
  id?: string
  belongMarketClassify: string
  processType: string
  newestVersion?: string
}

export function useStoreStoreFlowConfigForm() {
  const formRef: Ref<FormInstance | null> = ref(null)
  const { validate } = useFormValidate(formRef)

  /** **** 表单options */

  // 从这里开始实现options的获取

  // 获取字典数据
  const belongMarketClassifyOptions = ref<SelectOptions>([])
  const processTypes = ref<SelectOptions>([])

  type TreeItem = {
    label: string
    value: string
  }

  function setTreeData(data: TreeItem[]) {
    return data.map((item: TreeItem) => ({ label: item.label, value: item.value }))
  }
  /** **** 字典数据 */
  const { getDictData } = useDictData(['ROOT_market_classify', 'ROOT_PROCESS_TYPE'])
  getDictData(['ROOT_market_classify', 'ROOT_PROCESS_TYPE']).then(({ ROOT_market_classify, ROOT_PROCESS_TYPE }) => {
    belongMarketClassifyOptions.value = setTreeData(ROOT_market_classify.value)
    processTypes.value = setTreeData(ROOT_PROCESS_TYPE.value)
  })

  /** *** 表单数据 */
  const formData = reactive<FormData>({
    belongMarketClassify: '',
    processType: '',
  })

  // searchConfig主要提供给列表搜索组件使用
  const searchConfig = computed<FormConfig[]>(() => [
    {
      label: '所属营销线',
      property: 'belongMarketClassify',
      type: 'select',
      options: belongMarketClassifyOptions.value,
    },
    {
      label: '流程类型',
      property: 'processType',
      type: 'select',
      options: processTypes.value,
    },
  ])

  return {
    formRef,
    searchConfig,
    formData,
  }
}
