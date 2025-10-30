import { useCreateApi } from '@oppein-component-plus/hooks'
import UCAllSelectorDialog from './Dialog.vue'
import type { Collection, UCAllSelectorDialogProps } from './types.ts'

export function useOpUCAllSelector(elId?: string) {
  // 高级搜索弹窗
  const [PromiseTemplate] = useCreateApi<Collection, [UCAllSelectorDialogProps]>(UCAllSelectorDialog, elId)

  function showDialog(showDialogOption: UCAllSelectorDialogProps) {
    return PromiseTemplate.start(showDialogOption)
  }
  return { showDialog }
}
