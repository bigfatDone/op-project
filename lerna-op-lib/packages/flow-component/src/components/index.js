import FlowAction from '@/components/flow/FlowAction/index'
import FlowActionButtonPanel from '@/components/flow/FlowAction/ButtonPanel'
import FlowActionNoSubmit from '@/components/flow/FlowActionNoSubmit/index'
import FlowRecord from '@/components/flow/FlowRecord/index'
import FlowDiagram from '@/components/flow/FlowDiagram/index'
import ProcessStart from '@/components/flow/ProcessStart/index'
import ProcessingTaskPrevRecord from '@/components/flow/ProcessingTaskPrevRecord'
import TimeNotice from '@/components/flow/TimeNotice/index'
import SimpleTimeNotice from '@/components/flow/SimpleTimeNotice/index'
import FlowContainer from '@/components/flow/FlowContainer/index'
import FlowTitle from '@/components/flow/FlowTitle/index'
import BatchApprovalButton from '@/components/flow/BatchApprovalButton/index'
// form
import FormContent from '@/components/form/FormContent'
import FormContentNoTitle from '@/components/form/FormContentNoTitle'
import baseUrlInst from '@/request/baseURL'
import FlowInstances from './instance/flow-instances'
import FlowInstanceDetailDialog from './dialog/FlowInstanceDetailDialog'
import FlowTasks from './task/flow-tasks'
import FlowTaskTodoDetail from './dialog/FlowTaskTodoDetail'
import FlowTaskToReadDetail from './dialog/FlowTaskToReadDetail'
import FlowInstanceDetail from './instance/flow-instance-detail'
import ProcessESList from './instance/ProcessESList'
import { reqWebApi } from '@/request/index'
import '@/styles/form.css'
const FlowComponent = {
  FlowAction,
  FlowActionNoSubmit,
  FlowActionButtonPanel,
}

export {
  FlowInstanceDetailDialog,
  FlowTaskTodoDetail,
  FlowTaskToReadDetail,
  FlowInstanceDetail,
  FlowActionNoSubmit,
  FlowActionButtonPanel,
  FlowAction,
  FlowContainer,
  FormContentNoTitle,
  FlowTitle,
}

FlowComponent.install = (Vue, opts = {}) => {
  const { env } = opts
  baseUrlInst.init(env)
  Vue.directive('form', {
    // 当被绑定的元素插入到 DOM 中时……
    bind: function (el, binding, vnode) {
      const inst = vnode.context
      if (inst && !inst.hasOwnProperty('watchMap')) {
        inst['watchMap'] = new Map()
      }
    },
  })
  if (!Vue.prototype.$req) {
    Vue.prototype.$req = reqWebApi
  }

  Vue.component(FlowAction.name, FlowAction)
  Vue.component(FlowActionNoSubmit.name, FlowActionNoSubmit)
  Vue.component(FlowActionButtonPanel.name, FlowActionButtonPanel)
  Vue.component(FormContent.name, FormContent)
  Vue.component(FormContentNoTitle.name, FormContentNoTitle)
  Vue.component(FlowContainer.name, FlowContainer)
  Vue.component(FlowDiagram.name, FlowDiagram)
  // Vue.component(OpUserSelector.name, OpUserSelector)
  Vue.component(FlowInstances.name, FlowInstances)
  Vue.component(FlowTasks.name, FlowTasks)
  Vue.component(FlowInstanceDetail.name, FlowInstanceDetail)
  Vue.component(ProcessingTaskPrevRecord.name, ProcessingTaskPrevRecord)
  Vue.component(FlowTitle.name, FlowTitle)
  Vue.use(ProcessESList)
  Vue.use(ProcessingTaskPrevRecord)
  Vue.use(FlowRecord)
  Vue.use(ProcessStart)
  Vue.use(TimeNotice)
  Vue.use(SimpleTimeNotice)
  Vue.use(BatchApprovalButton)
}

export default FlowComponent
