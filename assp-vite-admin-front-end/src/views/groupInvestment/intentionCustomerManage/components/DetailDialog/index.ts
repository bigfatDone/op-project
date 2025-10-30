import { useCreateApi } from '@oppein-component-plus/hooks'
import type { DialogType } from '@oppein/vue-component-plus'
import type { Rusult, WorkInfoFormData } from '../../composables'
import DetailDialog from './Dialog.vue'

export function useDetailDialog() {
  const [DetailDialogFunc] = useCreateApi<Rusult, [DialogType, WorkInfoFormData?]>(DetailDialog, 'id')

  async function openDetailDialog(type: DialogType, formData?: WorkInfoFormData): Promise<Rusult> {
    return await DetailDialogFunc.start(type, formData)
  }

  return {
    openDetailDialog,
  }
}

export { default } from './Dialog.vue'
