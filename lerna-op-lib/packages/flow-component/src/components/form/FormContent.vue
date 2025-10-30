<template>
  <div class="form-content" id="flow-form-content">
    <div class="form-content__header" :style="{ width: clientWidth }">
      <slot name="headLeft"></slot>
      <div class="taskName" v-if="taskName && clientType === 'PC'">
        当前节点：<span>{{ taskName || '无' }}</span>
      </div>
      <div class="title">{{ title || processName || '无' }}</div>
      <template v-if="showTitle">
        <el-button v-if="toReader" size="mini" type="primary" @click="showToReadDialog" round plain>传阅</el-button>
        <el-button
          v-if="clientType === 'PC'"
          size="mini"
          type="primary"
          @click="copyTitle(title || processName || '无')"
          round
          plain
          >复制标题和链接</el-button
        >
        <el-button v-if="showMsg()" size="mini" type="primary" @click="showMsgDialog" round plain>查看</el-button>
      </template>
      <!-- <div class="tips" v-if="taskName && clientType === 'PC'"></div> -->
    </div>
    <slot name="timeNotice"></slot>
    <div v-if="html" :class="['form-content__container', hasTimeNotice ? 'form-content__top' : '']">
      <online-form
        ref="onlineForm"
        :html="html"
        :data="data"
        :permission="permission"
        :initFillData="true"
        :isView="true"
        :nodeId="nodeId"
        :customerParams="customerParams"
        :formEventHandler="formEventHandler"
      />
    </div>
    <msg-dialog ref="MsgDialog"></msg-dialog>
  </div>
</template>
<script>
import flowApi from '@/api/flow'
import Ajax from '@/request/convertors/ajax-config'
import ProcessInstance from '../../api/processInstance'
import { getOnlineFormData } from '@oppein/op-web-form/lib/form-utils.umd'
import MsgDialog from './component/MsgDialog.vue'
import eventBus from '../../helper/eventBus'
import { __GET } from '@/request'
import baseUrlInst from '@/request/baseURL'
import { throttle } from 'lodash'

/**
 * @WARNING 此组件单独使用仅能作为展示表单信息使用，如果需要编辑并操作表单需要结合：import { getOnlineFormData } from '@oppein/op-web-form/lib/form-utils.umd.js'
 * getOnlineFormData方法异步返回表单数据，作为更新表单的参数,具体使用参考示例
 * @description 动态表单渲染组件，基于流程modelKey/流程id/草稿id/实例id/客户端类型等标识获取表单对象进行渲染，数据回填
 * @property title <String> 自定义标题，为空情况下默认使用实例名称(processName)
 * @property flowKey <String> 流程modelKey用于获取表单对象信息，仅有流程key场景,具体逻辑在 getFormInfoVal()
 * @property flowId <String> 流程id用于获取表单对象信息，作用等价于【flowKey】
 * @property draftId <String> 流程草稿id用于获取【草稿状态下】的表单对象信息，作用等价于【flowKey】
 * @property taskId <String> 流程待处理任务id用于获取某个节点下的表单对象信息，作用等价于【flowKey】，用于任务处理场景
 * @property instId <String> 流程实例id用于获取某个节点下的表单对象信息，作用等价于【flowKey】，用于任务处理场景
 * @property formDetail <Object> 流程表单对象信息，用于表单节点渲染，外部传入，等价于【flowKey】查询获取
 * @property defaultFormData <Object> 流程表单组件字符串，用于表单节数据回填，外部传入，等价于【flowKey】查询获取
 * @property readOnly <Boolean> 是否为只读模式，不可编辑
 * @property toReader <Boolean> 右上角是否展示传阅入口功能，需要结合FlowAction使用，否则无效。
 * @example <form-content  instId="[instId]" :readOnly="false"/>
 * <template>
 *     <form-content :flowKey="flowKey" :readOnly="false" />
 *     <el-button @click="updateFormData">保存<el-button>
 * </template>
 * <script>
 * import { getOnlineFormData } from '@oppein/op-web-form/lib/form-utils.umd.js'
 * import { Base64 } from 'js-base64'
 * export default{
 * 	  data() {
 *      return {
 * 		    flowKey: 'xxx',
 * 		  }
 *    },
 *    methods: {
 *      updateFormData() {
 *        const formData = await getOnlineFormData()
 *        const _option = {
 *          processInstanceId: this.instId,
 *          formData: Base64.encode(formData), // 目前必须转为Base64
 *        }
 *         await Form.formInstanceUpdate(_option) // request api
 *      }
 *    }
 * }
 *
 * */
export default {
  name: 'form-content',
  components: { MsgDialog },
  props: {
    title: String,
    flowKey: String,
    flowId: String,
    type: String,
    draftId: String,
    taskId: String,
    instId: String,
    formDetail: Object,
    defaultFormData: Object,
    readOnly: {
      type: Boolean,
      default: false,
    },
    toReader: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      data: {},
      html: null,
      businessKey$: null,
      permission: null,
      processName: null,
      taskName: null,
      nodeId: null,
      processDefConfig: {},
      customerParams: {},
      formEventHandler: null,
      formVal: {},
      clientWidth: '92%',
      showTitle: true,
      hasTimeNotice: false,
    }
  },
  computed: {
    clientType() {
      if (this.type) {
        return this.type.toLocaleUpperCase()
      } else {
        return 'PC'
      }
    },
  },
  async mounted() {
    this.hasTimeNotice = !!this.$slots.timeNotice
    let formVal = await this.getFormInfoVal()
    // 传递给操作面板，复用数据，避免再次调用接口
    if (formVal) {
      this.$emit('onLoadDetail', formVal)
    }
    this.formVal = formVal
    if (!formVal) return

    if (formVal.getProcessDefinitionKey) {
      // 设置流程相关属性
      this.processDefConfig.processModelKey = formVal.getProcessDefinitionKey.split('_')[0]
      this.processDefConfig.processDefKey = formVal.getProcessDefinitionKey
      this.processDefConfig.version = formVal.getProcessDefinitionKey.split('_')[1]
    }
    // 发起根据流程key获取表单
    let _me = this
    const ajax = config => new Ajax(config)
    this.html = formVal.formHtml
    this.businessKey$ = formVal?.businessKey || null
    this.initFormData(formVal.data)
    this.processName = formVal.title || formVal.processDefinitionName || formVal.processInstanceName || ''
    this.taskName = formVal.taskName
    this.permission = formVal.permission
    if (!this.permission.table) {
      this.setTablePermission()
    }
    // 只读
    if (this.readOnly) {
      for (let table in this.permission.fields) {
        const bodef = this.permission.fields[table]
        if (bodef) {
          for (let fname in bodef) {
            if (bodef[fname] === 'w' || bodef[fname] === 'b') {
              bodef[fname] = 'r'
            }
          }
        }
        this.permission.fields[table] = bodef
      }
      for (let tableName in this.permission.table) {
        this.permission.table[tableName] = {
          add: false,
          del: false,
          hidden: false,
          required: false,
        }
      }
    }
    // 保存之后需要刷新表单数据
    eventBus.$on('postFormData', data => {
      this.initFormData(data)
    })
    eval(formVal.diyJs)

    // iframe 父级获取表单数据 监听
    if (window.parent !== window) {
      window.addEventListener('message', this.getDataFromOnlineForm)
    }

    // 监听元素宽度，增加Lodash的节流
    this.handleResize()()
    window.addEventListener('resize', this.handleResize())
  },
  destroyed() {
    // iframe 父级获取表单数据时间销毁
    window.removeEventListener('message', this.getDataFromOnlineForm)
    window.removeEventListener('resize', this.handleResize())
  },
  methods: {
    // 监听元素宽度
    handleResize() {
      return throttle(() => {
        const widthValue = window.document.getElementById('flow-form-content').clientWidth
        this.clientWidth = widthValue + 'px'
        this.showTitle = widthValue > 500
      }, 200)
    },
    // iframe 父级获取表单数据
    async getDataFromOnlineForm(e) {
      const _me = this
      if (e.data.type === 'GET_ONLINE_FORM_DATA') {
        const validate = e.data.validate || false
        window.parent.postMessage(
          {
            type: 'ONLINE_FORM_DATA',
            data: await getOnlineFormData(validate),
          },
          '*'
        )
      } else if (e.data && e.data.type && e.data.type === 'UPDATE_ONLINE_FORM_DATA') {
        this.initFormData(e.data.data)
      } else if (e.data && e.data.type && e.data.type === 'GET_ONLINE_FORM_CONTEXT') {
        this.getOnlineFormContext(e)
      }
    },
    async getOnlineFormContext(e) {
      const _me = {
        permission: this.permission,
        processName: this.processName,
        taskName: this.taskName,
        nodeId: this.nodeId,
        $Formulas: this.$Formulas,
      }
      if (e.data.type === 'GET_ONLINE_FORM_CONTEXT') {
        window.parent.postMessage(
          {
            type: 'ONLINE_FORM_CONTEXT',
            data: JSON.stringify(_me),
          },
          '*'
        )
      }
    },
    getDetail(flowId) {
      return flowApi.getFormHtml({
        id: flowId || this.flowId,
        type: this.clientType,
      })
    },
    async getFormInfoVal() {
      let _formVal = null
      /**
       * 表单渲染数据有3种方式获取
       * 1、外部传入formDetail
       * 2、通过draftId获取
       * 3、通过taskId获取
       * 4、通过instId获取
       * 5、通过flowId获取
       * 6、通过flowKey获取
       */
      const loading = this.$loading()
      if (this.formDetail) {
        // 1、外部传入formDetail
        _formVal = this.formDetail
        if (this.flowKey) {
          // 外部获取详情的时候，解决部分配置不齐全，由 flow key 查询补全
          const flowId = await flowApi.getFlowId(this.flowKey)
          const _temp = (await this.getDetail(flowId)) || {}
          _temp.data = _formVal.data
          _formVal = _temp
        }
      } else if (this.draftId) {
        // 2、草稿ID获取详情
        _formVal = await ProcessInstance.getDraft({
          id: this.draftId,
          type: this.clientType,
        })
      } else if (this.taskId) {
        // 3、通过taskId获取
        _formVal = await flowApi.getDetailByTaskId({
          id: this.taskId,
          type: this.clientType,
        })
      } else if (this.instId) {
        // 4、通过instId获取
        _formVal = await flowApi.getDetailByInstId({
          id: this.instId,
          type: this.clientType,
        })
      } else if (this.flowId) {
        // 5、通过flowId获取
        _formVal = await this.getDetail()
      } else if (this.flowKey) {
        // 6、通过flowKey获取
        const flowId = await flowApi.getFlowId(this.flowKey)
        _formVal = await this.getDetail(flowId)
      }
      if (_formVal && _formVal.activityId) this.nodeId = _formVal.activityId
      loading.close()
      return _formVal
    },
    showToReadDialog() {
      if (!this.$parent || !this.$parent.$children) return
      this.$parent.$children.map($child => {
        if ($child.submitRevoke) {
          $child.submitRevoke('/task/toRead')
        }
      })
    },
    // 处理初始化data
    initFormData(formData) {
      /**
       * defaultFormData可能会带有id和form_instance_id
       * 需要删除id字段和把form_instance_id换成flowKey换来的form_instance_id
       */
      if (this.defaultFormData) {
        const _formInstacneId = formData[Object.keys(formData)[0]].form_instance_id
        removeIdKey(this.defaultFormData, _formInstacneId)
        this.data = this.defaultFormData
      } else {
        this.data = formData
      }
      function removeIdKey(data, formInstacneId) {
        if (typeof data === 'object') {
          for (let key in data) {
            if (key === 'id') {
              delete data[key]
            } else if (key === 'form_instance_id') {
              data[key] = formInstacneId
            } else if (key.indexOf('sub_dyfo_') > -1 && Array.isArray(data[key])) {
              for (let item of data[key]) {
                if (!item.form_instance_id) {
                  item.form_instance_id = formInstacneId
                }
                removeIdKey(item, formInstacneId)
              }
            } else {
              removeIdKey(data[key], formInstacneId)
            }
          }
        }
      }
    },
    // FIXME: 后续要对接后端返回子表控制，现在暂时由formContent自行控制
    setTablePermission() {
      if (this.permission) {
        this.permission.table = {}
        for (let key in this.permission.fields) {
          const sub_b = Object.values(this.permission.fields[key]).some(x => x == 'b')
          const sub_w = Object.values(this.permission.fields[key]).some(x => x == 'w')
          if (sub_b || sub_w) {
            this.permission.table[key] = {
              add: true,
              del: true,
              hidden: false,
              required: sub_b,
            }
          } else {
            this.permission.table[key] = {
              add: false,
              del: false,
              hidden: false,
              required: false,
            }
          }
        }
      }
    },
    // FIXME: 特殊处理子表权限
    handleSubTablePermission(tableName, configList) {
      for (let config of configList) {
        const { nodeId, permission } = config
        if ((this.nodeId && this.nodeId === nodeId) || (!this.nodeId && nodeId === 'form') || !nodeId) {
          this.permission.table[tableName] = Object.assign(this.permission.table[tableName], permission)
        }
      }
    },
    /**
     * 设置子表数据操作权限
     * @param {*} subTableName 子表表名
     * @param {Function} cusmerHandle    自定义函数function(subList, nodeId, boData){}, 优先执行function, function中处理每一项子表数据，sub_row_readonly=true代表数据只读，sub_row_no_delete=true代表数据不可删除
     *                      subList: subTableName对应的子表数据
     *                      nodeId: 当前任务的nodeId,只有任务详情存在nodeId
     *                      boData: 整个表单的数据
     * @param {String} cusmerHandle form/task，task代表处理所有节点任务详情，form代表动态表单单独使用和流程实例详情
     */
    setRowControlPermission(subTableName, customHandle) {
      let path = []
      for (let map of Object.entries(this.data)) {
        const [key, val] = map
        if (Object.prototype.hasOwnProperty.call(val, `sub_${subTableName}`)) {
          path = [key, `sub_${subTableName}`]
        }
      }
      if (path.length === 0) return
      const nodeId = this.nodeId
      const boData = this.data
      const isCustomFunc = customHandle && typeof customHandle === 'function'
      const isType = customHandle && typeof customHandle === 'string'
      if (isCustomFunc) {
        customHandle(this.data[path[0]][path[1]], nodeId, boData)
      } else if (isType) {
        if ((custom === 'task' && nodeId) || (custom === 'form' && !nodeId)) {
          for (let item of this.data[path[0]][path[1]]) {
            item.sub_row_readonly = true
            item.sub_row_no_delete = true
          }
        }
      }
    },
    showMsg() {
      return this.clientType === 'PC' && this.$route.path.indexOf('flowStart') == -1
    },
    // 打开信息弹框
    showMsgDialog() {
      this.$refs.MsgDialog.show(this.formVal)
    },
    // 复制标题和链接
    copyTitle(title) {
      const flowUrl = baseUrlInst.getBaseUrl().flowCenter
      const href = `${flowUrl}/work-flow/instance-flow?instId=${this.formVal.processInstanceId || this.formVal.id}`
      const txt = `${title}      ${href}`
      this.$copyText(txt).then(() => {
        this.$message.success('标题和链接已复制到剪贴板中')
      })
    },
  },
}
</script>
<style lang="scss" scoped>
.form-content {
  width: 100%;
  overflow-x: hidden;
  position: relative;
  &__header {
    padding: 16px 16px;
    background-color: #efefef;
    display: flex;
    height: 68px;
    justify-content: space-between;
    align-items: center;
    box-sizing: border-box;
    position: fixed;
    z-index: 99;
    .taskName {
      flex-shrink: 0;
      font-size: 14px;
      text-align: left;
    }
    .title {
      flex: 1;
      text-align: center;
      overflow: hidden;
      font-size: 14px;
      font-weight: 500;
      padding-left: 20px;
      padding-right: 20px;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: normal;
    }
    .tips {
      width: 25%;
      height: 20px;
    }
  }
  &__container {
    margin-top: 68px;
  }
  &__top {
    margin-top: 130px;
  }
}
</style>
