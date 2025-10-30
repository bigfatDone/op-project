import { ref } from '@vue/composition-api'

export function useDialog<ReturnData>() {
  const visible = ref(false)
  let resolveFun: (value: ReturnData | PromiseLike<ReturnData | null> | null) => void
  function openFactory<OpenParams>(init: (params: OpenParams) => Promise<void>) {
    return (params: OpenParams) => {
      return new Promise<ReturnData | null>(async (resolve, reject) => {
        visible.value = true
        loading.value = true
        await init(params)
        loading.value = false
        resolveFun = resolve
      })
    }
  }

  const loading = ref(false)
  const confirm = (dialogData: ReturnData) => {
    resolveFun(dialogData)
    visible.value = false
  }
  const cancel = () => {
    visible.value = false
    resolveFun(null)
  }
  return {
    visible,
    openFactory,
    loading,
    confirm,
    cancel
  }
}
