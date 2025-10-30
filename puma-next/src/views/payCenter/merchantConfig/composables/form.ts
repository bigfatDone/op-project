import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import type { FormInstance } from 'element-plus'
import { ElMessage } from 'element-plus'
import type { Ref } from 'vue'
import { computed, reactive, ref } from 'vue'
import { createPayCenterMerchantConfig, deletePayCenterMerchantConfig, updatePayCenterMerchantConfig } from '../api'

import { useFormValidate } from '@oppein-component-plus/hooks'
import { updateObject } from '@oppein-component-plus/utils'

export interface FormData {
  id: string
  merchantNo: string
  merchantType: string
  name: string
  configParams: string
  bankNo: string
  bankName: string
  bankBranchName: string
  orgId: string
  signingId: string
  configured: string
}

export function usePayCenterMerchantConfigForm() {
  const formRef: Ref<FormInstance | null> = ref(null)
  const { validate } = useFormValidate(formRef)
  const router = useRouter()

  /** **** 表单options */

  const merchantTypeOptions = ref<SelectOptions>([
    { label: '微信', value: 'WX' },
    { label: '支付宝', value: 'ALIPAY' },
  ])

  // 从这里开始实现options的获取

  // 获取字典数据

  /** *** 表单数据 */
  const formData = reactive<FormData>({
    id: '',
    merchantNo: '',
    merchantType: '',
    name: '',
    configParams: '',
    bankNo: '',
    bankName: '',
    bankBranchName: '',
    orgId: '',
    signingId: '',
    configured: '',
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
      const { status } = await updatePayCenterMerchantConfig(formData)
      if (status) {
        ElMessage.success('保存成功')
      }
      return status
    }
    return valid
  }
  // 表单删除数据
  async function handleDeleteOne(row: any): Promise<boolean> {
    console.log(formData)
    const { status } = await deletePayCenterMerchantConfig([row.id])
    if (status) {
      ElMessage.success('删除成功')
    }
    return status
  }

  // 新增表单数据
  async function handleCreate(): Promise<boolean> {
    console.log(formData)
    // FIXME: 自行根据具体的后端接口修改逻辑
    const valid = await validate()
    if (valid) {
      const { status } = await createPayCenterMerchantConfig(formData)
      if (status) {
        ElMessage.success('新增成功')
      }
      return status
    }
    return valid
  }
  // 跳转到子商户页面
  function toSubView(row: { merchantNo: string }) {
    router.push({
      name: 'PayCenterSubMerchantList',
      query: {
        spMerchantNo: row.merchantNo,
      },
    })
  }
  // searchConfig主要提供给列表搜索组件使用
  const searchConfig = computed<FormConfig[]>(() => [
    {
      label: '渠道商分配的商户ID',
      property: 'merchantNo',
      type: 'input',
    },
    {
      label: '商户类型',
      property: 'merchantType',
      type: 'select',
      options: merchantTypeOptions.value,
    },
    {
      label: '商户名称',
      property: 'name',
      type: 'input',
    },
    {
      label: '参数',
      property: 'configParams',
      type: 'input',
    },
    {
      label: '银行卡号',
      property: 'bankNo',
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
      label: '经销商组织id',
      property: 'orgId',
      type: 'input',
    },
    {
      label: '银联签约id',
      property: 'signingId',
      type: 'input',
    },
    {
      label: '银联是否已配置',
      property: 'configured',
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
    handleDeleteOne,
    toSubView,

    merchantTypeOptions,
  }
}
