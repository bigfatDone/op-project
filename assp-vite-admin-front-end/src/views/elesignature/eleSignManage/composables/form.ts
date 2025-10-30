import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import type { FormInstance } from 'element-plus'
import { ElMessage } from 'element-plus'
import type { Ref } from 'vue'
import { computed, reactive, ref } from 'vue'
import useClassifyData from '/@/views/elesignature/hooks/classifyData'

import { useFormValidate } from '@oppein-component-plus/hooks'
import { updateObject } from '@oppein-component-plus/utils'

import { useRoute } from 'vue-router'
import { readEleSignManageDetail } from '../api'

export interface FormData {
  id: string
  belongMarketClassify: string
  initiationDt: string
  insKey: string
  orgKey: string
  docKey: string
  signerKey: string
}

export function useEleSignManageForm() {
  const route = useRoute()
  const formRef: Ref<FormInstance | null> = ref(null)
  const { validate } = useFormValidate(formRef)

  /** **** 表单options */
  const belongMarketClassifyOptions = ref<SelectOptions>([])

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
    initiationDt: '',
    insKey: '',
    orgKey: '',
    docKey: '',
    signerKey: '',
  })

  const loading = ref(false)

  const isMyFilesDetail = computed(() => {
    return route.name === 'MyEleSign'
  })

  // 获取详情页数据
  async function getDetailData(id: string) {
    // FIXME: 根据需求处理详情对接
    const res = await readEleSignManageDetail(id)
    if (res.status) {
      updateObject(formData, res.data)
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
    console.log(formData)
    // FIXME: 自行根据具体的后端接口修改逻辑
    const valid = await validate()
    if (valid) {
      ElMessage.success('新增成功')
    }
    return valid
  }

  // searchConfig主要提供给列表搜索组件使用
  const searchConfig = computed<FormConfig[]>(() => {
    let searchConfigList: FormConfig[] = [
      {
        label: '所属事业部',
        property: 'belongMarketClassify',
        type: 'select',
        options: belongMarketClassifyOptions.value,
      },
      {
        label: '发起时间',
        property: 'initiationDt',
        type: 'date',
      },
      {
        label: '请输入电子签发布ID/电子签发布名称关键字',
        property: 'insKey',
        type: 'input',
      },
      {
        label: '请输入商场组织编码/商场名称关键字搜索',
        property: 'orgKey',
        type: 'input',
      },
      {
        label: '请输入文档标题/流程编号关键字搜索',
        property: 'docKey',
        type: 'input',
      },
      {
        label: '请输入待签署人姓名/待签署人手机号码关键词搜索',
        property: 'signerKey',
        type: 'input',
      },
    ]
    if (isMyFilesDetail.value) {
      searchConfigList = searchConfigList.filter((x) => ['initiationDt', 'docKey', 'signerKey'].includes(x.property))
    }
    return searchConfigList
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

    belongMarketClassifyOptions,
  }
}
