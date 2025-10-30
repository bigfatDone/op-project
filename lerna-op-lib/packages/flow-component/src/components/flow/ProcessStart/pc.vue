<template>
  <div class="process-start">
    <el-row :gutter="10">
      <el-col :span="24" class="btnArea">
        <slot
          name="button"
          :controller="{ start: handleStart, formData: formHtmlVal ? formHtmlVal.data : null }"
        ></slot>
        <el-button type="primary" @click="handleStart()" :disabled="startDisabled">提交</el-button>
        <el-button @click="back" v-if="isBack">返回</el-button>
        <el-button type="success" @click="saveProcessDraft(false)" :disabled="draftDisabled" v-if="isDraft"
          >保存草稿</el-button
        >
      </el-col>
    </el-row>

    <user-dialog ref="userDialog" @onConfirm="onUserConfirm" />
    <!-- TODO: 节点跳转组件 -->
  </div>
</template>
<script>
import { getOnlineFormData } from '@oppein/op-web-form/lib/form-utils.umd.js'
import UserDialog from '../FlowAction/UserDialog.vue'
import { Base64 } from 'js-base64'
import { doHandleToEmitOrToast, hasHandleToEmit } from '../../../request/utils'
import { Flow, Task, ProcessInstance, Form } from '../../../api'
import {
  APPLY,
  TEMPSAVE,
  ERROR,
  HANDLE_BACK,
  HANDLE_DRAFT,
  HANDLE_ERROR,
  HANDLE_SUCCESS,
  SCRIPT,
  SUCCESS,
  UNKNOWN_ERROR,
} from '../FlowAction/constants'
import eventBus from '../../../helper/eventBus'
import ReplaceUserDialog from '../../dialog/ReplaceUserDialog/index.js'
import { PROCESS_DRAFT_MODIFY, PROCESS_DRAFT_SAVE, START } from '@/components/flow/enum'

/**
 * @description 发起流程底部按钮组件
 * @prop flowKey <String> 流程modelKey，流程唯一标识
 * @prop draftId <String> 流程草稿id，存在草稿id的情况下可保存当前修改状态为草稿
 * @prop flowId <String> 流程定义id
 * @prop isDraft <Boolean>是否隐藏保存草稿操作按钮
 * @prop isBack <Boolean>是否隐藏返回草稿操作按钮
 * @prop beforeAction <Function>按钮前置操作
 * @deprecated isUpdateFormData {Boolean} 是否在流程处理过程种更新表单数据，默认为需要：true
 * @event @handle-success 发起流程成功后的回调事件，callback参数：[message]
 * @event @handle-error 发起流程/保存草稿成功后的回调事件，callback参数：[message, ...{...response}]
 * @event @handle-draft 保存草稿成功后的回调事件，callback参数：[message]
 * @event @handle-back 返回操作按钮，callback参数：无
 * @example <process-start flow-key="TEST_MODEL_KEY" flowId-id="xxx"  draft-id="xxx" :isDraft="false"/>
 * */
export default {
  name: 'process-start',
  props: {
    flowKey: String,
    draftId: String,
    flowId: String,
    beforeAction: Function,
    isDraft: {
      type: Boolean,
      default: true,
    },
    isBack: {
      type: Boolean,
      default: true,
    },
    formHtml: {
      type: Object,
      default: () => {},
    },
    gatewayPath: {
      type: String,
      default: null,
    },
    /**
     * @deprecated will be deleted
     * */
    isUpdateFormData: {
      type: Boolean,
      default: true,
    },
  },
  components: {
    UserDialog,
  },
  data() {
    return {
      instanceDraftId: null,
      nextActivityNodeList: [], // 发起流程时，需要从script中获取需要手动选人的节点
      customNextUser: false,
      businessKey: null,
      scripts: null,
      draftScripts: null,
      startDisabled: false,
      startLoading: false,
      draftDisabled: false,
      variables: null,
    }
  },
  created() {
    // 优先props 、其次 query param
    this.instanceDraftId = this.draftId || this.$route.query.draftId || null
    this.businessKey = this.businessKey || this.$route.query.businessKey || null
  },
  async mounted() {
    await this.getFirstActivityButtonList()
    // 如果formHtml有businessKey，则更新businessKey
    setTimeout(() => {
      let el = document.getElementById('flow-form-content')
      if (el && !this.businessKey && el.__vue__ && el.__vue__.businessKey$) {
        this.businessKey = el.__vue__.businessKey$
      }
    }, 1500)
  },
  computed: {
    formHtmlVal() {
      return this.formHtml
    },
  },
  methods: {
    async tempScript(script, params, checkFrom = true) {
      if (script == undefined || script == '') {
        return true
      }
      let _this = this
      let _req = this.$req
      let formContext = document.getElementById('flow-form-content').__vue__
      let dialogVm = {
        replaceUser: ReplaceUserDialog,
      }
      let boData = await getOnlineFormData(checkFrom)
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
    back() {
      if (!hasHandleToEmit.call(this, HANDLE_BACK)) {
        this.$router.back()
      }
    },
    // 选择指定人弹窗回调
    onUserConfirm(type, nextUsers) {
      this.handleStart(nextUsers, true)
    },
    async processStart(data) {
      // 从定义列表发起
      if (this.flowId) {
        data.processDefinitionId = this.flowId
      } else {
        // 通过流程主版本发起
        data.modelKey = this.flowKey
      }

      const request = data.processDefinitionId ? ProcessInstance.startProcessByDefinition : Task.startProcess
      const resp = await request(data, this.gatewayPath).finally(() => this.startLoading.close())
      this.startLoading.close()
      if (resp && resp.status) {
        // 发起成功后删除草稿
        this.instanceDraftId &&
          (await ProcessInstance.deleteProcessDraftWhenStartProcess({
            id: this.instanceDraftId,
          }))
        return doHandleToEmitOrToast.call(this, HANDLE_SUCCESS, SUCCESS, resp.data)
      }
      this.startDisabled = false
      return doHandleToEmitOrToast.call(this, HANDLE_ERROR, ERROR, resp?.message || UNKNOWN_ERROR.message, resp || '')
    },
    async getFormData(isVerification = true) {
      let el = document.getElementsByName('online-form')[0] || false
      // 专门用于URL query 对象传递扩展参数 key extendParams 表名同级字段上送报文
      let extendParams = {}
      if (this.$route.query.extendParams && typeof this.$route.query.extendParams === 'string') {
        try {
          extendParams = JSON.parse(this.$route.query.extendParams) || {}
        } catch (_) {
          console.error('query extendParams 获取出错了！必须为JSON对象字符串', _)
        }
      }
      if (el) {
        try {
          const onlineFormData = await getOnlineFormData(isVerification)
          return {
            extendParams: typeof extendParams === 'string' ? JSON.parse(extendParams) : extendParams,
            formData: onlineFormData,
          }
        } catch (e) {
          console.error('getOnlineFormData function 获取表单出错了！', e)
          return false
        }
      }
      return false
    },
    async handleStart(users, skip = false) {
      let _continue = true
      let params = {}

      this.startLoading = this.$loading()
      this.startDisabled = true
      if (this.scripts && this.scripts.beforeScript && !skip) {
        try {
          _continue = await this.tempScript(this.scripts.beforeScript, params)
        } catch (_) {
          if (process.env.NODE_ENV === 'development') {
            console.log(_)
            throw Error(_)
          }
        }
        if (!_continue) {
          this.startDisabled = false
          this.startLoading.close()
          return
        }
      }
      // 开启自定义选择
      if (this.customNextUser && !users) {
        this.startDisabled = false
        return this.$refs.userDialog.showDialog('START', params, SCRIPT, {
          nextActivityNodeList: this.nextActivityNodeList,
        })
      }
      this.startLoading = this.$loading()
      if (users) {
        params.nextUsers = users
      }
      if (this.beforeAction && typeof this.beforeAction == 'function') {
        _continue = await this.beforeAction()
        if (!_continue) {
          this.startDisabled = false
          this.startLoading.close()
          return
        }
      }
      const form = await this.getFormData()
      if (!form) {
        this.startDisabled = false
        this.startLoading.close()
        return
      }
      if (form.formData) {
        let formData = JSON.parse(form.formData)
        if (formData.dyfo_ad_subsidy_assp_ba && formData.dyfo_ad_subsidy_assp_ba.activity_id) {
          const detail = await ProcessInstance.getActivityDetail({ id: formData.dyfo_ad_subsidy_assp_ba.activity_id })
          const currentTime = new Date().getTime()
          const startDt = new Date(detail.mainProject.startDt).getTime()
          const endDt = new Date(detail.mainProject.endDt).getTime()
          const activityStartDt = new Date(detail.startDt).getTime()
          const activityEndDt = new Date(detail.endDt).getTime()
          if (
            currentTime < startDt ||
            currentTime > endDt ||
            currentTime < activityStartDt ||
            currentTime > activityEndDt
          ) {
            let userInfo = JSON.parse(sessionStorage.getItem('currentUser'))
            let msg =
              userInfo.attributes.departmentType === 'oppein'
                ? '不可发起，当前时间已超过制度的版本时效或活动的有效时间！'
                : '不可发起，当前时间已超过制度的版本时效或活动有效时间！请联系商场管理员。'
            this.startLoading.close()
            return doHandleToEmitOrToast.call(this, HANDLE_ERROR, ERROR, msg, 'message')
          }
        }

        // 整理表单保存参数
        if (!this.businessKey) {
          const option = this.handleData(form, this.businessKey || '', params)
          // 创建记录保存表单数据
          const { status, data, message } = await ProcessInstance.defaultFormHandlerCreate(option, this.gatewayPath)
          if (!status) {
            this.startDisabled = false
            this.startLoading.close()
            return doHandleToEmitOrToast.call(this, HANDLE_ERROR, ERROR, message || '业务系统保存数据异常！')
          }
          this.businessKey = data.businessKey
        }
        // 开始发起动作，先保存草稿
        if (this.businessKey) {
          if (this.instanceDraftId) {
            await this.saveProcessDraft(false, true)
          }
          await this.processStart(this.handleData(form, this.businessKey || '', params))
        }
      } else {
        // 没有动态表单
        await this.processStart(this.handleData(null, '', params))
      }
    },
    handleData(form = null, businessKey = '', p = {}) {
      const params = {
        formData: null,
        scenario: START, // 代表发起场景
        ...p,
      }
      if (form && form.hasOwnProperty('updateFormData')) {
        params.updateFormData = form.updateFormData
      }
      if (form && form.formData) {
        params.formData = Base64.encode(form.formData)
      }
      if (form && form.extendParams) {
        params.extendParams = form.extendParams
      }
      if (this.variables) {
        params.variables = this.variables
      }
      // 从兄弟节点获取流程的businessKey
      businessKey = businessKey ? businessKey : this.getBusinessKey$()
      if (businessKey) {
        params.businessKey = businessKey
      }
      return params
    },
    getBusinessKey$() {
      let businessKeys = []
      const getKey = $children => {
        $children.map(_vm => {
          if (_vm.$vnode.tag && _vm.$vnode.tag.indexOf('form-content') !== -1 && _vm.$data.businessKey$) {
            businessKeys.push(_vm.$data.businessKey$)
          } else if (_vm.$children && _vm.$children.length) {
            getKey(_vm.$children)
          }
        })
      }
      getKey(this.$root.$children)
      return businessKeys[businessKeys.length - 1]
    },
    async createOrUpdateDraft(init, businessKey = '') {
      const params = {}
      const form = await this.getFormData(false)
      if (form && !init) {
        params.formData = Base64.encode(form.formData)
        params.extendParams = form.extendParams || {}
      }
      if (businessKey) {
        params.bizId = businessKey // 关联表单数据的业务主键，即businessKey
      }

      // 更新操作
      if (this.businessKey) {
        if (!this.instanceDraftId) {
          return doHandleToEmitOrToast.call(this, HANDLE_ERROR, ERROR, '草稿id缺失!')
        }
        params.extendParams['draftId'] = this.instanceDraftId
        params.scenario = PROCESS_DRAFT_MODIFY
        await this.tempScript(this.draftScripts.beforeScript, params, false)
        const resp = await ProcessInstance.defaultFormHandlerModify(params, this.gatewayPath)
        // 草稿模式，更新表单渲染回填新建属性
        if (resp.data.formData) {
          eventBus.$emit('postFormData', resp.data.formData)
        }
        if (resp.data.businessKey && !this.gatewayPath) {
          // TODO: 如果有gateway就替换getFormDataByBusinessKey的gateway
          const { data: _formData } = await Form.getFormDataByBusinessKey(this.businessKey)
          eventBus.$emit('postFormData', _formData)
        }
        return resp
      } else {
        // 新建操作
        // 获取流程定义 ID
        params.extendParams['processDefinitionId'] = !this.flowId
          ? await Flow.getFlowId(this.flowKey, this.gatewayPath)
          : this.flowId
        // 新建草稿场景
        params.scenario = PROCESS_DRAFT_SAVE
        await this.tempScript(this.draftScripts.beforeScript, params, false)
        return ProcessInstance.defaultFormHandlerCreate(params, this.gatewayPath).then(res => {
          if (res && res.status) {
            // 临时缓存作为标识，第二次点击暂存按钮为更新操作
            if (res.data.businessKey) {
              this.businessKey = res.data.businessKey
            }
            // 草稿模式，更新表单渲染回填新建属性
            if (res.data.formData) {
              eventBus.$emit('postFormData', res.data.formData)
            }

            // 临时缓存作为草ID， 后续作为闪击
            if (res.data.draftId) {
              this.instanceDraftId = res.data.draftId
            }
          }
          return res
        })
      }
    },
    async saveProcessDraft(init = false, noHandleEmit = false) {
      // 创建或者更新流程草稿
      const loading = this.$loading()
      this.draftDisabled = true
      const resp = await this.createOrUpdateDraft(init, this.businessKey).finally(() => loading.close())
      if (!resp || !resp.status) {
        this.draftDisabled = false
        return doHandleToEmitOrToast.call(this, HANDLE_ERROR, ERROR, resp.message || '草稿保存错误!')
      }
      this.draftDisabled = false
      return noHandleEmit || doHandleToEmitOrToast.call(this, HANDLE_DRAFT, SUCCESS, '提交成功')
    },
    async getFirstActivityButtonList() {
      let data
      if (this.flowId) {
        data = await ProcessInstance.getFirstActivityButtonListByProcessDefinitionId({
          processDefinitionId: this.flowId,
        })
      } else {
        if (!this.flowKey) {
          return doHandleToEmitOrToast.call(this, HANDLE_ERROR, ERROR, '缺少模型key，请检查参数！')
        }
        data = await Flow.getFirstActivityButtonListByModelKey({
          modelKey: this.flowKey,
        })
      }
      const startData = data.find(item => item.requestUri === APPLY)
      const draftData = data.find(item => item.requestUri === TEMPSAVE)
      this.scripts = startData || undefined
      this.draftScripts = draftData || undefined
    },
  },
}
</script>
<style lang="scss">
.process-start {
  width: 100%;
  position: fixed;
  bottom: 0;
  padding: 2em 0;
  z-index: 99;
  border-top: solid 1px #ededed;
  box-sizing: border-box;
  border-top-left-radius: 5px;
  background: #fff;
  box-shadow: 20px 20px 60px #ededed, -20px -20px 60px #ededed;
  border-top-right-radius: 5px;
  .btnArea {
    text-align: center;
  }
}
</style>
