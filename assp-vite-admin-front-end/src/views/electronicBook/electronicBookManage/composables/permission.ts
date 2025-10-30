import { useFormPermission } from '@oppein-component-plus/hooks'
import type { FormRules } from 'element-plus'
import { reactive } from 'vue'
import type { FormData } from './form'

export function useElectronicBookManagePermission(formData: FormData) {
  const { permission, createRules } = useFormPermission(formData)

  // 表单校验规则写在baseRules
  const baseRules = reactive<FormRules<FormData>>({})

  const rules = createRules(baseRules)

  return {
    permission,
    rules,
  }
}
