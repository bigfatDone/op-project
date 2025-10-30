<template>
  <div class="flow-action" id="flow-action">
    <div class="flow-action__title">
      <span>流程处理</span>
      <span class="open" @click="showAction">
        <i style="font-size: 16px" :class="[open ? 'el-icon-caret-bottom' : 'el-icon-caret-top']"></i>
      </span>

      <div class="action-btn-list">
        <el-button
          v-for="btn of topButtonList"
          size="mini"
          type="primary"
          plain
          round
          :key="btn.id"
          @click="submitRevoke(btn.requestUri)"
          >{{ btn.alias || btn.name }}</el-button
        >
      </div>
    </div>
    <!-- 审批意见 -->
    <div class="action-container" :style="{ ...containerHeight }">
      <div class="flow-action__message" v-if="!noCommit">
        <OpinionText v-model="approveMessage"></OpinionText>
      </div>
      <!-- 操作按钮 -->
      <div class="flow-action__btnArea">
        <!-- 正常代办任务 -->
        <div class="normal-task">
          <template v-if="!toReadId">
            <el-button
              :key="btn.type + index"
              v-for="(btn, index) of btnList"
              type="primary"
              @click="submitRevoke(btn.type, btn.beforeScript)"
              :disabled="!btn.active"
            >
              {{ btn.alias || btn.name }}
            </el-button>
          </template>
          <template v-else>
            <el-button type="primary" @click="handleToReadTask"> 提交 </el-button>
          </template>
        </div>
        <div>
          <el-button type="default" class="flow-action__btnArea-close" @click="handleBack">返回</el-button>
        </div>
      </div>
    </div>
    <rejectable-nodes-dialog ref="rejectableNodesDialog" @on-reject="handleCallback" />
    <!-- 传阅 -->
    <to-read-dialog ref="toReadDialog" @on-to-read="handleCallback" />
    <!--  转办  -->
    <agent-dialog ref="agentDialog" @on-agent="handleCallback" />
    <!--  异常选择替代人  -->
    <user-dialog ref="userDialog" @onConfirm="onUserConfirm" />
    <!--  沟通  -->
    <communication-task ref="communicationTask" @onConfirm="handleCallback" />
    <!--  会签加签  -->
    <multi-instance-add-dialog ref="multiInstanceAddDialog" @onConfirm="handleCallback" />
  </div>
</template>
<script>
import OpinionText from '@/components/task/OpinionText'
import RejectableNodesDialog from './RejectableNodesDialog'
import ToReadDialog from './ToReadDialog'
import AgentDialog from './AgentDialog'
import UserDialog from './UserDialog'
import CommunicationTask from './CommunicationTask'
import MultiInstanceAddDialog from './MultiInstanceAddDialog'
import { getOnlineFormData } from '@oppein/op-web-form/lib/form-utils.umd.js'
import taskApi from '@/api/task'
import processInstanceApi from '@/api/processInstance'
import { Base64 } from 'js-base64'
import {
  NO_AVAILABLE_USER_THROW_MODE_EXCEPTION,
  NO_CONFIGURED_USER_EXCEPTION,
  UNKNOWN_ERROR,
  BUTTON_TYPE,
  NO_AVAILABLE_USER_SELECT_MODE_EXCEPTION,
  SCRIPT,
  HANDLE_BACK,
  HANDLE_ERROR,
  HANDLE_SUCCESS,
  COMMUNICATION_TASK,
  COMMUNICATION_TASK_REPLY,
  COMMUNICATION_TASK_CANCEL,
  MULTI_INSTANCE_ADD,
  MULTI_INSTANCE_PASSED,
  MULTI_INSTANCE_REJECT,
} from './constants'
// 操作类型
import { APPLY, REJECT, STOP, AGENT, TO_READ, DELEGATE, TEMPSAVE, COUNTERSIGN, DELETE } from './constants'
import { doHandleToEmitOrToast, hasHandleToEmit } from '../../../request/utils'
import { getClientType } from '../../../helper/env'
import ReplaceUserDialog from '../../dialog/ReplaceUserDialog/index.js'
import eventBus from '../../../helper/eventBus'
/**
 * @description FlowAction
 * @param taskId <String> required, 待办任务ID
 * @param taskDetail <Object> 任务详情，非必须，如果是在强制节点选择审核人员场景，建议传递
 * @param instId <String> required, 流程实例ID
 * @param isSubmit <Boolean> 是否提交表单数据到到工作流，默认提交 TRUE
 * @param toReadId <String>, 传阅记录ID，回复传阅操作的时候必须
 * @param buttonList <String> required, 底部操作按钮列表，通过流程任务详情接口获取（接口信息：http://10.10.1.244:3000/project/11/interface/api/25074）
 * @event handel-success 自定义失败回调事件，如果不处理内部默认提示toast
 * @event handel-error 自定义成功回调事件，如果不处理内部默认提示toast，回调参数：
 *                        @param <String> type（APPLY/同意, REJECT/驳回, STOP/终止, AGENT/转办, TO_READ/传阅, DELEGATE/委派）
 *                        @param <Object> data：
 *                                            NO_CONFIGURED_USER_EXCEPTION(117034): // 未配置用户
 *                                            NO_AVAILABLE_USER_THROW_MODE_EXCEPTION(117037): // 配置，但无可用
 *                                            NO_AVAILABLE_USER_SELECT_MODE_EXCEPTION(117023): // 用户不存在或已离职
 *                                            以及其他任何错误信息，返回结构一致
 *                                            接口返回的全量错误信息，详细查看：https://www.tapd.cn/23181131/prong/tasks/view/1123181131001114730
 *                                            如为监听此事件默认$message.error()弹出消息提示框
 * @event handel-user-error 自定义选人事件，需要自行实现选人逻辑，完成选人和后续操作。
 * @event handel-back 返回按钮点击事件，如引用组件处为监听此事件，默认启用vue-router，$router.back()。
 * */
export default {
  props: {
    taskId: String,
    isSubmit: {
      // 是否提交表单数据到到工作流，默认提交
      type: Boolean,
      default: true,
    },
    instId: String,
    toReadId: String,
    activityId: String,
    taskDetail: Object,
    noCommit: {
      type: Boolean,
      default: false,
    },
    buttonList: {
      type: Array,
      default: () => {
        return []
      },
    },
    nextActivityNodeList: {
      type: Array,
      default: () => {
        return []
      },
    },
    onBeforeSubmit: {
      type: Function,
      default: () => {},
    },
    onAfterSetParams: {
      type: Function,
      default: () => {},
    },
  },
  name: 'FlowActionNoSubmit',
  components: {
    OpinionText,
    RejectableNodesDialog,
    ToReadDialog,
    AgentDialog,
    UserDialog,
    CommunicationTask,
    MultiInstanceAddDialog,
  },
  data() {
    return {
      open: true,
      taskInfo: {
        status: '',
      },
      approveMessage: '',
      nextUsers: [],
      TO_READ,
      customNextUser: false, // 控制同意按钮是否强制弹出选人对话框
      customNextUserDialogMessage: '', // 选人对话框的额外提示信息
      activity: null,
      activities: [],
      exceptNodes: [], // 过滤节点id，可用于驳回节点过滤和选人节点过滤
      // 驳回专用的脚本设置属性
      rejectConfig: {
        disableRejectMode: false,
        skipHistoryNode: false,
      },
    }
  },
  computed: {
    containerHeight() {
      if (this.open) {
        return {
          height: 'auto',
        }
      } else {
        return {
          height: '0px',
        }
      }
    },
    btnList() {
      const _list = this.buttonList.map(item => ({
        name: item.name,
        type: item.requestUri,
        active: item.active,
        order: item.order,
        alias: item.alias,
        ajax: {
          method: item.method,
          uri: item.requestUri,
        },
        beforeScript: item.beforeScript || '',
      }))
      return _list.filter(item => item.type.indexOf('toRead') === -1)
    },
    topButtonList() {
      const buttonList = [
        {
          id: '1459077296364270963',
          order: 5,
          name: '传阅',
          method: 'POST',
          requestUri: TO_READ,
          isPeopleSelection: true,
          beforeScript: null,
          groovyScript: null,
        },
      ]
      if (this.toReadId || !Array.isArray(this.buttonList)) return buttonList
      return this.buttonList.filter(item => item.requestUri.indexOf('toRead') !== -1)
    },
    isCanToRead() {
      if (!Array.isArray(this.buttonList)) return false
      return this.buttonList.filter(item => item.requestUri.indexOf('toRead') !== -1).length
    },
  },
  mounted() {
    this.$on('showToReadDialog', async () => {
      let params = await this.getParams(false)
      if (this.$refs.toReadDialog) {
        this.$refs.toReadDialog.show(params)
      }
    })
  },
  methods: {
    //执行前置脚本
    async tempScript(script, params, isReject = false) {
      if (script == undefined || script == '') {
        return true
      }
      let _this = this
      let _req = this.$req
      let dialogVm = {
        replaceUser: ReplaceUserDialog,
      }
      let formContext = document.getElementById('flow-form-content').__vue__
      let boData = await getOnlineFormData(!isReject)
      async function evil() {
        let Fn = Function('_req', 'boData', '_this', 'context', 'dialogVm', 'params', script) //一个变量指向Function，防止有些前端编译工具报错
        let result = Fn(_req, JSON.parse(boData), _this, formContext, dialogVm, params)
        return result
      }

      let resultValue = await evil()
      // 如果是undefine，认为脚本执行成功，只有明确return false才阻止提交
      let flag = resultValue !== false
      return flag
    },
    async getFormData(isCheck = true) {
      if (document.getElementsByName('online-form')[0]) {
        const form = await getOnlineFormData(isCheck)
        return Base64.encode(form)
      }
      return ''
    },
    // 获取表单数据
    async getParams(isCheck) {
      const formData = await this.getFormData(isCheck)
      const option = {
        formData: '', // isSubmit FALSE 不提交表单数据到工作流
        taskId: this.taskId,
        processInstanceId: this.instId,
        comment: this.approveMessage,
        nextUsers: this.nextUsers,
      }
      if (formData) {
        option.formData = this.isSubmit ? formData : '' // isSubmit FALSE 不提交表单数据到工作流
      }
      return option
    },
    resetConfig() {
      this.customNextUser = false
      this.customNextUserDialogMessage = ''
    },
    // 提交按钮操作
    async submitRevoke(type, script, nextUsers = '', actionType = '') {
      let params = {}
      // 提交前置钩子
      if (this.onBeforeSubmit) {
        const result = await this.onBeforeSubmit(type, nextUsers, actionType)
        if (result === false) return
      }

      // 每次触发按钮的时候，都先重置内置的属性
      this.resetConfig()
      if (script) {
        const flag = await this.tempScript(script, params, type === REJECT)
        if (!flag) {
          return
        }
      }

      try {
        // 1、同意按钮[APPLY]校验表单
        // 2、如果已经有脚本，在脚本执行过程中已经校验过一次表单了，所以就不需要二次校验了，防止脚本修改值引起的表单联动后
        let _params = this.isSubmit
          ? await this.getParams(script ? false : type === APPLY)
          : await this.getParams(false)
        // 整合params
        params = { ..._params, ...params }

        await this.onAfterSetParams(type, params, Base64)
        if (!params) {
          return this.handleCallback({
            status: false,
            type,
            message: '获取表单信息失败，请联系管理员！',
          })
        }
        // 前端脚本设置，是否主动选择下一节点接收人,不包含传阅、转办
        if (this.customNextUser && !actionType && ![TO_READ, AGENT].includes(type)) {
          if (!this.taskDetail) {
            this.taskDetail = await taskApi.taskDetail({
              id: this.taskId,
              type: getClientType(),
            })
            // TODO 判断是否存在下一节点ＩＤ
            if (!this.taskDetail)
              return this.handleCallback({
                status: false,
                type,
                message: '下一个节点信息缺失，请联系管理员《人员选择必须场景》！',
              })
          }
          // TODO 对接选择节点
          params.extraMessage = this.customNextUserDialogMessage
          return this.$refs.userDialog.showDialog(type, params, SCRIPT, {
            nextActivityNodeList: this.taskDetail.nextActivityNodeList,
            exceptNodes: this.exceptNodes,
          })
        }
        // 处理指定用户
        if (nextUsers) {
          // 强制选人操作
          if (actionType === SCRIPT) {
            this.nextUsers = nextUsers
            // 人员异常选人
          } else {
            if (this.activity && Array.isArray(nextUsers)) {
              nextUsers = nextUsers.map(user => {
                user.activityId = this.activity.id
                return user
              })
              let sampleUsers = this.nextUsers.filter(user => user.activityId === this.activity.id)
              if (sampleUsers && sampleUsers.length) {
                let otherUsers = nextUsers.filter(user => user.activityId !== this.activity.id)
                this.nextUsers = [...otherUsers, ...nextUsers]
              } else {
                this.nextUsers = [...this.nextUsers, ...nextUsers]
              }
            }
          }
          // 下个节点添加会签标志
          this.nextUsers.forEach(item => {
            let isMultiInstance = false
            if (
              this.nextActivityNodeList.some(node => {
                if (node.id == item.activityId) {
                  isMultiInstance = node.isMultiInstance
                  return true
                }
                return false
              })
            ) {
              item.isMultiInstance = isMultiInstance
            }
          })
          params = Object.assign(params, { nextUsers: this.nextUsers })
        }
        switch (type) {
          case APPLY:
            if (!params.comment) params.comment = '同意'
            await this.handleAgree(params)
            break
          case REJECT:
            await this.handleReject(params)
            break
          case DELEGATE:
          case COMMUNICATION_TASK: // 创建沟通
          case COMMUNICATION_TASK_REPLY: // 回复沟通
            if (this.$refs.communicationTask) {
              if (this.taskDetail && this.taskDetail.communicateUser) {
                params.communicateUsers = [this.taskDetail.communicateUser]
              }
              this.$refs.communicationTask.showDialog(params, type)
            }
            break
          case COMMUNICATION_TASK_CANCEL: // 取消沟通
            this.$confirm('确定取消由你发起的所有沟通？')
              .then(async confirm => {
                const resp = await taskApi.cancelCommunicationTask({
                  id: this.taskId,
                })
                if (resp.status) {
                  this.$message.success('取消成功！')
                  // this.refreshCommList()
                  // 重新加载当前路由
                  this.$router.go(this.$router.currentRoute)
                } else {
                  this.$message.error(resp.message || '取消失败！')
                }
              })
              .catch(cancel => {
                this.$message.info('你已取消操作！')
              })
            break
          case STOP:
            await this.handleEndProcess(params)
            break
          case AGENT:
            if (this.$refs.agentDialog) {
              this.$refs.agentDialog.showDialog(params)
            }
            break
          case TO_READ:
            if (this.$refs.toReadDialog) {
              this.$refs.toReadDialog.show(params)
            }
            break
          case TEMPSAVE:
            await this.handlTempSave(params)
            break
          case MULTI_INSTANCE_ADD:
            if (this.$refs.multiInstanceAddDialog) {
              this.$refs.multiInstanceAddDialog.showDialog({
                ...params,
                activityId: this.activityId,
              })
            }
            break
          case MULTI_INSTANCE_PASSED:
            if (!params.comment) params.comment = '同意'
            this.handleComplete(params, 'PASSED')
            break
          case MULTI_INSTANCE_REJECT:
            this.handleComplete(params, 'REJECT')
            break
          case DELETE:
            this.handleDelete(params)
            break
          default:
            break
        }
      } catch (error) {
        // this.handleCallback({ type, data: error })
        console.log({ type, data: error })
      }
    },
    // 选择指定人弹窗回调
    onUserConfirm(type, nextUsers, actionType) {
      // FIXME: userDialog就已经卡住nextUsers必填的场景了，这里不需要再判断了
      // if (!Array.isArray(nextUsers) || !nextUsers.length || !type) {
      //   return this.handleCallback({
      //     type,
      //     message: '用户数据异常，联系管理员！',
      //   })
      // }
      this.submitRevoke(type, '', nextUsers, actionType)
    },
    /**
     * @description 请求结果统一处理
     * @param options {}
     *        --| status, 状态
     *        --| data, 请求返回结果数据
     *        --| message, 消息提示文本
     * @return $emit: e(事件handle-success/handle-error)、 argument [message, type, data]
     *                                                          --| message, 消息提示文本
     *                                                          --| type, 按钮操作类型
     *                                                          --| data, 请求返回结果数据(包含成功数据/异常详情)
     * */
    // 请求操作异常处理
    handleCallback(options = {}) {
      // init option
      options = Object.assign(
        {
          status: false,
          data: null,
          ...UNKNOWN_ERROR,
        },
        options
      )
      // success
      if (options.status) {
        doHandleToEmitOrToast.call(
          this,
          HANDLE_SUCCESS,
          'success',
          options.message || '操作成功!',
          BUTTON_TYPE[options.type] || '',
          options
        )
        // 清空选中用户
        this.initUserDialog()
        // 刷新列表页
        eventBus.$emit('refresh')
        return
      }
      // 接口异常
      if (!options.status) {
        if (options.data && options.data.activity) {
          this.activity = options.data.activity
          if (this.nextUsers.length) {
            // 清空选中用户
            this.initUserDialog()
          }
        }
        switch (options.code) {
          case NO_CONFIGURED_USER_EXCEPTION.code: // 未配置用户
          case NO_AVAILABLE_USER_THROW_MODE_EXCEPTION.code: // 配置，但无可用
            doHandleToEmitOrToast.call(
              this,
              HANDLE_ERROR,
              'error',
              options.message || NO_CONFIGURED_USER_EXCEPTION.message,
              BUTTON_TYPE[options.type] || '',
              options
            )
            break
          case NO_AVAILABLE_USER_SELECT_MODE_EXCEPTION.code: // 用户不存在或已离职
            if (hasHandleToEmit.call(this, 'handle-user-error', options)) break
            this.$refs.userDialog.showDialog(options.type, options)
            break
          default:
            doHandleToEmitOrToast.call(
              this,
              HANDLE_ERROR,
              'error',
              options.message || UNKNOWN_ERROR.message,
              BUTTON_TYPE[options.type] || '',
              options
            )
            break
        }
      }
    },
    // 同意
    async handleAgree(params) {
      const confirm = await this.$confirm('确定同意此任务吗？', '提示', {
        type: 'warning',
      }).catch(() => {})
      if (confirm === 'confirm') {
        const loading = this.$loading()
        const { status, message, code, data } = await taskApi.agreeAction(params).finally(() => {
          loading.close()
        })
        this.handleCallback({
          status,
          data,
          message,
          code,
          type: APPLY,
        })
      } else {
        this.$message.info('取消操作！')
        this.initUserDialog()
      }
    },
    // 删除
    async handleDelete(params) {
      const confirm = await this.$confirm('删除数据后不可恢复，确定删除？', '提示', {
        type: 'warning',
      }).catch(() => {})
      if (confirm === 'confirm') {
        const loading = this.$loading()
        const { status, message, code, data } = await processInstanceApi
          .flowInstDeleteById({
            processInstanceId: params.processInstanceId,
          })
          .finally(() => {
            loading.close()
          })
        this.handleCallback({
          status,
          data,
          message,
          code,
          type: DELETE,
        })
      } else {
        this.$message.info('取消操作！')
      }
    },
    // 暂存
    async handlTempSave(params) {
      const loading = this.$loading()
      const { status, message, data } = await taskApi
        .tempTaskSave({
          formData: params.formData,
          taskId: params.taskId,
        })
        .finally(() => {
          loading.close()
        })
      if (status) {
        eventBus.$emit('postFormData', data)
        this.$message.success('暂存成功！')
      } else {
        this.$message.error(message)
      }
    },
    // 驳回
    async handleReject(params) {
      if (!this.taskId || !this.instId) {
        this.handleCallback({
          message: '数据异常，请联系管理！',
          type: REJECT,
        })
      }
      if (!params.comment) {
        return this.$message.warning('请先填写驳回意见！')
      }
      // 选中用户直接更新
      const isSpecifiedNextUsers = params.nextUsers && params.nextUsers.length && !this.customNextUser
      if (isSpecifiedNextUsers) {
        // 非强制选人场景
        await this.$refs.rejectableNodesDialog.doRejectAction(params)
      } else {
        params.comment = this.approveMessage
        this.$refs.rejectableNodesDialog.showDialog(this.taskId, this.instId, params, {
          exceptNodes: this.exceptNodes,
          disableRejectMode: this.rejectConfig.disableRejectMode,
          skipHistoryNode: this.rejectConfig.skipHistoryNode,
        })
      }
    },
    // 终止
    async handleEndProcess(params) {
      const confirm = await this.$confirm('确定终止此任务吗？', '提示', {
        type: 'warning',
      }).catch(() => this.$message.info('取消操作！'))
      if (confirm === 'confirm') {
        const loading = this.$loading()
        let resp = await taskApi.stopAction(params).finally(() => {
          loading.close()
        })
        const response = Object.assign(resp || {}, {
          status: resp?.status || false,
          type: STOP,
          message: resp?.status ? '终止成功' : resp.message,
        })
        this.handleCallback(response)
      } else {
        this.$message.info('取消操作！')
        this.initUserDialog()
      }
    },
    // 回复传阅
    async handleToReadTask() {
      const params = {
        id: this.toReadId,
        comment: this.approveMessage,
      }
      const loading = this.$loading()
      const resp = await taskApi.toReadTaskHandle(params).finally(() => {
        loading.close()
      })
      if (resp && resp.status) {
        this.handleCallback({
          status: resp.status,
          message: '回复成功',
          type: TO_READ,
        })
        this.refreshCommList()
      }
    },
    // 刷新处理记录
    refreshCommList() {
      if (this.$parent && this.$parent.$children && Array.isArray(this.$parent.$children)) {
        this.$parent.$children.map(child => {
          if (child && child.getCommentList) {
            child.getCommentList()
          }
        })
      }
    },
    // 返回
    handleBack() {
      if (!hasHandleToEmit.call(this, HANDLE_BACK)) {
        this.$router.back()
      }
    },
    // 初始化人员选择器选中状态
    initUserDialog() {
      if (this.$refs.userDialog && this.$refs.userDialog.initForm) {
        this.$refs.userDialog.initForm()
      }
    },
    showAction() {
      this.open = !this.open
      this.$emit('show-action', this.open)
    },
    // 会签同意/反对
    async handleComplete(params, mieCompleteType) {
      if (!params.comment) {
        return this.$message.warning('请先填写审批意见！')
      }
      const confirm = await this.$confirm(
        `确定${mieCompleteType == 'PASSED' ? '赞成' : '反对'}此会签内容吗？`,
        '提示',
        {
          type: 'warning',
        }
      ).catch(() => {})
      if (confirm === 'confirm') {
        const loading = this.$loading()
        const { status, message, code, data } = await taskApi
          .multiInstanceComplete({
            taskId: params.taskId,
            comment: params.comment,
            mieCompleteType,
          })
          .finally(() => {
            loading.close()
          })
        this.handleCallback({
          status,
          data,
          message,
          code,
          type: APPLY,
        })
      } else {
        this.$message.info('取消操作！')
        this.initUserDialog()
      }
    },
  },
}
</script>
<style lang="scss" scoped>
@import '@/styles/mixins.scss';
.flow-action {
  z-index: 10;
  width: 100%;
  box-sizing: border-box;
  font-size: 14px;
  background-color: #fff;
  border-radius: 20px;
  box-shadow: 10px -10px 25px #d9d9d9, -19px -19px 38px #ffffff;
  padding: 10px 0 10px;
  &__title {
    display: flex;
    position: relative;
    @include flow-component-title;
    .open {
      font-weight: 400;
      font-size: 12px;
      //float: right;
      height: 24px;
      width: 35px;
      text-align: right;
      cursor: pointer;
      margin-left: auto;
    }
    .action-btn-list {
      position: absolute;
      right: 60px;
      top: 0;
      height: 100%;
    }
  }

  &__message {
    padding: 0 1em;
    color: $textMain;
  }

  &__btnArea {
    padding: 0 1em;
    display: flex;
    margin-top: 1em;
    &-close {
      //margin-left: 10px;
      //max-height: 35px;
    }
    .normal-task {
      .el-button {
        margin-bottom: 10px;
        margin-right: 10px;
      }
      .el-button + .el-button {
        margin-left: 0;
      }
    }
  }
  .action-container {
    overflow: hidden;
    transition: all;
    transition-duration: 0.3s;
  }
}
</style>
