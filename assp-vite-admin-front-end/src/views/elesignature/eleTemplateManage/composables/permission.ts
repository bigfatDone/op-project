import { useFormPermission } from '@oppein-component-plus/hooks'
import type { FormRules } from 'element-plus'
import { onUnmounted, reactive, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import type { FormData } from './form'

export function useEleTemplateManagePermission(formData: FormData) {
  const { permission, getField, createRules } = useFormPermission(formData)

  const route = useRoute()
  // 表单校验规则写在baseRules
  const baseRules = reactive<FormRules<FormData>>({
    name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
    belongMarketClassify: [{ required: true, message: '请选择所属事业部', trigger: 'change' }],
    type: [{ required: true, message: '请选择模板类型', trigger: 'change' }],
    content: [{ required: true, message: '请添加PDF文件', trigger: 'change' }],
  })

  const rules = createRules(baseRules)

  // formData数据变更影响字段显影和校验相关逻辑, 如果不需要可以删掉
  /** START */
  const stopWatch = watchEffect(() => {
    // 使用getField获取字典控制对象，可以控制对象的显隐
    if (route.params.type !== 'add') {
      getField('name').readonly()
      getField('belongMarketClassify').readonly()
      getField('type').readonly()
    }
  })

  onUnmounted(() => {
    stopWatch()
  })
  /** END */

  return {
    permission,
    rules,
  }
}
