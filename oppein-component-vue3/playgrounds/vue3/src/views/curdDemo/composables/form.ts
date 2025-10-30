import type { Ref } from 'vue'
import { computed, reactive, ref } from 'vue'
import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'
import type { UploadFile } from '@oppein-component-plus/hooks'
import { useDictData, useFormValidate } from '@oppein-component-plus/hooks'
import { updateObject } from '@oppein-component-plus/utils'
import { readCurdDemoDetail } from '../api'

export interface FormData {
  id?: string
  name: string
  appCode: string
  appCode1: string
  appCode2: string[]
  appCode3: string
  appCode4: string
  subList: { subVal: string, text: string }[]
  appCode5: string
  appCode6: string
  appCode7: string
  appCode8: string
  appCode9: string
  appCode10: string
  status: string
  createDt: string
}

export function useCurdDemoForm() {
  const formRef: Ref<FormInstance | null> = ref(null)
  const { validate } = useFormValidate(formRef)

  /** **** 表单options */
  const cityOptions = ref<SelectOptions>([])
  const categoryOptions = ref<SelectOptions>([])
  const channelOptions = ref<SelectOptions>([])
  const fromChannelOptions = ref<SelectOptions>([])
  // 从这里开始实现options的获取

  // 获取字典数据
  const { getDictData } = useDictData(['ROOT_SEX'])
  getDictData().then((data) => {
    cityOptions.value = data.ROOT_SEX.value
  })

  /** *** 表单数据 */
  const formData = reactive<FormData>({
    name: '123123',
    status: '',
    appCode: '',
    appCode1: '1',
    appCode2: [
      '2',
    ],
    subList: [{ subVal: '1', text: '' }],
    appCode3: '110101001000',
    appCode4: '',
    appCode5: '',
    appCode6: '',
    appCode7: '',
    appCode8: '',
    appCode9: '',
    appCode10: '1231123121231212312123121231212312123121231212312123121231212312123122sdfasdfasdfasdfasdf1231123121231212312123121231212312123121231212312123121231212312123122sdfasdfasdfasdfasdf1231123121231212312123121231212312123121231212312123121231212312123122sdfasdfasdfasdfasdf1231123121231212312123121231212312123121231212312123121231212312123122sdfasdfasdfasdfasdf',
    createDt: '',
  })

  // 获取详情页数据
  async function getDetailData(id: string) {
    const res = await readCurdDemoDetail(id)
    console.log(res)
  }
  async function setDetailData(data: FormData) {
    updateObject(formData, data)
  }

  // 表单提交
  async function handleSave() {
    console.log(formData)
    const valid = await validate()
    return valid
  }

  // 新增表单数据
  async function handleCreate() {
    console.log(formData)
    if (!formRef.value) {
      return false
    }

    const valid = await formRef.value.validate()
    if (valid) {
      try {
        ElMessage.success('新增成功')
      }
      catch (err) {
        console.log(err)
        return false
      }
    }
    return valid
  }

  // searchConfig主要提供给列表搜索组件使用
  const searchConfig = computed<FormConfig[]>(() => [
    {
      label: '描述',
      property: 'name',
      type: 'region',
      level: 2,
    },
    {
      label: 'appCode',
      property: 'appCode',
    },
    {
      label: 'status',
      property: 'status',
      type: 'select',
      options: [
        { label: '启用', value: true },
        { label: '禁用', value: false },
      ],
    },
    {
      label: 'createDt',
      property: 'createDt',
      type: 'date',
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

    cityOptions,
    categoryOptions,
    channelOptions,
    fromChannelOptions,
  }
}
