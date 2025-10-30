// common components
import { baseUrlInst, initAppCode } from '~pkg/request-server'
import OpIcons from '~pkg/op-icons/index'
const components = import.meta.globEager('../../packages/*/index.js')
import { inBrowser } from '@/helper/env'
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

export default AllComponent
