import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import type { FormInstance } from 'element-plus'
import { ElMessage } from 'element-plus'
import type { Ref } from 'vue'
import { computed, reactive, ref } from 'vue'

import { useFormValidate } from '@oppein-component-plus/hooks'
import { updateObject } from '@oppein-component-plus/utils'
import { bindPayChannel, createPaymentChannelConfig, getMerchantList, updatePaymentChannelConfig } from '../api'

export interface FormData {
  id: string
  channelType: string
  appCode: string
  subAppCode: string
  extendParams: string
  merchantId: string
  status: string
  remark: string
  orgId: string
  validTimes: number
}
export interface BindFormData {
  id: string
  merchantId: string
  orgId: string
}
export function usePaymentChannelConfigForm() {
  const formRef: Ref<FormInstance | null> = ref(null)
  const { validate } = useFormValidate(formRef)

  /** **** 表单options */

  const statusOptions = ref<SelectOptions>([
    { value: 'DELETE', label: '停止使用' },
    { value: 'DEFAULT', label: '使用中' },
  ])
  const channelTypeOptions = ref<SelectOptions>([
    // 微信渠道
    { value: 'CHANNEL_WX_NATIVE', label: '微信原生扫码支付' },
    { value: 'CHANNEL_WX_JSAPI', label: '微信公众号支付' },
    { value: 'CHANNEL_WX_MINIAPP', label: '微信小程序支付' },
    { value: 'CHANNEL_WX_APP', label: '微信APP支付' },
    { value: 'CHANNEL_WX_MWEB', label: '微信H5支付' },
    { value: 'CHANNEL_WX_ENTPAY', label: '企业红包' },
    // bpm渠道
    { value: 'CHANNEL_BPM_CHARGE', label: 'bpm费用' },
    { value: 'CHANNEL_BPM_SUBSIDY', label: 'bpm补贴' },
    // 微信服务商
    { value: 'CHANNEL_WX_NATIVE_SP', label: '微信原生扫码支付(服务商)' },
    { value: 'CHANNEL_WX_JSAPI_SP', label: '微信公众号支付(服务商)' },
    { value: 'CHANNEL_WX_MINIAPP_SP', label: '微信小程序支付(服务商)' },
    { value: 'CHANNEL_WX_APP_SP', label: '微信APP支付(服务商)' },
    { value: 'CHANNEL_WX_MWEB_SP', label: '微信H5支付(服务商)' },
    // 银联
    { value: 'CHANNEL_UNION_PAY_ONLINE', label: '银联在线支付' },
    { value: 'CHANNEL_UNION_PAY_OFFLINE', label: '银联线下POS机支付' },
  ])
  /** *** 表单数据 */
  const formData = reactive<FormData>({
    id: '',
    channelType: '',
    appCode: '',
    subAppCode: '',
    extendParams: '',
    merchantId: '',
    status: '',
    orgId: '',
    remark: '',
    validTimes: 0,
  })

  // 获取详情页数据
  async function setDetailData(data: FormData) {
    updateObject(formData, data)
  }

  // 表单编辑保存数据
  async function handleSave(): Promise<boolean> {
    console.log(formData)
    const valid = await validate()
    if (valid) {
      const { status } = await updatePaymentChannelConfig(formData)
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
    const valid = await validate()
    if (valid) {
      const { status } = await createPaymentChannelConfig(formData)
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
      label: '渠道类型',
      property: 'channelType',
      type: 'select',
      options: channelTypeOptions.value,
    },
    {
      label: '应用编码',
      property: 'appCode',
      type: 'input',
    },
    {
      label: '子应用编码',
      property: 'subAppCode',
      type: 'input',
    },
    {
      label: '渠道额外配置参数',
      property: 'extendParams',
      type: 'input',
    },
    {
      label: '支付渠道默认配置商户id',
      property: 'merchantId',
      type: 'input',
    },
    {
      label: '渠道状态',
      property: 'status',
      type: 'select',
      options: statusOptions.value,
    },
    {
      label: '备注',
      property: 'remark',
      type: 'input',
    },
  ])

  return {
    formRef,
    searchConfig,
    formData,
    handleSave,
    handleCreate,
    setDetailData,

    statusOptions,
    channelTypeOptions,
  }
}
export function useBindConfigForm() {
  const formRef: Ref<FormInstance | null> = ref(null)
  const { validate } = useFormValidate(formRef)

  /** **** 表单options */
  const merchantOptions = ref<SelectOptions>([])
  // 从这里开始实现options的获取
  function getMerchantIdList() {
    getMerchantList({
      pageNo: 1,
      pageSize: 50,
    }).then((res) => {
      merchantOptions.value = res.data.records.map((item: any) => ({
        label: item.name,
        value: item.id,
      }))
    })
  }
  // 获取字典数据
  getMerchantIdList()
  /** *** 表单数据 */
  const formData = reactive<BindFormData>({
    id: '',
    merchantId: '',
    orgId: '',
  })

  // 获取详情页数据
  async function setDetailData(data: BindFormData) {
    updateObject(formData, data)
  }

  // 表单关联保存数据
  async function handleBind(): Promise<boolean> {
    console.log(formData)
    const valid = await validate()
    if (valid) {
      const { status, message } = await bindPayChannel({ ...formData, channelId: formData.id, id: undefined })
      if (status) {
        ElMessage.success('关联成功')
      } else {
        ElMessage.error(message)
      }
      return status
    }
    return valid
  }

  return {
    formRef,
    formData,
    setDetailData,
    handleBind,

    merchantOptions,
  }
}
