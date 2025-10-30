import OuterLoginFunc, { OuterLogin } from './src/index.js'
import { changeComPrefix } from '@/helper/utils'

OuterLogin.install = (Vue, opt = {}) => {
  const { prefix } = opt
  const comName = changeComPrefix(OuterLogin.name, prefix)
  Vue.component(comName, OuterLogin)
  Vue.prototype.$outerLogin = OuterLoginFunc
}
export { OuterLoginFunc }
export default OuterLogin
