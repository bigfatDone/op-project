import { useCreateApi } from '@oppein-component-plus/hooks'
import type { DialogResult, DialogType } from '@oppein/vue-component-plus'
import type { FormData } from '../../composables'
import DetailDialog from './Dialog.vue'

export function useBindDialog() {
  const [DetailDialogFunc] = useCreateApi<DialogResult<boolean>, [DialogType, FormData?]>(DetailDialog, 'id')

  async function openBindDialog(type: DialogType, formData?: FormData): Promise<DialogResult<boolean>> {
    return await DetailDialogFunc.start(type, formData)
  }

  return {
    openBindDialog,
  }
}

export { default } from './Dialog.vue'
