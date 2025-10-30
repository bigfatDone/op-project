import ComponentA from './list.vue'
import CreateVueFunc from '@/components/form/CreateFunc'
import store from '@/store/index'
export default CreateVueFunc(ComponentA, { store })
