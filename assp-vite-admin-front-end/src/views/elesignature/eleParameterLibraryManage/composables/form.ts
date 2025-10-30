import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import type { FormInstance } from 'element-plus'
import { ElMessage } from 'element-plus'
import type { Ref } from 'vue'
import { computed, reactive, ref } from 'vue'

import { useFormValidate } from '@oppein-component-plus/hooks'
import { updateObject } from '@oppein-component-plus/utils'

import { useRouter } from 'vue-router'
import { readEleParameterLibraryManageDetail, updateEleParameterLibraryManage } from '../api'
import useClassifyData from '/@/views/elesignature/hooks/classifyData'
import useElesignData from '/@/views/elesignature/hooks/elesignData'

export interface FormData {
  id: string
  belongMarketClassify: string
  belongMarketClassifyName: string
  type: string
  keyword: string
  name: string
  paramList: any[]
  paramsList: any[]
}

export function useEleParameterLibraryManageForm() {
  const router = useRouter()
  const formRef: Ref<FormInstance | null> = ref(null)
  const { validate } = useFormValidate(formRef)
  const { templateTypeList, paramsTypeList, forbidList } = useElesignData()

  /** **** 表单options */
  const belongMarketClassifyOptions = ref<SelectOptions>([])

  const typeOptions = ref<SelectOptions>(templateTypeList.value)

  // 从这里开始实现options的获取

  // 获取字典数据
  const { getUserClassify } = useClassifyData()
  getUserClassifyData()
  async function getUserClassifyData() {
    await getUserClassify().then((dictData) => {
      belongMarketClassifyOptions.value = dictData
    })
  }

  /** *** 表单数据 */
  const formData = reactive<FormData>({
    id: '',
    belongMarketClassify: '',
    belongMarketClassifyName: '',
    type: '',
    name: '',
    paramList: [],
    paramsList: [],
    keyword: '',
  })
  const addFormData = ref({
    paramsName: '',
    paramsType: 'BUSINESS',
    forbid: 0,
  })

  // 获取详情页数据
  async function getDetailData(id: string) {
    // FIXME: 根据需求处理详情对接
    const res = await readEleParameterLibraryManageDetail(id)
    if (res.status) {
      updateObject(formData, res.data)
    }
  }
  async function setDetailData(data: FormData) {
    updateObject(formData, data)
  }

  // 表单编辑保存数据
  async function handleSave(): Promise<boolean> {
    // FIXME: 自行根据具体的后端接口修改逻辑
    const valid = await validate()
    if (valid) {
      const { paramList, ...ajaxParams } = formData
      ajaxParams.paramsList = paramList
      const res = await updateEleParameterLibraryManage(ajaxParams)
      if (res.status) {
        ElMessage.success('保存成功')
        router.back()
      } else {
        ElMessage(res.message)
      }
    }
    return valid
  }

  // 新增表单数据
  async function handleCreate(): Promise<boolean> {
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
      label: '所属事业部',
      property: 'belongMarketClassify',
      type: 'select',
      options: belongMarketClassifyOptions.value,
    },
    {
      label: '模板类型',
      property: 'type',
      type: 'select',
      options: typeOptions.value,
    },
    {
      label: '参数库ID/参数库名称关键字',
      property: 'keyword',
      type: 'input',
    },
  ])

  return {
    formRef,
    searchConfig,
    formData,
    handleSave,
    handleCreate,
    getDetailData,
    setDetailData,
    getUserClassifyData,

    belongMarketClassifyOptions,
    typeOptions,
    paramsTypeList,
    forbidList,
    addFormData,
  }
}
