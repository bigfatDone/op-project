import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import { ElMessage, type FormInstance } from 'element-plus'
import type { Ref } from 'vue'
import { computed, reactive, ref } from 'vue'

import { useFormValidate } from '@oppein-component-plus/hooks'
import { updateObject } from '@oppein-component-plus/utils'
import { createPayCenterClient, updatePayCenterClient } from '../api'

export interface FormData {
  id: string
  serviceName: string
  secret: string
  notifyWay: string
  payNotifyUrl: string
  refundNotifyUrl: string
  spPayNotifyUrl: string
  spRefundNotifyUrl: string
}

export function usePayCenterClientForm() {
  const formRef: Ref<FormInstance | null> = ref(null)
  const { validate } = useFormValidate(formRef)

  /** **** 表单options */

  const notifyWayOptions = ref<SelectOptions>([
    { label: '回调', value: 'CALLBACK' },
    { label: '事件', value: 'EVENT' },
  ])

  // 从这里开始实现options的获取

  // 获取字典数据

  /** *** 表单数据 */
  const formData = reactive<FormData>({
    id: '',
    serviceName: '',
    secret: '',
    notifyWay: '',
    payNotifyUrl: '',
    refundNotifyUrl: '',
    spPayNotifyUrl: '',
    spRefundNotifyUrl: '',
  })

  // 获取详情页数据
  async function setDetailData(data: FormData) {
    updateObject(formData, data)
  }

  // 表单编辑保存数据
  async function handleSave() {
    // FIXME: 自行根据具体的后端接口修改逻辑
    const valid = await validate()
    if (valid) {
      const res = await updatePayCenterClient(formData)
      if (res.status) {
        ElMessage.success('保存成功')
      }
      return res.status
    }
    return valid
  }

  // 新增表单数据
  async function handleCreate(): Promise<boolean> {
    const valid = await validate()
    if (valid) {
      const res = await createPayCenterClient(formData)
      if (res.status) {
        ElMessage.success('新增成功')
      }
      return res.status
    }
    return valid
  }

  // searchConfig主要提供给列表搜索组件使用
  const searchConfig = computed<FormConfig[]>(() => [
    {
      label: '应用名称',
      property: 'serviceName',
      type: 'input',
    },
    {
      label: '通信加密秘钥',
      property: 'secret',
      type: 'input',
    },
    {
      label: '通知方式',
      property: 'notifyWay',
      type: 'select',
      options: notifyWayOptions.value,
    },
    {
      label: '默认支付回调地址',
      property: 'payNotifyUrl',
      type: 'input',
    },
    {
      label: '默认退款回调地址',
      property: 'refundNotifyUrl',
      type: 'input',
    },
    {
      label: '商户支付回调地址',
      property: 'spPayNotifyUrl',
      type: 'input',
    },
    {
      label: '商户退款回调地址',
      property: 'spRefundNotifyUrl',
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

    notifyWayOptions,
  }
}
