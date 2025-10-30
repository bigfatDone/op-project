import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import { computed, ref } from 'vue'
import { useUserStore } from '/@/store/modules/user.ts'
import useClassifyData from '/@/views/elesignature/hooks/classifyData'
import useElesignData from '/@/views/elesignature/hooks/elesignData'

export function useSignFilesDeliverDetailForm() {
  const { templateTypeList, nodeList, flowStatusOptions, modelKey, getFlowCenterParams } = useElesignData()
  /** **** 表单options */
  const belongMarketClassifyOptions = ref<SelectOptions>([])

  const typeOptions = ref<SelectOptions>(templateTypeList.value.filter((x) => x.value != 'PROMISE'))

  const statusOptions = ref<SelectOptions>(flowStatusOptions.value)

  const nodeOptions = ref<SelectOptions>(nodeList.value)

  // 从这里开始实现options的获取
  const { userInfo } = useUserStore()
  const isMarket = computed(() => {
    return userInfo?.attributes?.departmentType?.toLowerCase() !== 'oppein'
  })

  // 获取字典数据
  const { getUserClassify } = useClassifyData()
  getUserClassifyData()
  async function getUserClassifyData() {
    await getUserClassify().then((dictData) => {
      belongMarketClassifyOptions.value = dictData
    })
  }

  /** *** 表单数据 */
  // searchConfig主要提供给列表搜索组件使用
  const searchConfig = computed<FormConfig[]>(() => {
    if (isMarket.value) {
      return [
        {
          label: '状态',
          property: 'status',
          type: 'select',
          options: statusOptions.value,
        },
        {
          label: '申请时间',
          property: 'startDt',
          type: 'date',
        },
        {
          label: '流程编号关键词',
          property: 'id',
          type: 'input',
        },
        {
          label: '标题关键词',
          property: 'keyword',
          type: 'input',
        },
        {
          label: '签署资料发布ID',
          property: 'glqszlfbid',
          type: 'input',
        },
      ]
    } else {
      return [
        {
          label: '所属事业部',
          property: 'belongMarketClassify',
          type: 'select',
          options: belongMarketClassifyOptions.value,
        },
        {
          label: '资料类型',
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
          label: '当前节点',
          property: 'node',
          type: 'select',
          options: nodeOptions.value,
        },
        {
          label: '申请时间',
          property: 'startDt',
          type: 'date',
        },
        {
          label: '流程编号关键词',
          property: 'id',
          type: 'input',
        },
        {
          label: '标题关键词',
          property: 'keyword',
          type: 'input',
        },
        {
          label: '签署资料发布ID',
          property: 'glqszlfbid',
          type: 'input',
        },
      ]
    }
  })
  return {
    searchConfig,

    belongMarketClassifyOptions,
    typeOptions,
    statusOptions,
    nodeOptions,
    modelKey,
    isMarket,
    userInfo,
    getUserClassifyData,
    getFlowCenterParams,
  }
}
