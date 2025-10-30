import AddCompany from './add.vue'
import SelectPersonnel from './select-personnel.vue'
import CreateVueFunc from '@/components/form/CreateFunc'
import store from '@/store/index'
export const AddTagDictionaryConfig = CreateVueFunc(AddCompany, { store })
export const SelectPersonnelConfig = CreateVueFunc(SelectPersonnel, { store })
