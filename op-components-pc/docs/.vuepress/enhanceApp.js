
import ElementUI from 'element-ui';
import vant from 'vant'
import 'element-ui/lib/theme-chalk/index.css';
import './styles/element-reset.css'
import CompositionApi from '@vue/composition-api'
import { baseUrlInst, initAppCode } from "../../packages/oppein-component/lib/es/request-server/index"
import '../../packages/oppein-component/dist/oppein-component.css'
const componentFiles = require.context('../../packages/oppein-component/lib/es', true, /index\.js$/)
const isBrowser = typeof window !== "undefined"
if (isBrowser) {
  window.global = window;
  baseUrlInst.init('uat')
  initAppCode('DOCSPC001')
}
export default ({
    Vue,
  }) => {
    Vue.use(CompositionApi)
    Vue.use(ElementUI, {size: 'mini'})
    Vue.use(vant)
    if(isBrowser) {
      componentFiles.keys().forEach((path) => {
        if(path !== './index.js' && path.indexOf('op') > -1) {
          const comp = componentFiles(path)
          Vue.use(comp.default)
        }
      })
    }
  }
