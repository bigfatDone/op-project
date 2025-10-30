import FormVersion from './version.vue'
import CreateVueFunc from '@/components/form/CreateFunc'
import router from '@/router'
import store from '@/store/index'
export default CreateVueFunc(FormVersion, {
  router,
  store,
})
