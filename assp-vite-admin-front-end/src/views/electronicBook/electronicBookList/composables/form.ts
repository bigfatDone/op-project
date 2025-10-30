import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import type { FormInstance } from 'element-plus'
import { ElMessage } from 'element-plus'
import { computed, reactive, ref } from 'vue'

export interface FormData {
  isDownload: string
  categoryIdList: string
  name: string
}

export function useElectronicBookManageForm() {
  const formRef = ref<FormInstance>()

  /** **** 表单options */
  const isDownloadOptions = ref<SelectOptions>([
    { label: '未下载', value: 'false' },
    { label: '已下载', value: 'true' },
  ])

  const categoryIdListOptions = ref<SelectOptions>([])

  // 从这里开始实现options的获取

  // 获取字典数据

  /** *** 表单数据 */
  const formData = reactive<FormData>({
    isDownload: '',
    categoryIdList: '',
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
      label: '请选择是否已下载',
      property: 'isDownload',
      type: 'select',
      options: isDownloadOptions.value,
    },
    {
      label: '请选择分类',
      property: 'categoryIdList',
      type: 'select',
      options: categoryIdListOptions.value,
    },
    {
      label: '请输入电子书名称',
      property: 'name',
      type: 'input',
    },
  ])

  return {
    formRef,
    formConfig,
    formData,
    handleSave,

    isDownloadOptions,
    categoryIdListOptions,
  }
}
