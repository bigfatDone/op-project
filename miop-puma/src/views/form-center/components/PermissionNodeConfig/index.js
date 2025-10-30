import dialog from './dialog.vue'
import CreateVueFunc from '@/components/form/CreateFunc'
import router from '@/router'
import store from '@/store/index'
export default CreateVueFunc(dialog, {
  router,
  store,
})
