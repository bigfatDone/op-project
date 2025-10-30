<template>
  <div class="flow-instance-detail">
    <flow-instance-detail-dialog
      :hiddenAssignee="hiddenAssignee"
      :hiddenComment="hiddenComment"
      :inst-id="instId"
      :to-reader="toReader"
      ref="flowInstanceDetailDialog"
      @handle-router="onRouter"
      @handle-error="onError"
      @handle-success="onSuccess"
    />
    <div v-if="footer" class="footer">
      <el-button size="mini" @click="back" plain>返回</el-button>
      <el-button type="primary" size="mini" @click="submit" plain v-if="!readOnly">保存</el-button>
    </div>
  </div>
</template>

<script>
/**
 * @warning: 如果展示详情交互本身是路由切换，例如列表跳转到详情页面，则跳转带上路由模式的参数即可，路由自己获取当前实例$route对象
 * 如是弹窗模式，无路有切换，则需要使用使用组件模式prop传递参数
 * @description 流程实例详情，可操作保存表单编辑，可通过组件，或者作为路由目标页面
 *    -| 路由模式使用，系要query参数：
 *          -| id，required 实例id, 如果没有次确认一参数，则认为是组件模式
 *          -| formReadOnly，是否仅为查看模式，如果如果未查看模式，会隐藏保存按钮
 *          -| hiddenAssignee，是否隐藏处理记录处理人，false->0,true->1
 *          -| hiddenComment，是否隐藏处理记录意见，false->0,true->1
 *          -| toReader，是否显示右上角传阅按钮，false->0,true->1
 *          示例：https://xxx.com/instance/detail?id=712352798423326720&formReadOnly=0&hiddenAssignee=0&hiddenComment=0
 *   -| 组件模式， props参数
 *          -| instId，required 实例id,
 *          -| formReadOnly，是否仅为查看模式，如果如果未查看模式，会隐藏保存按钮
 *          -| hiddenAssignee，是否隐藏处理记录处理人，默认：false
 *          -| hiddenComment，是否隐藏处理记录意见，默认：false
 *          -| toReader，是否显示右上角传阅按钮，默认：false
 *          示例： <flow-instance-detail inst-id="709018478187061248" form-read-only hidden-assignee hidden-comment/>
 * @event handle-error, args: message, error-obj
 * @event handle-success, args: message
 * @event handle-back, args: 无，返回按钮，不监听默认$router.back()
 * @event handle-router, args: 无，返回按钮，不监听默认$router.back()
 *
 * */
import FlowInstanceDetailDialog from '../dialog/FlowInstanceDetailDialog'
import PropsMixins from '../flow/FlowRecord/mixins/props'
import { doHandleToEmitOrToast, hasHandleToEmit } from '../../request/utils'
import { ERROR, HANDLE_BACK, HANDLE_ERROR, HANDLE_ROUTER, HANDLE_SUCCESS, SUCCESS } from '../flow/FlowAction/constants'
export default {
  name: 'flow-instance-detail',
  components: { FlowInstanceDetailDialog },
  props: {
    instId: String,
    footer: {
      type: Boolean,
      default: true,
    },
    formReadOnly: {
      type: Boolean,
      default: false,
    },
    toReader: {
      type: Boolean,
      default: false,
    },
  },
  mixins: [PropsMixins],
  data() {
    return {
      readOnly: false,
    }
  },
  mounted() {
    const { hiddenComment, hiddenAssignee, instId, formReadOnly, toReader } = this
    // 默认拿取props
    const data = {
      hiddenComment,
      hiddenAssignee,
      id: instId,
      readOnly: formReadOnly,
    }
    this.readOnly = formReadOnly || false
    // 如路由有对应参数，则路由query参数优先
    if (this.$route) {
      // 路由query参数
      let query = this.$route.query
      if (query.hasOwnProperty('id')) data.id = query.id
      if (query.hasOwnProperty('businessKey')) {
        data.businessKey = query.businessKey
      }
      if (query.hasOwnProperty('formReadOnly')) {
        this.readOnly = query.formReadOnly == 1 ? true : false
        data.readOnly = this.readOnly
      }
      if (query.hasOwnProperty('hiddenComment')) data.hiddenComment = query.hiddenComment == 1 ? true : false

      if (query.hasOwnProperty('hiddenAssignee')) data.hiddenAssignee = query.hiddenAssignee == 1 ? true : false

      if (query.hasOwnProperty('toReader')) data.toReader = query.toReader == 1 ? true : false
    }
    if (!data.id) return doHandleToEmitOrToast.call(this, HANDLE_ERROR, ERROR, '缺少实例id，请联系管理员！')
    this.$refs.flowInstanceDetailDialog.setValue(data)
  },
  methods: {
    back() {
      if (!hasHandleToEmit.call(this, HANDLE_BACK)) {
        this.$router.back()
      }
    },
    submit() {
      this.$refs.flowInstanceDetailDialog.submit()
    },
    onRouter(query) {
      if (!hasHandleToEmit.call(this, HANDLE_BACK)) {
        this.$emit(HANDLE_ROUTER, query)
      }
    },
    onError() {
      return doHandleToEmitOrToast.call(this, HANDLE_ERROR, ERROR, ...arguments)
    },
    onSuccess() {
      return doHandleToEmitOrToast.call(this, HANDLE_SUCCESS, SUCCESS, ...arguments)
    },
  },
}
</script>

<style scoped>
.flow-instance-detail {
  width: 100%;
  position: relative;
  height: 100%;
  overflow-x: hidden;
  overflow-y: auto;
}
.flow-instance-detail .footer {
  position: sticky;
  background-color: #fff;
  border-top: solid 1px #f5f5f5;
  height: 60px;
  bottom: 0;
  left: 0;
  width: 100%;
  line-height: 60px;
  padding: 0 60px;
  z-index: 99;
  text-align: center;
  box-sizing: border-box;
}
</style>
