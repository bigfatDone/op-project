import AddCompany from './add.vue'
import Import from './import.vue'
import CreateVueFunc from '@/components/form/CreateFunc'
import store from '@/store/index'
export const CreateVueFuncAdd = CreateVueFunc(AddCompany)
export const CreateVueFuncImport = CreateVueFunc(Import)
