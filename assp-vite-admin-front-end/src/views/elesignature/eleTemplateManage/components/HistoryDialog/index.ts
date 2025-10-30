import { useCreateApi } from '@oppein-component-plus/hooks'
import type { DialogResult, DialogType } from '@oppein/vue-component-plus'
import type { FormData } from '../../composables'
import DetailDialog from './Dialog.vue'

export function useHistoryDialog() {
  const [DetailDialogFunc] = useCreateApi<DialogResult<boolean>, [DialogType, FormData?]>(DetailDialog, 'id')

  async function openHistoryDialog(type: DialogType, formData?: FormData): Promise<DialogResult<boolean>> {
    return await DetailDialogFunc.start(type, formData)
  }

  return {
    openHistoryDialog,
  }
}

export { default } from './Dialog.vue'
