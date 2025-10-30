import { computed, reactive, ref } from 'vue'
import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import { ElMessage } from 'element-plus'
import { useDictData } from '@oppein-component-plus/hooks'
import type { FormInstance } from 'element-plus'

export interface FormData {
  [key: string]: FormInstance | any
}

export function useStoreManageForm() {
  const formRef = ref<FormInstance>()

  // TODO: 如果有dict，则需要调用useDict初始化options, 这里需要再ejs中实现
  /** **** 表单options */

  // 从这里开始实现options的获取
  // 所属事业线
  const keys = [
    'market_classify',
    'PHYSICAL_SHOP_TYPE',
    'SHOP_MANAGEMENT_MODEL_TYPE',
    'PHYSICAL_SHOP_TYPE',
    'COOPERATION_TYPE',
    'SHOP_ATTRIBUTE',
    'SHOP_LOCATION',
    'AGENT_TYPE',
    'CUSTOMER_NATURE',
    'SYSTEM_IDENTITY',
    'ELECTRICAL_PRODUCT_TYPE',
    'DECORATE_TYPE',
    'SHOP_AGENT_TYPE',
    'K3_CUSTOMER_CHANNEL',
  ].map((key) => `ROOT_${key}`)

  const { getDictData } = useDictData(keys)
  const optionDict = ref<any>([])

  const market_classifies = ref<SelectOptions>([])
  const PHYSICAL_SHOP_TYPE = ref<SelectOptions<string>>([])

  // 这里需要调用useDict初始化options
  getDictData(keys).then((res) => {
    optionDict.value = res
    market_classifies.value = res.ROOT_market_classify.value
    PHYSICAL_SHOP_TYPE.value = res.ROOT_PHYSICAL_SHOP_TYPE.value

    console.log(market_classifies.value)
  })

  function getOptions(key: string) {
    // debugger
    return optionDict.value[`ROOT_${key}`] || []
  }

  /** *** 表单数据 */
  const formData = reactive<FormData>({
    shopNo: '',
    shopName: '',
    shopCode: '',
    shopTypeName: '',
    orgName: '',
    channelNameList: '',
    closed: null,
    belongClassifySalesName: '',
    belongClassifyName: '',
    marketRank: '',
    marketClassifyName: '',
    shopRegionName: '',
    shopAddress: '',
    orgNo: '',
    updateByName: '',
    updateDate: '',
    createByName: '',
    createDate: '',
  })

  // 表单提交
  async function handleSave() {
    if (!formRef.value) {
      return
    }
    await formRef.value.validate((valid, fields) => {
      if (valid) {
        ElMessage.success('提交成功')
      } else {
        console.log(fields)
      }
    })
  }
  const searchConfig = computed<FormConfig[]>(() => [
    {
      label: '店面状态',
      property: 'closed',
      type: 'select',
      options: [
        { label: '正常', value: '0' },
        { label: '关闭', value: '1' },
      ],
    },
    {
      label: '所属线别',
      property: 'belongClassify',
      type: 'select',
      options: market_classifies.value,
    },
    {
      label: '店面类型',
      property: 'shopType',
      type: 'select',
      options: PHYSICAL_SHOP_TYPE.value,
    },
    {
      label: '所属商场名称/商场组织编码关键词搜索',
      property: 'searchKeyword',
      type: 'input',
    },
    {
      label: '店面编码/店面自编号/店面名称关键词搜索',
      property: 'searchKeyword2',
      type: 'input',
    },
    {
      label: '店面编码',
      property: 'shopNo',
      type: 'input',
    },
    {
      label: '店面名称',
      property: 'shopName',
      type: 'input',
    },
    {
      label: '店面自编号',
      property: 'shopCode',
      type: 'input',
    },
    {
      label: '商场名称',
      property: 'orgName',
      type: 'input',
    },
    {
      label: '招商渠道',
      property: 'channelNameList',
      type: 'input',
    },
    {
      label: '店面状态',
      property: 'closedName',
      type: 'input',
    },
    {
      label: '所属经销部',
      property: 'belongClassifySalesName',
      type: 'input',
    },
    {
      label: '市场级别',
      property: 'marketRank',
      type: 'input',
    },
    {
      label: '所属营销线',
      property: 'marketClassifyName',
      type: 'input',
    },
    {
      label: '省、地、县级行政区',
      property: 'shopRegionName',
      type: 'input',
    },
    {
      label: '地址详情信息',
      property: 'shopAddress',
      type: 'input',
    },
    {
      label: '商场组织编码',
      property: 'orgNo',
      type: 'input',
    },
    {
      label: '更新人',
      property: 'updateByName',
      type: 'input',
    },
    {
      label: '更新时间',
      property: 'updateDate',
      type: 'input',
    },
    {
      label: '创建人',
      property: 'createByName',
      type: 'input',
    },
    {
      label: '创建时间',
      property: 'createDate',
      type: 'input',
    },
  ])

  return {
    formRef,
    searchConfig,
    formData,
    handleSave,
    getOptions,
  }
}
