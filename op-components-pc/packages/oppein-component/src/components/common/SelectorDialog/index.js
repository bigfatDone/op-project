import OpSelectorDialogMobile from './src/mobile/OpSelectorDialog.vue'
import OpSelectorDialogPC from './src/pc/OpSelectorDialog.vue'
import { isPCWidth } from '@/helper/env'

let OpSelectorDialog = isPCWidth() ? OpSelectorDialogPC : OpSelectorDialogMobile
export default OpSelectorDialog
