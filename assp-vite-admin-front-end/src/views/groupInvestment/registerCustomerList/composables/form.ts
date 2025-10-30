import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import type { FormInstance } from 'element-plus'
import { ElMessage } from 'element-plus'
import type { Ref } from 'vue'
import { computed, reactive, ref } from 'vue'

import { useFormValidate } from '@oppein-component-plus/hooks'
import { updateObject } from '@oppein-component-plus/utils'

import { createGroupInvestmentRegisterCustomer, readGroupInvestmentRegisterCustomerDetail } from '../api'
import { brandCategories } from './contract'

export interface FormData {
  customerName: string
  customerMobile: string
  intendedProvince: string
  intendedCity: string
  intendedCounty: string
  intendedProvinceCode: string
  intendedCityCode: string
  intendedCountyCode: string
  intendedBrandCategoryCode: string
  intendedBrandCategoryName: string
  channel: string
  sourceChannel: string
  remark: string
}

export function useGroupInvestmentRegisterCustomerForm() {
  const formRef: Ref<FormInstance | null> = ref(null)
  const { validate } = useFormValidate(formRef)

  /** **** 表单options */

  const channelOptions = ref<SelectOptions>([
    { label: '零售', value: 'RETAIL' },
    { label: '整装', value: 'OVERALL' },
  ])

  const sourceChannelOptions = ref<SelectOptions>([
    { label: '集团官网', value: 'GROUP' },
    { label: '微信公众号', value: 'WECHAT' },
    { label: '手动录入', value: 'MANUAL' },
  ])

  const assignTypeOptions = ref<SelectOptions>([
    { label: '未分配', value: 'UNASSIGN' },
    { label: '已分配', value: 'ASSIGNED' },
  ])
  const intendedBrandCategoryOptions = ref<SelectOptions>(brandCategories)

  // 从这里开始实现options的获取

  // 获取字典数据

  /** *** 表单数据 */
  const formData = reactive<FormData>({
    customerName: '',
    customerMobile: '',
    intendedCountyCode: '',
    intendedProvince: '',
    intendedCity: '',
    intendedCounty: '',
    intendedProvinceCode: '',
    intendedCityCode: '',
    intendedBrandCategoryCode: '',
    intendedBrandCategoryName: '',
    channel: '',
    sourceChannel: 'MANUAL',
    remark: '',
  })

  // 获取详情页数据
  async function getDetailData(id: string) {
    const res = await readGroupInvestmentRegisterCustomerDetail(id)
    if (res.status) {
      updateObject(formData, res.data)
    }
  }

  // 表单编辑保存数据
  async function handleSave(): Promise<boolean> {
    const valid = await validate()
    if (valid) {
      ElMessage.success('保存成功')
    }
    return valid
  }

  // 新增表单数据
  async function handleCreate(): Promise<boolean> {
    const valid = await validate()
    if (valid) {
      const params: Omit<FormData, 'intendedBrandCategoryCode' | 'intendedBrandCategoryName'> & {
        intendedBrandCategoryCodes?: string[]
        intendedBrandCategoryNames?: string[]
      } = {
        ...unref(formData),
        intendedBrandCategoryCodes: [formData.intendedBrandCategoryCode],
        intendedBrandCategoryNames: [formData.intendedBrandCategoryName],
      }
      const { status } = await createGroupInvestmentRegisterCustomer(params)
      if (status) {
        ElMessage.success('新增成功')
      } else {
        ElMessage.error('新增失败')
      }
      return status
    }
    return valid
  }

  // 切换品牌品类决定招商渠道的值
  function handleBrandCategoryChange(value: string) {
    const pick = intendedBrandCategoryOptions.value.find((item) => item.value === value)
    if (pick) {
      formData.intendedBrandCategoryName = pick.label
      if (['欧派整装大家居', '欧铂丽整装大家居', '铂尼思大家居'].includes(pick.value as string)) {
        formData.channel = 'OVERALL'
      } else {
        formData.channel = 'RETAIL'
      }
    }
  }

  // searchConfig主要提供给列表搜索组件使用
  const searchConfig = computed<FormConfig[]>(() => [
    {
      label: '客户姓名',
      property: 'customerName',
      type: 'input',
    },
    {
      label: '客户手机号码',
      property: 'customerMobile',
      type: 'input',
    },
    {
      label: '欲投资省级',
      property: 'intendedProvinceCode',
      type: 'region',
    },
    {
      label: '欲投资市级',
      property: 'intendedCityCode',
      type: 'region',
    },
    {
      label: '欲投资县级',
      property: 'intendedCountyCode',
      type: 'region',
    },
    {
      label: '欲投资品牌-品类',
      property: 'intendedBrandCategoryCode',
      type: 'select',
      options: intendedBrandCategoryOptions.value,
    },
    {
      label: '招商渠道',
      property: 'channel',
      type: 'select',
      options: channelOptions.value,
    },
    {
      label: '来源渠道',
      property: 'sourceChannel',
      type: 'select',
      options: sourceChannelOptions.value,
    },
    {
      label: '创建时间',
      property: 'createDt',
      type: 'date',
    },
    {
      label: '分配状态',
      property: 'assignType',
      type: 'select',
      options: assignTypeOptions.value,
    },
  ])

  return {
    formRef,
    searchConfig,
    formData,
    handleSave,
    handleCreate,
    getDetailData,

    channelOptions,
    sourceChannelOptions,
    intendedBrandCategoryOptions,
    handleBrandCategoryChange,
  }
}
