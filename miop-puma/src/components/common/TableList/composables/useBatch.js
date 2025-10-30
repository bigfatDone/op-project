import { ref } from 'vue-demi'
import getData from '@/api/tableList.js'
import { Message } from 'element-ui'
export function useBatch(callback) {
  const selectedRow = ref([])
  const selectionIds = ref([])

  function handleBatch(config) {
    const { api, methods, alias } = config
    if (api) {
      getData(api, methods, {
        ids: [...selectionIds.value],
      }).then((res) => {
        Message.success(alias + '成功')
        if (callback) {
          callback()
        }
      })
    }
  }
}
