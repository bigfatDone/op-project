import { useFormPermission, useSubFormPermission } from '@oppein-component-plus/hooks'
import { computed, onUnmounted, reactive, watchEffect } from 'vue'
import type { FormRules } from 'element-plus'
import type { FormData } from './form'

export function useCurdDemoPermission(formData: FormData) {
  const { permission, getField, createRules } = useFormPermission<FormData>(formData)
  const { subPermission, getSubField, createSubRules } = useSubFormPermission<{ subVal: string, text: string }, 'subList'>({ subVal: '', text: '' }, 'subList')

  // 表单校验规则写在baseRules
  const _baseRules = reactive<FormRules<FormData>>({
    name: [
      { required: true, message: '请输入名称', trigger: 'blur' },
      { min: 4, message: '长度不能超过4个字符', trigger: 'blur' },
    ],
    appCode10: [
      { required: true, message: '请输入appCode10', trigger: 'blur' },
    ],
    appCode9: [
      { required: true, message: '请输入appCode10', trigger: 'blur' },
    ],
  })
  const _subRules = reactive<FormRules<{ subVal: string, text: string }>>({
    text: [
      { min: 4, message: '长度不能超过4个字符', trigger: 'blur' },
    ],
  })

  const _rules = createRules(_baseRules)
  const subRules = createSubRules(_subRules)

  const rules = computed(() => {
    return {
      ..._rules.value,
      ...subRules.value,
    }
  })

  // formData数据变更影响字段显影和校验相关逻辑, 如果不需要可以删掉
  /** START */
  const stop = watchEffect(() => {
    formData.subList.forEach((item, index) => {
      if (item.subVal) {
        getSubField('text', index).required()
      }
      else {
        getSubField('text', index).none()
      }
    })
    console.log(rules.value)
  })
  /** END */

  onUnmounted(() => {
    stop()
  })

  return {
    permission,
    subPermission,
    rules,
  }
}
