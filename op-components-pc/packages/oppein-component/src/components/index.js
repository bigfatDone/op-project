// common components
import { baseUrlInst, initAppCode } from '~pkg/request-server'
import { Loading } from 'element-ui'
import '@/libs/vant-ui/index'
// hooks
import HookFunction from '~pkg/hook-function'
// icons
import OpIcons from '~pkg/op-icons/index'
const components = import.meta.globEager('../../packages/*/index.js')
import { inBrowser } from '@/helper/env'
import '../style/root.css'

import '@/helper/array'
// init component
const AllComponent = {}
AllComponent.install = (Vue, opt = {}) => {
  const { env, appCode, subAppCode, prefix, mode = 'pc' } = opt
  // 是否根据宽度自动切换组件的配置
  // auto: 自动根据宽度切换， width > 800 认为是pc
  // pc: 强制开启pc
  // mobile: 强制开启mobile
  if (inBrowser) {
    window.$OP_COMPONENT_MODE = mode.toLocaleLowerCase()
  }

  if (env) {
    baseUrlInst.init(env)
  }
  Vue.use(OpIcons)
  // 引入element-ui的loading
  if (!Vue.prototype.$loading) {
    Vue.use(Loading.directive)
    Vue.prototype.$loading = Loading.service
  }
  for (let path in components) {
    if (components[path] && components[path].default) {
      // 多个组件通过数组导出
      if (Array.isArray(components[path].default)) {
        components[path].default.map((_vm) => Vue.use(_vm, { prefix }))
      } else {
        Vue.use(components[path].default, { prefix })
      }
    }
  }
  if (!appCode || !subAppCode) {
    throw new Error('请输入appCode和subAppCode')
  }
  initAppCode(subAppCode)
}

export { HookFunction }
export default AllComponent
