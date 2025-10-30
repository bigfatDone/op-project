import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import type { FormInstance } from 'element-plus'
import { ElMessage } from 'element-plus'
import type { Ref } from 'vue'
import { computed, reactive, ref } from 'vue'

import { useFormValidate } from '@oppein-component-plus/hooks'
import { updateObject } from '@oppein-component-plus/utils'
import useClassifyData from '/@/views/elesignature/hooks/classifyData'
import useElesignData from '/@/views/elesignature/hooks/elesignData'

import { createEleTemplateManage, modifyEleTemplateManage, readEleTemplateManageDetail, updateEleTemplateManage } from '../api'

export interface FormData {
  id: string
  name: string
  belongMarketClassify: string
  belongMarketClassifyName: string
  type: string
  tmpContentType: string
  content: string
  params: string
  seals: string
  status: string
}

export function useEleTemplateManageForm() {
  const formRef: Ref<FormInstance | null> = ref(null)
  const { validate } = useFormValidate(formRef)
  const { templateTypeList, statusList } = useElesignData()

  /** **** 表单options */
  const belongMarketClassifyOptions = ref<SelectOptions>([])

  const typeOptions = ref<SelectOptions>(templateTypeList.value)

  const statusOptions = ref<SelectOptions>(statusList.value)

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
    name: '',
    belongMarketClassify: '',
    belongMarketClassifyName: '',
    type: '',
    tmpContentType: '',
    content: '',
    params: '[]',
    seals: '[]',
    status: '',
  })

  // 获取详情页数据
  async function getDetailData(id: string) {
    // FIXME: 根据需求处理详情对接
    const res = await readEleTemplateManageDetail(id)
    if (res.status) {
      for (let key in res.data) {
        if (key === 'seals') {
          res.data[key] = JSON.parse(res.data[key])
        }
      }
      updateObject(formData, res.data)
    }
  }
  async function setDetailData(data: FormData) {
    updateObject(formData, data)
  }

  function otherValidate(allSealsList: any, allPoiList: any, type: string) {
    return new Promise((resolve, reject) => {
      if (type === 'active') {
        if (allPoiList.length === 0 && allSealsList.length === 0) {
          ElMessage('您需配置参数和签章。')
          reject(false)
          return
        }
        if (allPoiList.length === 0) {
          ElMessage('您需配置参数。')
          reject(false)
          return
        }
        if (allSealsList.length === 0) {
          ElMessage('您需配置签章。')
          reject(false)
          return
        }
      }
      let hadGroupSign = false
      allSealsList.forEach((item: any) => {
        if (['集团个人章', '集团公司章'].includes(item.sealUserType)) {
          hadGroupSign = true
        }
      })
      if (!hadGroupSign && type === 'active' && formData.type !== 'PROMISE') {
        ElMessage('您必须配置一个集团个人或集团公司章。')
        reject(false)
        return
      }
      resolve(true)
    })
  }
  // 表单编辑保存数据
  async function handleSave(allSealsList: any, allPoiList: any): Promise<boolean> {
    // FIXME: 自行根据具体的后端接口修改逻辑
    const valid = await validate()
    if (valid) {
      await otherValidate(allSealsList, allPoiList, 'active')
      const ajaxParams: Partial<FormData> = Object.assign({}, formData)
      ajaxParams.params = JSON.stringify(allPoiList)
      ajaxParams.seals = JSON.stringify(allSealsList)
      delete ajaxParams.status
      delete ajaxParams.tmpContentType
      const res = await updateEleTemplateManage(ajaxParams)
      if (res.status) {
        ElMessage.success('保存成功')
      }
    }
    return valid
  }

  // 新增表单数据
  async function handleCreate(allSealsList: any, allPoiList: any): Promise<any> {
    // // FIXME: 自行根据具体的后端接口修改逻辑
    const valid = await validate()
    if (valid) {
      await otherValidate(allSealsList, allPoiList, 'save')
      const ajaxParams: Partial<FormData> = Object.assign({}, formData)
      ajaxParams.params = JSON.stringify(allPoiList)
      ajaxParams.seals = JSON.stringify(allSealsList)
      delete ajaxParams.status
      delete ajaxParams.tmpContentType
      let res: any = {}
      if (ajaxParams.id) {
        res = await modifyEleTemplateManage(ajaxParams)
      } else {
        res = await createEleTemplateManage(ajaxParams)
      }
      if (res.status) {
        if (ajaxParams.id) {
          ElMessage.success('已成功保存草稿')
        } else {
          ElMessage.success('已成功保存草稿')
          formData.id = res.data
        }
        return false
      } else {
        ElMessage(res.message)
        return false
      }
    }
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
      label: '状态',
      property: 'status',
      type: 'select',
      options: statusOptions.value,
    },
    {
      label: '更新时间',
      property: 'lastUpdateDt',
      type: 'date',
    },
    {
      label: '请输入电子签模板ID/电子签模板名称关键字',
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
    statusOptions,
  }
}
