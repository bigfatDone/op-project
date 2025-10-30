// store.js
import type { SelectOptions } from '@oppein/vue-component-plus'
import { createGlobalState } from '@vueuse/core'
import { ElMessage } from 'element-plus'
import { ref } from 'vue'
import { taskCategoryList } from '/@/api/taskCenter.ts'

export const useCategoryState = createGlobalState(() => {
  // state
  const categoryOptions = ref<SelectOptions[]>([])

  watch(categoryOptions, (value) => {
    console.log('categoryOptions changed', value)
  })

  // actions
  function fetchCategoryOptions() {
    return taskCategoryList()
      .then(({ status, data }) => {
        if (!status) {
          ElMessage.error('获取分类失败')
          return false
        }
        categoryOptions.value = data.data.map((item: any) => {
          return { label: item.name, value: item.value }
        })
        return categoryOptions.value
      })
      .catch((_: any) => {
        ElMessage.error('获取分类失败')
        return false
      })
  }

  onMounted(() => {
    fetchCategoryOptions()
  })

  return { fetchCategoryOptions, categoryOptions }
})
