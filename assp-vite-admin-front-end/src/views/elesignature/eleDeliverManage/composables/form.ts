import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import type { FormInstance } from 'element-plus'
import { ElMessage } from 'element-plus'
import type { Ref } from 'vue'
import { computed, reactive, ref } from 'vue'

import { useDictData, useFormValidate } from '@oppein-component-plus/hooks'
import { updateObject } from '@oppein-component-plus/utils'
import eventBus from 'vue3-eventbus'

import { useRoute } from 'vue-router'
import {
  contractPubCommit,
  contractPubCommitInvestment,
  contractPubCreate,
  contractPubModify,
  contractPubRelaunchUpdate,
  readEleDeliverManageDetail,
} from '../api'
import useClassifyData from '/@/views/elesignature/hooks/classifyData'
import useElesignData from '/@/views/elesignature/hooks/elesignData'
export interface FormData {
  id: string
  belongMarketClassify: string
  type: string
  status: string
  wfStatus: string
  publishDt: string
  keyword: string
  province: any
  name: string
  categoryCodes: any
  departmentIds: any
  receiveRange: any
  tempName: string
  importTableData: any
  pubId: string
  belongMarketClassifyName: string
  businessId: string
  businessType: string
  dealerId: string
  needAudit: boolean
  wfCurNode: string
  category: any
  department: string
  provinceIds: any
  pubDesc: string
  positionIds: string
  tempBusinessKey: string
  tempVersion: string
  wfInstanceId: string
  wfTasksId: string
  assignees: string
  assignees2: string
}

export function useEleDeliverManageForm() {
  const route = useRoute()
  const formRef: Ref<FormInstance | null> = ref(null)
  const { validate } = useFormValidate(formRef)
  const { templateTypeList, deliverStatusList, deliverFlowStatusList } = useElesignData()

  const isCreatEditPage = computed(() => {
    return ['add', 'edit'].includes(route.params.type as string)
  })

  const isOnlyCreatePage = computed(() => {
    return ['add'].includes(route.params.type as string)
  })

  const isViewPage = computed(() => {
    return ['view'].includes(route.params.type as string)
  })

  const isViewAndNodePage = computed(() => {
    return ['view'].includes(route.params.type as string) || ['事业部负责人会签', '总经室审批'].includes(formData.wfCurNode)
  })

  const isCustomerCreatePage = computed(() => {
    return Boolean(['add'].includes(route.params.type as string) && route.query.customerId)
  })

  const isHandlePage = computed(() => {
    return ['task'].includes(route.params.type as string)
  })

  /** **** 表单options */
  const belongMarketClassifyOptions = ref<SelectOptions>([])

  const typeOptions = ref<SelectOptions>(templateTypeList.value)

  const statusOptions = ref<SelectOptions>(deliverStatusList.value)

  const wfStatusOptions = ref<SelectOptions>(deliverFlowStatusList.value.filter((x) => x.noShow != true))

  const categoryCodesOptions = ref<SelectOptions>([])

  // 从这里开始实现options的获取

  // 获取字典数据
  const { getUserClassify } = useClassifyData()
  getUserClassifyData()
  async function getUserClassifyData() {
    await getUserClassify().then((dictData) => {
      belongMarketClassifyOptions.value = dictData
    })
  }
  const { getDictData } = useDictData(['ROOT_ASSP_category'])
  getDictData().then((dictData) => {
    categoryCodesOptions.value = dictData['ROOT_ASSP_category'].value
  })

  /** *** 表单数据 */
  const formData = reactive<any>({
    id: '',
    status: '',
    pubId: '',
    name: '',
    belongMarketClassify: '',
    belongMarketClassifyName: '',
    category: [],
    categoryCodes: [],
    departmentIds: [],
    department: '欧派家居集团',
    type: '',
    receiveRange: {},
    positionIds: '',
    pubDesc: '',
    province: [],
    tempName: '',
    tempBusinessKey: '',
    tempVersion: '',
    importTableData: [],
    businessId: '',
    businessType: 'COMMON',
    dealerId: '',
    needAudit: false,
    wfCurNode: '',
    provinceIds: [],
    wfStatus: '',
    publishDt: '',
    keyword: '',
    wfInstanceId: '',
    wfTasksId: '',
    assignees: '',
    assignees2: '',
  })

  function dataFix(data: any) {
    return new Promise((resolve) => {
      for (let key in data) {
        switch (key) {
          case 'receiveRange': {
            data[key] = JSON.parse(data[key])
            break
          }
          case 'category': {
            data[key] = data[key].split(';')
            break
          }
          case 'categoryCodes': {
            data[key] = data[key].split(';')
            break
          }
          case 'departmentIds': {
            data[key] = [data[key]]
            break
          }
          case 'importTableData': {
            data[key] = []
            break
          }
          case 'province': {
            const provinceList = data.province.split(';')
            const provinceIdsList = data.provinceIds.split(';')
            let provinceArr: any[] = []
            provinceList.forEach((item: any, index: any) => {
              provinceArr.push({
                pids: provinceIdsList[index],
                pidsName: item,
              })
            })
            data[key] = provinceArr
            break
          }
        }
      }
      resolve(data)
    })
  }
  // 获取详情页数据
  async function getDetailData(id: string) {
    // FIXME: 根据需求处理详情对接
    const res: any = await readEleDeliverManageDetail(id)
    if (res.status) {
      const data: any = await dataFix(res.data)
      updateObject(formData, data)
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
      ElMessage.success('保存成功')
    }
    return valid
  }
  async function validateFormKey(type: string, needEventBus?: boolean): Promise<boolean> {
    let valid = await validate()
    if (valid && formData.importTableData.length === 0) {
      ElMessage.error('发布内容不能为空')
      valid = false
    }
    if (valid) {
      if (formData.importTableData.length === 0) {
        ElMessage('发布内容不能为空')
        // if (needEventBus) eventBus.emit('getValidateFormRes', false)
        return false
      }
      // if (type === 'publish') {
      //   // submitDialogVisible.value = true
      //   // $refs.flowCountersign.showCountersignDialog();
      //   // if (needEventBus) eventBus.emit('getValidateFormRes', false)
      //   return false
      // }
      // if (needEventBus) eventBus.emit('getValidateFormRes', true)
    } else {
      // if (needEventBus) eventBus.emit('getValidateFormRes', false)
      return false
    }
    return true
  }
  async function getSaveParams(type: string, importParams: any, saveType?: any) {
    let ajaxName = contractPubCreate
    let message = '您已成功保存草稿，可在草稿中再次编辑!'
    if (type === 'draft' && importParams.pubId > 0) {
      ajaxName = contractPubModify
      formData.id = importParams.pubId
    } else if (type === 'publish') {
      ajaxName = contractPubCommit
      if (isCustomerCreatePage.value) {
        ajaxName = contractPubCommitInvestment
      }
      message = '提交成功！'
      formData.id = importParams.pubId
    } else if (type === 'edit') {
      ajaxName = contractPubRelaunchUpdate
      message = '修改成功！'
      formData.id = importParams.pubId
    }
    let ajaxParams = Object.assign({}, formData)
    ajaxParams.receiveRange = JSON.stringify(ajaxParams.receiveRange)
    ajaxParams.pubId = importParams.pubId
    const provinceList = ajaxParams.province
    ajaxParams.province = []
    ajaxParams.provinceIds = []
    provinceList.forEach((item: any) => {
      ajaxParams.province.push(item.pidsName)
      ajaxParams.provinceIds.push(item.pids)
    })
    ajaxParams.province = ajaxParams.province.join(';')
    ajaxParams.provinceIds = ajaxParams.provinceIds.join(';')
    ajaxParams.departmentIds = ajaxParams.departmentIds.join(';')
    ajaxParams.category = ajaxParams.category.join(';')
    ajaxParams.categoryCodes = ajaxParams.categoryCodes.join(';')
    if (saveType && saveType.type === 'edit') {
      ajaxParams.assignees = saveType.user.join(',')
    }
    const classsifyObj = belongMarketClassifyOptions.value.find((x: any) => x.value === formData.belongMarketClassify)
    if (classsifyObj) {
      ajaxParams.belongMarketClassifyName = classsifyObj.label
    }
    delete ajaxParams.importTableData
    return { ajaxName, ajaxParams, message }
  }
  // 新增表单数据
  async function handleCreate(type: string, importParams: any, saveType?: any): Promise<{ valid: boolean; res: any }> {
    // FIXME: 自行根据具体的后端接口修改逻辑
    const valid = await validateFormKey(type)
    let res: any = null
    if (valid) {
      const { ajaxName, ajaxParams, message } = await getSaveParams(type, importParams, saveType)
      res = await ajaxName(ajaxParams)
      if (res.status) {
        ElMessage.success(message)
        if (type === 'edit') {
          eventBus.emit('getSaveEleDeliverRes', true)
        }
      } else {
        if (type === 'edit') {
          eventBus.emit('getSaveEleDeliverRes', false)
        }
      }
    }
    return { valid, res }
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
      label: '电子签类型',
      property: 'type',
      type: 'select',
      options: typeOptions.value,
    },
    {
      label: '发布状态',
      property: 'status',
      type: 'select',
      options: statusOptions.value,
    },
    {
      label: '流程状态',
      property: 'wfStatus',
      type: 'select',
      options: wfStatusOptions.value,
    },
    {
      label: '发布时间',
      property: 'publishDt',
      type: 'date',
    },
    {
      label: '电子签发布ID/电子签发布名称关键字',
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
    wfStatusOptions,
    categoryCodesOptions,
    isCreatEditPage,
    isOnlyCreatePage,
    isViewPage,
    isCustomerCreatePage,
    isHandlePage,
    isViewAndNodePage,
  }
}
