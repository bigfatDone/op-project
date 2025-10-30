import { useFormPermission } from '@oppein-component-plus/hooks'
import { computed, reactive } from 'vue'
import type { FormItemRule, FormRules } from 'element-plus'
import type { FormData } from './form'

export function useStoreManagePermission(formData: FormData) {
  const { permission, requiredRules, getField } = useFormPermission(formData)

  // 表单校验规则写在baseRules
  const baseRules = reactive<FormRules<FormData>>({
  })

  const rules = computed(() => {
    const _rules: Record<string, FormItemRule[]> = {} as Record<string, FormItemRule[]>
    // 合并 baseRules 和 requiredRules
    Object.keys(baseRules).forEach((key) => {
      _rules[key] = baseRules[key as keyof FormData] as FormItemRule[]
    })

    Object.keys(requiredRules.value).forEach((key) => {
      if (_rules[key]) {
        _rules[key] = _rules[key].concat(requiredRules.value[key as keyof FormData])
      }
      else {
        _rules[key] = requiredRules.value[key as keyof FormData]
      }
    })
    return _rules
  })

  return {
    permission,
    rules,
  }
}
