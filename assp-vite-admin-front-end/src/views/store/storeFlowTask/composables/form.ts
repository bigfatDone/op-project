import type { Ref } from 'vue'
import { computed, reactive, ref } from 'vue'
import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'

import { useDictData, useFormValidate } from '@oppein-component-plus/hooks'
import { updateObject } from '@oppein-component-plus/utils'

import { readStoreFlowTaskDetail } from '../api'

export interface FormData {
  id: string
  name: string
  shop_no: string
  shop_name: string
  org_no: string
  org_name: string
  status_name: string
  belong_market_classify_name: string
  belong_classify_sales_name: string
  belong_classify_name: string
  marketClassifyName: string
  market_rank: string
  groupTaskName: string
  groupUserName: string
  starterUserName: string
  startTime: string
}

export function useStoreStoreFlowTaskForm() {
  const formRef: Ref<FormInstance | null> = ref(null)
  const { validate } = useFormValidate(formRef)

  /** **** 表单options */
  const belong_market_classify_Options = ref<SelectOptions>([])
  const formTypeOptions = ref<SelectOptions>([])
  const { getDictData } = useDictData(['ROOT_market_classify', 'ROOT_PROCESS_TYPE'])
  getDictData(['ROOT_market_classify', 'ROOT_PROCESS_TYPE']).then(({ ROOT_market_classify, ROOT_PROCESS_TYPE }) => {
    formTypeOptions.value = ROOT_PROCESS_TYPE.value.map((item: any) => ({ label: item.label, value: item.value }))
    belong_market_classify_Options.value = ROOT_market_classify.value.map((item: any) => ({ label: item.label, value: item.value }))
  })

  // 从这里开始实现options的获取
  const processStatusOptions = ref<SelectOptions>([
    { value: 'APPLYING', label: '审批中' },
    { value: 'REJECT', label: '驳回' },
    { value: 'ERROR', label: '异常' },
    { value: 'END', label: '办结' },
    { value: 'STOP', label: '终止' },
    { value: 'DELETED', label: '已删除' },
  ])
  // 获取字典数据

  /** *** 表单数据 */
  const formData = reactive<FormData>({
    id: '',
    name: '',
    shop_no: '',
    shop_name: '',
    org_no: '',
    org_name: '',
    status_name: '',
    belong_market_classify_name: '',
    belong_classify_sales_name: '',
    belong_classify_name: '',
    marketClassifyName: '',
    market_rank: '',
    groupTaskName: '',
    groupUserName: '',
    starterUserName: '',
    startTime: '',
  })

  // 获取详情页数据
  async function getDetailData(id: string) {
    // FIXME: 根据需求处理详情对接
    const res = await readStoreFlowTaskDetail(id)
    if (res.status) {
      updateObject(formData, res.data)
    }
  }
  function setDetailData(data: FormData) {
    updateObject(formData, data)
  }

  // 表单编辑保存数据
  async function handleSave(): Promise<boolean> {
    console.log(formData)
    // FIXME: 自行根据具体的后端接口修改逻辑
    const valid = await validate()
    if (valid) {
      ElMessage.success('保存成功')
    }
    return valid
  }

  // 新增表单数据
  async function handleCreate(): Promise<boolean> {
    console.log(formData)
    // FIXME: 自行根据具体的后端接口修改逻辑
    const valid = await validate()
    if (valid) {
      ElMessage.success('新增成功')
    }
    return valid
  }

  // searchConfig主要提供给列表搜索组件使用
  const searchConfig = computed<FormConfig[]>(() => [
    {
      label: '所属营销线',
      property: 'belong_market_classify',
      type: 'select',
      options: belong_market_classify_Options.value,
    },
    {
      label: '流程类型',
      property: 'processType',
      type: 'select',
      options: formTypeOptions.value,
    },
    {
      label: '流程状态',
      property: 'status',
      type: 'select',
      options: processStatusOptions.value,
    },
    {
      label: '申请日期',
      property: 'startTime',
      type: 'date',
      xl: 8,
    },
    {
      label: '店面编码/店面自编号/店面名称关键词搜索',
      property: 'name',
      type: 'input',
    },
    {
      label: '流程编码',
      property: 'id',
      type: 'input',
    },
    // {
    //   label: '店面编码',
    //   property: 'shop_no',
    //   type: 'input',
    // },
    // {
    //   label: '店面名称',
    //   property: 'shop_name',
    //   type: 'input',
    // },
    // {
    //   label: '商场名称',
    //   property: 'org_no',
    //   type: 'input',
    // },
    // {
    //   label: '商场名称',
    //   property: 'org_name',
    //   type: 'input',
    // },
    // {
    //   label: '流程状态',
    //   property: 'status_name',
    //   type: 'input',
    // },
    // {
    //   label: '所属经销部',
    //   property: 'belong_classify_sales_name',
    //   type: 'select',
    //   options: [],
    // },
    // {
    //   label: '所属线别',
    //   property: 'belong_classify_name',
    //   type: 'select',
    //   options: [],
    // },
    // {
    //   label: '所属营销线',
    //   property: 'marketClassifyName',
    //   type: 'select',
    //   options: [],
    // },
    // {
    //   label: '市场级别',
    //   property: 'market_rank',
    //   type: 'select',
    //   options: [],
    // },
    // {
    //   label: '当前节点',
    //   property: 'groupTaskName',
    //   type: 'input',
    // },
    // {
    //   label: '当前节点审核人',
    //   property: 'groupUserName',
    //   type: 'input',
    // },
    // {
    //   label: '申请人',
    //   property: 'starterUserName',
    //   type: 'input',
    // },
  ])

  return {
    formRef,
    searchConfig,
    formData,
    getDetailData,
    setDetailData,

    belong_market_classify_Options,
    // belong_classify_sales_nameOptions,
    // belong_classify_nameOptions,
    // marketClassifyNameOptions,
    // market_rankOptions,
  }
}
