import { useFormPermission } from '@oppein-component-plus/hooks'
import type { FormRules } from 'element-plus'
import { onUnmounted, reactive, watchEffect } from 'vue'
import type { FormData } from './form'

export function useSignFilesDeliverPermission(formData: FormData) {
  const { permission, createRules } = useFormPermission(formData)

  const checkReceiveRange = (rule: any, value: any, callback: any) => {
    let receiveRangeLength = 0
    if (JSON.stringify(value) !== '{}') {
      for (let key in value) {
        receiveRangeLength += value[key].length
      }
    }
    if (JSON.stringify(value) === '{}' || (JSON.stringify(value) !== '{}' && !receiveRangeLength)) {
      callback(new Error('请选择接收范围'))
    } else {
      callback()
    }
  }
  // 表单校验规则写在baseRules
  const baseRules = reactive<FormRules<FormData>>({
    name: [{ required: true, message: '请输入资料发布名称', trigger: 'change' }],
    belongMarketClassify: [{ required: true, message: '请选择所属事业部', trigger: 'change' }],
    type: [{ required: true, message: '请选择资料类型', trigger: 'change' }],
    receiveRange: [{ validator: checkReceiveRange, trigger: 'change', required: true }],
  })

  const rules = createRules(baseRules)

  // formData数据变更影响字段显影和校验相关逻辑, 如果不需要可以删掉
  /** START */
  const stopWatch = watchEffect(() => {
    // 使用getField获取字典控制对象，可以控制对象的显隐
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
