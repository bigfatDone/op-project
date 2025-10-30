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
import ReplaceUserDialog from '../../dialog/ReplaceUserDialog/index.js'
import CommunicationTask from './CommunicationTask'
import MultiInstanceAddDialog from './MultiInstanceAddDialog'
import { getOnlineFormData, validateForm } from '@oppein/op-web-form/lib/form-utils.umd.js'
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
import { APPLY, REJECT, STOP, AGENT, TO_READ, DELEGATE, TEMPSAVE, COUNTERSIGN } from './constants'
import { doHandleToEmitOrToast, hasHandleToEmit } from '@/request/utils'
import { getClientType } from '@/helper/env'
import eventBus from '../../../helper/eventBus'
import flow from '../../../api/flow'
import { ProcessInstance, Form } from '@/api'
import { camelToSnake } from '@/helper/tool'
/**
 * @description FlowAction
 * @param taskId <String> required, 待办任务ID
 * @param taskDetail <Object> 任务详情，非必须，如果是在强制节点选择审核人员场景，建议传递
 * @param instId <String> required, 流程实例ID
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
    isManage: {
      type: Boolean,
      default: false,
    },
    onBeforeSubmit: {
      type: Function,
      default: () => {},
    },
    onAfterSetParams: {
      type: Function,
      default: () => {},
    },
    onBeforeAction: {
      type: Function,
      default: () => {},
    },
    gatewayPath: {
      type: String,
      default: '',
    },
  },
  name: 'flow-action',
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
      exceptNodes: [], // 过滤节点id，可用于驳回节点过滤和选人节点过滤
      // 同意按钮相关参数
      customNextUser: false, // 控制同意按钮是否强制弹出选人对话框
      customNextUserDialogMessage: '', // 选人对话框的额外提示信息
      activity: null,
      activities: [],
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

    // 如果有readId, 说明是传阅任务，访问时需要调用接口改成已阅
    // 这里要添加管理端的判断，如果是管理端进入的管理页面，不需要调用接口
    if (this.toReadId && !this.isManage) {
      flow
        .handleToReadMark({
          id: this.toReadId,
        })
        .then(res => {
          console.log('已阅')
        })
    }
    // 发起任务详情请求
    this.fetchTaskDetail()
  },
  methods: {
    //执行前置脚本
    async tempScript(script, params) {
      if (script == undefined || script == '') {
        return true
      }
      let _this = this
      let _req = this.$req
      let dialogVm = {
        replaceUser: ReplaceUserDialog,
        getOnlineFormData: getOnlineFormData,
        validateForm: validateForm,
      }
      const formDom = document.getElementById('flow-form-content')
      let formContext = formDom ? document.getElementById('flow-form-content').__vue__ : null
      let boData = await getOnlineFormData(false)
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
      return {
        formData,
        taskId: this.taskId,
        processInstanceId: this.instId,
        comment: this.approveMessage,
        nextUsers: this.nextUsers,
      }
    },
    resetConfig() {
      this.customNextUser = false
      this.customNextUserDialogMessage = ''
    },
    setValueByKeyForTaskDetail(obj = {}) {
      for (const objKey in obj) {
        this.taskDetail[objKey] = obj[objKey]
      }
    },
    // 保存表单数据
    async handleModifyFormData(formData, type, scenario) {
      // 开始更新表单数据
      if (!this.taskDetail || !this.taskDetail.businessKey) {
        this.handleCallback({ type, status: false, data: null, message: '缺少businessKey参数' })
        return false
      }
      // scenario是场景参数，交给后端判断当前操作是否真的要修改表单数据
      //
      const gatewayPath = this.gatewayPath || (this.taskDetail && this.taskDetail.formDataGateway) || '' // 默认prop取，无则detail取
      const _scenario = scenario || camelToSnake(type.split('/').pop())
      const data = await ProcessInstance.defaultFormHandlerModify(
        {
          formData: formData,
          scenario: _scenario, // 业务场景标识
          bizId: this.taskDetail.businessKey,
          extendParams: {},
        },
        gatewayPath // 默认prop取，无则detail取
      )
      if (!data.status) {
        this.handleCallback({ type, ...data })
        return false
      }
      if (data.data && data.data.businessKey && !gatewayPath) {
        const { data: _formData } = await Form.getFormDataByBusinessKey(data.data.businessKey)
        eventBus.$emit('postFormData', _formData)
      }
      return true
    },
    // 提交按钮操作
    async submitRevoke(type, script, nextUsers = '', actionType = '') {
      let params = {}
      // 提交前置钩子, 这个钩子不能修改表单数据，只能拿到taskDetail进行业务判断，用于业务前置校验
      if (this.onBeforeSubmit) {
        const result = await this.onBeforeSubmit(type, this.taskDetail)
        if (result === false) return
      }

      // 每次触发按钮的时候，都先重置内置的属性
      this.resetConfig()

      try {
        // 处理前的二次确认
        const isConfirm = await this.handleBeforeActionConfirm(type)
        if (!isConfirm) return

        // 处理按钮脚本, 可以修改表单数据，修改当前实例的内置变量，返回false阻止提交
        if (script) {
          const flag = await this.tempScript(script, params)
          if (!flag) {
            return
          }
        }

        // 1、同意按钮[APPLY]校验表单
        const _isCheck = type === APPLY
        let _params = await this.getParams(_isCheck)
        // 整合params
        params = { ..._params, ...params }

        // 前端脚本设置，是否主动选择下一节点接收人,不包含传阅、转办
        if (this.customNextUser && !actionType && ![TO_READ, AGENT].includes(type)) {
          if (!this.taskDetail) {
            const taskDetailValue = await taskApi.taskDetail({
              id: this.taskId,
              type: getClientType(),
            })
            this.setValueByKeyForTaskDetail(taskDetailValue)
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
              // 会签标志通过按钮脚本配置nextActivityNodeList传入
              this.taskDetail.nextActivityNodeList.some(node => {
                if (node.id === item.activityId) {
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

        // 执行onBeforeAction钩子, 用于执行工作流动作前的所有业务动作，和修改params
        if (this.onBeforeAction) {
          if (params.formData) {
            params.formData = JSON.parse(Base64.decode(params.formData))
          }
          const result = await this.onBeforeAction(type, params)
          if (params.formData) {
            params.formData = Base64.encode(JSON.stringify(params.formData))
          }
          if (result === false) return
        }

        if (!params.formData) {
          return this.handleCallback({
            status: false,
            type,
            message: '获取表单信息失败，请联系管理员！',
          })
        }

        // 所有操作先保存一次表单数据接口
        const isModifyFormData = await this.handleModifyFormData(params.formData, type, params.scenario)
        if (!isModifyFormData) {
          return
        }

        // 开始流程处理
        if (type === APPLY) {
          if (!params.comment) params.comment = '同意'
          await this.handleAgree(params)
        } else if (type === REJECT) {
          await this.handleReject(params)
        } else if (type === DELEGATE || type === COMMUNICATION_TASK || type === COMMUNICATION_TASK_REPLY) {
          if (this.$refs.communicationTask) {
            if (this.taskDetail && this.taskDetail.communicateUser) {
              params.communicateUsers = [this.taskDetail.communicateUser]
            }
            this.$refs.communicationTask.showDialog(params, type)
          }
        } else if (type === COMMUNICATION_TASK_CANCEL) {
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
        } else if (type === STOP) {
          await this.handleEndProcess(params)
        } else if (type === AGENT) {
          if (this.$refs.agentDialog) {
            this.$refs.agentDialog.showDialog(params)
          }
        } else if (type === TO_READ) {
          if (this.$refs.toReadDialog) {
            this.$refs.toReadDialog.show(params)
          }
        } else if (type === TEMPSAVE) {
          await this.handlTempSave(params)
        } else if (type === MULTI_INSTANCE_ADD) {
          if (this.$refs.multiInstanceAddDialog) {
            this.$refs.multiInstanceAddDialog.showDialog({
              ...params,
              activityId: this.activityId,
            })
          }
        } else if (type === MULTI_INSTANCE_PASSED) {
          if (!params.comment) params.comment = '同意'
          this.handleComplete(params, 'PASSED')
        } else if (type === MULTI_INSTANCE_REJECT) {
          this.handleComplete(params, 'REJECT')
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

    async handleBeforeActionConfirm(type) {
      const MESSAGE = {
        [APPLY]: '确定同意此任务吗？',
        [STOP]: '确定终止此任务吗？',
        [COMMUNICATION_TASK_CANCEL]: '确定取消由你发起的所有沟通？',
        [MULTI_INSTANCE_PASSED]: '确定赞成此会签内容吗？',
        [MULTI_INSTANCE_REJECT]: '确定反对此会签内容吗？',
      }
      if (!MESSAGE[type]) return true
      const confirm = await this.$confirm(MESSAGE[type], '提示', {
        type: 'warning',
      }).catch(() => {})
      if (confirm !== 'confirm') {
        this.$message.info('取消操作！')
        this.initUserDialog()
      }
      return confirm === 'confirm'
    },

    // 同意
    async handleAgree(params) {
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
    },
    // 查询任务详情, taskId的时候触发
    async fetchTaskDetail() {
      if (!this.taskDetail && !this.taskId) {
        this.handleCallback({
          type: 'INIT',
          status: false,
          data: null,
          message: '组件属性，至少设置taskDetail或者taskId任意一项',
        })
        return
      }
      if (!this.taskDetail && this.taskId) {
        const taskDetailValue =
          (await taskApi.taskDetail({
            id: this.taskId,
            type: getClientType(),
          })) || null
        this.setValueByKeyForTaskDetail(taskDetailValue)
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
