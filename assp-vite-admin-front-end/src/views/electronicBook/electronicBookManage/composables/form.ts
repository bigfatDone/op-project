import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import type { FormInstance } from 'element-plus'
import { ElMessage } from 'element-plus'
import { computed, reactive, ref } from 'vue'

export interface FormData {
  status: string
  name: string
}

export function useElectronicBookManageForm() {
  const formRef = ref<FormInstance>()

  /** **** 表单options */
  const statusOptions = ref<SelectOptions>([
    { label: '草稿', value: '0' },
    { label: '下线', value: '1' },
    { label: '上线', value: '2' },
  ])

  // 从这里开始实现options的获取

  // 获取字典数据

  /** *** 表单数据 */
  const formData = reactive<FormData>({
    status: '',
    name: '',
  })

  // 表单提交
  async function handleSave() {
    if (!formRef.value) {
      return
    }
    await formRef.value.validate((valid, fields) => {
      if (valid) {
        ElMessage.success('提交成功')
      } else {
        console.log(fields)
      }
    })
  }
  const formConfig = computed<FormConfig[]>(() => [
    {
      label: '状态',
      property: 'status',
      type: 'select',
      options: statusOptions.value,
    },
    {
      label: '电子书名称',
      property: 'name',
      type: 'input',
    },
  ])

  return {
    formRef,
    formConfig,
    formData,
    handleSave,

    statusOptions,
  }
}
