import { useFormPermission } from '@oppein-component-plus/hooks'
import type { FormRules } from 'element-plus'
import { onUnmounted, reactive, watchEffect } from 'vue'
import type { FormData } from './form'

export function useEleDeliverManagePermission(formData: FormData) {
  const { permission, getField, createRules } = useFormPermission(formData)

  // 表单校验规则写在baseRules
  const baseRules = reactive<FormRules<FormData>>({
    name: [{ required: true, message: '请输入电子签发布名称', trigger: 'change' }],
    belongMarketClassify: [{ required: true, message: '请选择所属事业部', trigger: 'change' }],
    categoryCodes: [{ required: true, message: '请选择发布品类', trigger: 'change' }],
    province: [{ required: true, message: '请添加发布省份', trigger: 'change' }],
    departmentIds: [{ required: true, message: '请选择发布部门', trigger: 'change' }],
    type: [{ required: true, message: '请选择电子签发布类型', trigger: 'change' }],
    receiveRange: [{ required: true, message: '请选择接收范围', trigger: 'change' }],
    tempName: [
      {
        required: true,
        message: '请选择需要发布的电子签模板',
        trigger: 'change',
      },
    ],
    importTableData: [{ required: true, message: '请上传发布内容', trigger: 'change' }],
  })

  const rules = createRules(baseRules)

  // formData数据变更影响字段显影和校验相关逻辑, 如果不需要可以删掉
  /** START */
  const stopWatch = watchEffect(() => {
    // 使用getField获取字典控制对象，可以控制对象的显隐
  })
  getField('receiveRange').readonly()
  getField('tempVersion').readonly()
  onUnmounted(() => {
    stopWatch()
  })
  /** END */

  return {
    permission,
    rules,
  }
}
