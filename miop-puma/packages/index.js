import RuleDataView from './RuleCenter/RuleDatas/DataView.vue'
import DiffVersion from './DiffVersion/index.vue'
import componentBaseUrl from '@/services/component-request'
import tableAdaptive from '@/directive/el-table/index'
const pumaComponent = {
  RuleDataView,
  DiffVersion,
}

pumaComponent.install = (Vue, opts) => {
  const { env, apis } = opts
  componentBaseUrl.init(env)
  Vue.component(RuleDataView.name, RuleDataView)
  Vue.component(DiffVersion.name, DiffVersion)
  Vue.use(tableAdaptive)
}

export default pumaComponent
