import { useCreateApi } from '@oppein-component-plus/hooks'
import type { DialogResult, DialogType } from '@oppein/vue-component-plus'
import DetailDialog from './Dialog.vue'

export function useDetailDialog() {
  const [DetailDialogFunc] = useCreateApi<DialogResult<boolean>, [DialogType, any?]>(DetailDialog, 'id')

  async function openDetailDialog(type: DialogType, formData: any[]): Promise<DialogResult<boolean>> {
    return await DetailDialogFunc.start(type, formData)
  }

  return {
    openDetailDialog,
  }
}

export { default } from './Dialog.vue'
