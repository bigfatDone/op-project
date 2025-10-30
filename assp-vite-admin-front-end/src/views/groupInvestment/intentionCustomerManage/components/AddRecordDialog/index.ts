import { useCreateApi } from '@oppein-component-plus/hooks'
import type { DialogType } from '@oppein/vue-component-plus'
import type { RecordInfoFormData, Rusult } from '../../composables'
import DetailDialog from './Dialog.vue'

export function useAddRecordDialog() {
  const [DetailDialogFunc] = useCreateApi<Rusult, [DialogType, RecordInfoFormData?]>(DetailDialog, 'id')

  async function openAddRecordDialog(type: DialogType, formData?: RecordInfoFormData): Promise<Rusult> {
    return await DetailDialogFunc.start(type, formData)
  }

  return {
    openAddRecordDialog,
  }
}

export { default } from './Dialog.vue'
