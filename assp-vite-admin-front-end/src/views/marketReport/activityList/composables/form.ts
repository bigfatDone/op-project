import type { UploadFile } from '@oppein-component-plus/hooks'
import type { Collection, FormConfig } from '@oppein/vue-component-plus'
import type { FormInstance } from 'element-plus'
import { ElMessage } from 'element-plus'
import type { Ref } from 'vue'
import { computed, reactive, ref } from 'vue'

import { useFormValidate } from '@oppein-component-plus/hooks'
import { updateObject } from '@oppein-component-plus/utils'

import { useReportFlowRelation } from '../../composables/useReportFlowRelation'
import { readMarketReportActivityListDetail } from '../api'

export interface FormData {
  id: string
  activityName: string
  classifyCode?: string
  type?: string
  processKey?: string
  period: string[]
  receiver: Collection | null
  content: string
  attachments: UploadFile[]
  configData?: { fieldName: string; required: boolean | null }[]
}

export function useMarketReportActivityListForm() {
  const formRef: Ref<FormInstance | null> = ref(null)
  const { validate } = useFormValidate(formRef)

  /** **** 表单options */
  const { selection, classifyCodeOptions, typeOptions, processKeyOptions, onClassifyCodeChange, onTypeChange } = useReportFlowRelation()

  // 从这里开始实现options的获取

  // 获取字典数据

  /** *** 表单数据 */
  const formData = reactive<FormData>({
    id: '',
    activityName: '',
    period: [],
    receiver: null,
    content: '',
    attachments: [],
    configData: [],
  })
  const allFormData = computed(() => {
    return {
      ...formData,
      classifyCode: selection.value.classify_code,
      type: selection.value.type,
      processKey: selection.value.process_key,
    }
  })

  // 获取详情页数据
  async function getDetailData(id: string) {
    // FIXME: 根据需求处理详情对接
    const res = await readMarketReportActivityListDetail(id)
    if (res.status) {
      selection.value.classify_code = res.data.classifyCode
      selection.value.type = String(res.data.type)
      selection.value.process_key = String(res.data.processKey)

      formData.activityName = res.data.activityName
      formData.period = [res.data.startDt, res.data.endDt]
      if (res.data.receiver) {
        formData.receiver = JSON.parse(res.data.receiver)
      }
      formData.content = res.data.content
      if (res.data.attachments) {
        formData.attachments = JSON.parse(res.data.attachments)
      }
    }
  }
  async function setDetailData(data: FormData) {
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
    console.log(allFormData.value)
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
      label: '活动名称',
      property: 'activity_Name',
      type: 'input',
    },
    {
      label: '填报开始时间',
      property: 'start_dt',
      type: 'date',
    },
    {
      label: '填报截止时间',
      property: 'end_dt',
      type: 'date',
    },
    {
      label: '创建时间',
      property: 'create_dt',
      type: 'date',
    },
    {
      label: '创建人',
      property: 'creator',
      type: 'input',
    },
    {
      label: '状态',
      property: 'status',
      type: 'select',
      options: [
        {
          label: '上线',
          value: '1',
        },
        {
          label: '下线',
          value: '0',
        },
      ],
    },
  ])

  return {
    formRef,
    searchConfig,
    formData,
    allFormData,
    selection,
    handleSave,
    handleCreate,
    getDetailData,
    setDetailData,

    classifyCodeOptions,
    typeOptions,
    processKeyOptions,
    onClassifyCodeChange,
    onTypeChange,
  }
}
