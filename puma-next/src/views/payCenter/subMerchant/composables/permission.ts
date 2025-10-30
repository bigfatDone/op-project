import { useFormPermission } from '@oppein-component-plus/hooks'
import type { FormRules } from 'element-plus'
import { onUnmounted, reactive, watchEffect } from 'vue'
import type { FormData } from './form'

export function usePayCenterSubMerchantPermission(formData: FormData) {
  const { permission, getField, createRules } = useFormPermission(formData)

  // 表单校验规则写在baseRules
  const baseRules = reactive<FormRules<FormData>>({})

  const rules = createRules(baseRules)

  // formData数据变更影响字段显影和校验相关逻辑, 如果不需要可以删掉
  /** START */
  const stopWatch = watchEffect(() => {
    // 使用getField获取字典控制对象，可以控制对象的显隐
  })
  getField('merchantType').required()
  getField('subMerchantNo').required()
  getField('spMerchantNo').required()
  getField('companyName').required()
  getField('status').required()
  getField('extendParams').required()

  onUnmounted(() => {
    stopWatch()
  })
  /** END */

  return {
    permission,
    rules,
  }
}
