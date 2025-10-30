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
    id_: '',
    TYPE_ID_: '',
    't.create_time_': '',
    status_: '',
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
      label: '分类',
      property: 'TYPE_ID_',
      group: 'main',
      options: [],
      operation: 'EQUAL',
    },
    {
      label: '标题',
      property: 'subject_',
      group: 'main',
      operation: 'LIKE',
      placeholder: '请输入标题/流程名称/流程编号',
    },
    {
      label: '编号',
      property: 'id_',
      group: 'main',
      operation: 'EQUAL',
      placeholder: '请输入编号精准查询',
    },
    {
      label: '状态',
      property: 'status_',
      group: 'main',
      operation: 'EQUAL',
      options: [
        {
          value: '',
          label: '全部',
        },
        {
          value: 'revoke',
          label: '撤回',
        },
        {
          value: 'draft',
          label: '草稿',
        },
        {
          value: 'back',
          label: '驳回',
        },
        {
          value: 'end',
          label: '结束',
        },
        {
          value: 'running',
          label: '运行中',
        },
      ],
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
