import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import type { FormInstance } from 'element-plus'
import { ElMessage } from 'element-plus'
import type { Ref } from 'vue'
import { computed, reactive, ref } from 'vue'
import { createPayCenterSubMerchant, updatePayCenterSubMerchant } from '../api'

import { useFormValidate } from '@oppein-component-plus/hooks'
import { updateObject } from '@oppein-component-plus/utils'

export interface FormData {
  id: string
  orgId: string
  merchantType: string
  spMerchantNo: string
  subMerchantNo: string
  companyName: string
  merchantName: string
  merchantLogoUrl: string
  status: string
  remark: string
  bankNo: string
  extendParams: string
  bankName: string
  bankBranchName: string
  signingId: string
}

export function usePayCenterSubMerchantForm() {
  const formRef: Ref<FormInstance | null> = ref(null)
  const { validate } = useFormValidate(formRef)

  /** **** 表单options */

  const merchantTypeOptions = ref<SelectOptions>([
    { label: '微信', value: 'WX' },
    { label: '支付宝', value: 'ALIPAY' },
    { label: '微信服务商', value: 'WX_SP' },
    { label: '银联在线支付', value: 'UP_ONLINE' },
    { label: '银联线下支付', value: 'UP_OFFLINE' },
  ])

  const statusOptions = ref<SelectOptions>([
    { label: '未启用', value: 0 },
    { label: '启用', value: 1 },
    { label: '已注销', value: -1 },
  ])

  // 从这里开始实现options的获取

  // 获取字典数据

  /** *** 表单数据 */
  const formData = reactive<FormData>({
    id: '',
    orgId: '',
    merchantType: '',
    spMerchantNo: '',
    subMerchantNo: '',
    companyName: '',
    merchantName: '',
    merchantLogoUrl: '',
    status: '',
    remark: '',
    bankNo: '',
    extendParams: '',
    bankName: '',
    bankBranchName: '',
    signingId: '',
  })

  // 获取详情页数据
  async function getDetailData(id: string) {
    // FIXME: 根据需求处理详情对接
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
      const { status } = await updatePayCenterSubMerchant(formData)
      if (status) {
        ElMessage.success('保存成功')
      }
      return status
    }
    return valid
  }

  // 新增表单数据
  async function handleCreate(): Promise<boolean> {
    console.log(formData)
    // FIXME: 自行根据具体的后端接口修改逻辑
    const valid = await validate()
    if (valid) {
      const { status } = await createPayCenterSubMerchant(formData)
      if (status) {
        ElMessage.success('新增成功')
      }
      return status
    }
    return valid
  }

  // searchConfig主要提供给列表搜索组件使用
  const searchConfig = computed<FormConfig[]>(() => [
    {
      label: '主键ID',
      property: 'id',
      type: 'input',
    },
    {
      label: '归属经销商ID',
      property: 'orgId',
      type: 'input',
    },
    {
      label: '商户类型',
      property: 'merchantType',
      type: 'select',
      options: merchantTypeOptions.value,
    },
    {
      label: '服务商商户号',
      property: 'spMerchantNo',
      type: 'input',
    },
    {
      label: '子商户商户号',
      property: 'subMerchantNo',
      type: 'input',
    },
    {
      label: '子商户公司名称',
      property: 'companyName',
      type: 'input',
    },
    {
      label: '子商户名称',
      property: 'merchantName',
      type: 'input',
    },
    {
      label: '子商户LOGO',
      property: 'merchantLogoUrl',
      type: 'input',
    },
    {
      label: '子商户状态',
      property: 'status',
      type: 'select',
      options: statusOptions.value,
    },
    {
      label: '备注',
      property: 'remark',
      type: 'input',
    },
    {
      label: '银行卡号',
      property: 'bankNo',
      type: 'input',
    },
    {
      label: '拓展参数',
      property: 'extendParams',
      type: 'input',
    },
    {
      label: '所属银行',
      property: 'bankName',
      type: 'input',
    },
    {
      label: '所属支行',
      property: 'bankBranchName',
      type: 'input',
    },
    {
      label: '银联签约id',
      property: 'signingId',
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

    merchantTypeOptions,
    statusOptions,
  }
}
