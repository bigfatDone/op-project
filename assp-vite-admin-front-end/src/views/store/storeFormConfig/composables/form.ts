import type { Ref } from 'vue'
import { computed, reactive, ref } from 'vue'
import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import { useDictData, useFormValidate } from '@oppein-component-plus/hooks'
import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'

import { updateObject } from '@oppein-component-plus/utils'

import { readStoreFormConfigDetail } from '../api'
import { FieldData } from '/@/views/store/storeFormConfig/composables/fieldData.ts'

export interface FormData {
  id: string
  formType: string
  belongMarketClassify: string
  updateByName: string
  createDate: string
  createByName: string
}

export interface FieldItem {
  label: string
  field: string
  type: string
  write: boolean
  read: boolean
  required: boolean
  none: boolean
  sourceKey?: string
  option: any[]
}

export function useStoreStoreFormConfigForm() {
  const formRef: Ref<FormInstance | null> = ref(null)
  const { validate } = useFormValidate(formRef)

  /** **** 表单options */
  const formTypeOptions = ref<SelectOptions>([])

  const belongMarketClassifyOptions = ref<SelectOptions>([])

  // 从这里开始实现options的获取
  /** **** 字典数据 */
  const { getDictData } = useDictData(['ROOT_market_classify', 'ROOT_FORM_TYPE'])
  getDictData(['ROOT_market_classify', 'ROOT_FORM_TYPE']).then(({ ROOT_market_classify, ROOT_FORM_TYPE }) => {
    console.log('字典数据', ROOT_market_classify, ROOT_FORM_TYPE)
    formTypeOptions.value = ROOT_FORM_TYPE.value.map((item: any) => ({ label: item.label, value: item.value }))
    belongMarketClassifyOptions.value = ROOT_market_classify.value.map((item: any) => ({ label: item.label, value: item.value }))
  })

  // 获取字典数据

  /** *** 表单数据 */

  const route = useRoute()
  const _FieldData = computed(() => FieldData[route.query.formType as string])
  const formData = ref<FieldItem[]>(_FieldData.value)
  function setValueFromFetchData(item: any, field: any) {
    if (field) {
      item.read = field.read
      item.write = field.write
      item.required = field.required
      item.none = field.none
      item.option = field.option
      item.children = field.children
    }
    return item
  }

  // 获取详情页数据
  async function getDetailData() {
    // FIXME: 根据需求处理详情对接
    const route = useRoute()
    const { status, data } = await readStoreFormConfigDetail({
      id: route.query.id,
      belongMarketClassify: route.query.belongMarketClassify,
      formType: route.query.formType,
    })
    if (status) {
      const _formConfigJson = JSON.parse(data.formConfigJson)
      _FieldData.value.map((item: any) => {
        const field = _formConfigJson.find((_: any) => _.field === item.field)
        // 默认认为只有两级列表，存在子集，循环更新
        if (item.children && Array.isArray(item.children) && item.children.length > 0) {
          item.children = item.children.map((child: any) =>
            setValueFromFetchData(
              child,
              field.children.find((_: any) => _.field === child.field)
            )
          )
          return item
        } else {
          return setValueFromFetchData(item, field)
        }
      })
      formData.value = _FieldData.value

      console.log('表单详情数据', _FieldData.value)
      // updateObject(formData, _FieldData.value)
      return {
        ...data,
        formConfigJson: _FieldData.value,
      }
    }
  }
  async function setDetailData(data: FormData) {
    updateObject(formData, data)
  }

  // 表单编辑保存数据
  async function handleSave(): Promise<boolean> {
    // console.log(formData)
    // FIXME: 自行根据具体的后端接口修改逻辑
    const valid = await validate()
    if (valid) {
      ElMessage.success('保存成功')
    }
    return valid
  }

  // 新增表单数据
  async function handleCreate(): Promise<boolean> {
    // console.log(formData)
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
      label: '表单类型',
      property: 'formType',
      type: 'select',
      options: formTypeOptions.value,
    },
    {
      label: '所属事业部',
      property: 'belongMarketClassify',
      type: 'select',
      options: belongMarketClassifyOptions.value,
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

    formTypeOptions,
    belongMarketClassifyOptions,
  }
}
