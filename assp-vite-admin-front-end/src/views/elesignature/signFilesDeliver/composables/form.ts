import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import type { FormInstance } from 'element-plus'
import { ElMessage } from 'element-plus'
import type { Ref } from 'vue'
import { computed, reactive, ref } from 'vue'
import { useUserStore } from '/@/store/modules/user.ts'
import useClassifyData from '/@/views/elesignature/hooks/classifyData'
import useElesignData from '/@/views/elesignature/hooks/elesignData'

import { useFormValidate } from '@oppein-component-plus/hooks'
import { updateObject } from '@oppein-component-plus/utils'

import { createSignFilesDeliver, updateSignFilesDeliver } from '../api'

export interface FormData {
  id: string
  name: string
  belongMarketClassify: string
  belongMarketClassifyName: string
  type: string
  status: string
  receiveRange: any
  requiredDesc: string
}

export function useSignFilesDeliverForm() {
  const formRef: Ref<FormInstance | null> = ref(null)
  const { validate } = useFormValidate(formRef)
  const { templateTypeList, dataStatusList } = useElesignData()

  /** **** 表单options */

  const belongMarketClassifyOptions = ref<SelectOptions>([])

  const typeOptions = ref<SelectOptions>(templateTypeList.value)

  const statusOptions = ref<SelectOptions>(dataStatusList.value)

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
  const formData = reactive<FormData>({
    id: '',
    name: '',
    belongMarketClassify: '',
    belongMarketClassifyName: '',
    type: '',
    status: '',
    receiveRange: {},
    requiredDesc: '',
  })

  const loading = ref(false)

  // 获取详情页数据
  async function getDetailData(data: any) {
    // FIXME: 根据需求处理详情对接
    for (let key in data) {
      if (key === 'receiveRange') {
        data[key] = JSON.parse(data[key])
      }
    }
    if (data) {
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
      let ajaxParams = Object.assign({}, formData)
      ajaxParams.receiveRange = JSON.stringify(ajaxParams.receiveRange)
      const res = await updateSignFilesDeliver(ajaxParams)
      if (res.status) {
        ElMessage.success('活动已成功发布！')
      }
    }
    return valid
  }

  // 新增表单数据
  async function handleCreate(): Promise<boolean> {
    // FIXME: 自行根据具体的后端接口修改逻辑
    const valid = await validate()
    if (valid) {
      let ajaxParams = Object.assign({}, formData)
      ajaxParams.receiveRange = JSON.stringify(ajaxParams.receiveRange)
      const res = await createSignFilesDeliver(ajaxParams)
      if (res.status) {
        ElMessage.success('活动已成功发布！')
      }
    }
    return valid
  }

  // searchConfig主要提供给列表搜索组件使用
  const searchConfig = computed<FormConfig[]>(() => {
    if (isMarket.value) {
      return [
        {
          label: '资料类型',
          property: 'type',
          type: 'select',
          options: typeOptions.value,
        },
        {
          label: '签署资料发布ID/签署资料发布名称关键字',
          property: 'keyword',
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
          label: '更新时间',
          property: 'publishDt',
          type: 'date',
        },
        {
          label: '签署资料发布ID/签署资料发布名称关键字',
          property: 'keyword',
          type: 'input',
        },
      ]
    }
  })
  return {
    formRef,
    searchConfig,
    formData,
    loading,
    handleSave,
    handleCreate,
    getDetailData,
    setDetailData,
    getUserClassifyData,

    belongMarketClassifyOptions,
    typeOptions,
    isMarket,
  }
}
