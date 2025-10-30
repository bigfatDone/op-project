import { useFormPermission } from '@oppein-component-plus/hooks'
import type { FormRules } from 'element-plus'
import { onUnmounted, reactive, watchEffect } from 'vue'
import type { FormData } from './form'

export function useAreaAssignManagePermission(formData: FormData) {
  const { permission, getField, createRules } = useFormPermission(formData)
  const route = useRoute()
  // 表单校验规则写在baseRules
  const baseRules = reactive<FormRules<FormData>>({
    year: [{ required: true, message: '请选择招商年份', trigger: 'change' }],
    belongMarketClassify: [{ required: true, message: '请选择所属事业部', trigger: 'change' }],
    channel: [{ required: true, message: '请选择招商渠道', trigger: 'change' }],
    type: [{ required: true, message: '请选择招商类型', trigger: 'change' }],
    brandCategoryCode: [{ required: true, message: '请选择品牌-品类', trigger: 'change' }],
    countyCode: [{ required: true, message: '请选择所属城市', trigger: 'change' }],
    telephone: [{ required: true, message: '请输入招商座机', trigger: 'blur' }],
    offlineStaffName: [
      {
        required: true,
        message: '请选择线下招商专员姓名',
        trigger: 'blur',
      },
    ],
    offlineStaffNo: [
      {
        required: true,
        message: '请选择线下招商专员工号',
        trigger: 'blur',
      },
    ],
    status: [{ required: true, message: '请选择当前招商情况', trigger: 'change' }],
    startDt: [{ required: true, message: '请选择招商开始日期', trigger: 'change' }],
  })

  const rules = createRules(baseRules)

  // formData数据变更影响字段显影和校验相关逻辑, 如果不需要可以删掉
  /** START */
  const stopWatch = watchEffect(() => {
    // 使用getField获取字典控制对象，可以控制对象的显隐
    if (route.params.type == 'add') {
      getField('year').required()
      getField('name').none()
    } else {
      getField('year').readonly()
      getField('name').readonly()
      getField('belongMarketClassify').readonly()
      getField('channel').readonly()
      getField('countyCode').readonly()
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
