import type { FormConfig } from '@oppein/vue-component-plus'
import type { FormInstance } from 'element-plus'
import { ElMessage } from 'element-plus'
import { useCategoryState } from '/@/views/taskCenter/composables/store.ts'

export function useForm() {
  const formRef = ref<FormInstance>()

  const { categoryOptions, fetchCategoryOptions } = useCategoryState()
  watch(categoryOptions, (value) => {
    formConfig.value.map((item: any) => {
      if (item.property === 'TYPE_ID_') {
        item.options = value
      }
      return item
    })
  })

  /** *** 表单数据 */
  const formData = reactive<any>({
    subject_: '',
    TYPE_ID_: '',
    't.create_time_': '',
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

  type commonFormConfig = {
    [key: string]: any
  }
  const formConfig = ref<FormConfig[] | commonFormConfig[]>([
    {
      label: '标题',
      property: 'subject_',
      group: 'main',
      operation: 'LIKE',
      placeholder: '请输入标题/流程名称/流程编号',
    },
    {
      label: '分类',
      property: 'TYPE_ID_',
      group: 'main',
      options: [],
      operation: 'EQUAL',
    },
    {
      label: '创建时间',
      property: 't.create_time_',
      type: 'date',
      group: 'time',
      operation: 'BETWEEN',
    },
  ])

  return {
    formRef,
    formConfig,
    formData,
    categoryOptions,
  }
}
