<template>
  <div>
    <div v-if="html">
      <online-form
        ref="onlineForm"
        :refId="refId"
        :html="html"
        :data="data"
        :permission="permission"
        :customerParams="customerParams"
        :formEventHandler="formEventHandler"
        :initFillData="true"
        :isView="true"
      />
    </div>
    <div class="btn-area" v-if="btnConfig.show">
      <el-button type="primary" @click="handleSave">保存</el-button>
      <el-button @click="handleCancel">取消</el-button>
    </div>
    <!-- 按钮插槽 -->
    <slot></slot>
  </div>
</template>
<script>
import OnlineForm from './OnlineForm'
import formContent from '@/api/formContent'
import defaultsDeep from 'lodash/defaultsDeep'
import cloneDeep from 'lodash/cloneDeep'
import { getOnlineFormData } from '@/core/formUtils'
import Ajax from '@/request/convertors/ajax-config'
import { request, reqWebApi } from '@/request/index'
export default {
  name: 'OpPermissionOnlineForm',
  props: {
    validate: {
      type: Boolean,
      default: true,
    },
    formKey: {
      type: String,
      default: '',
    },
    permissionKey: {
      type: String,
      default: '',
    },
    permissionNodeKey: {
      type: String,
      default: '',
    },
    formId: {
      type: String,
      default: '',
    },
    refId: {
      type: String,
      default: 'customer-form-1',
    },
    defaultData: {
      type: Object,
      default: () => {},
    },
    frontKey: {
      type: String,
      default: 'dynamicform',
    },
    type: {
      type: String,
      default: 'pc',
    },
    btnConfig: {
      type: Object,
      default: () => ({
        show: false,
        action: 'customer',
      }),
    },
  },
  data() {
    return {
      data: {},
      html: null,
      permission: null,
      buttonActions: null,
      formInstanceId: '',
      customerParams: {},
      formEventHandler: null,
    }
  },
  components: {
    OnlineForm,
  },
  watch: {
    defaultData: {
      handler(val) {
        if (val) {
          this.data = defaultsDeep(cloneDeep(val), this.data)
        }
      },
      deep: true,
    },
  },
  methods: {
    autoSubmit(params, hasId) {
      const ajax = config => new Ajax(config)
      const _action = hasId ? 'update' : 'create'
      const HANDLER_API = ajax().post(`/${this.frontKey}/defaultFormHandler/${_action}`)
      request(HANDLER_API, {
        formInstanceId: this.formInstanceId,
        ...params,
      }).then(res => {
        this.$message.success(res.message)
      })
    },
    async handleSave() {
      let formVal = null
      try {
        if (this.validate) {
          const _val = await getOnlineFormData(true)
          formVal = JSON.parse(_val)
        } else {
          formVal = this.data
        }
        this.$emit('save', {
          ...formVal,
        })
      } catch (error) {
        this.$emit('validate-error', error)
      }
    },
    setFormData() {},
    async getForm() {
      let formRes = null
      if (this.formId) {
        formRes = await formContent.getFormById(this.formId, this.type)
      } else if (this.formKey) {
        formRes = await formContent.getV2FormByKey({
          formKey: this.formKey,
          permissionKey: this.permissionKey,
          permissionNodeKey: this.permissionNodeKey,
          clientType: this.type ? this.type.toLocaleUpperCase() : 'PC',
        })
      } else {
        console.error('请输入表单id或者表单key')
        return
      }
      let _me = this
      const { formHtml, data, permission, diyJs, btnActions, formInstanceId } = formRes

      this.data = defaultsDeep(cloneDeep(this.defaultData), data)
      this.permission = permission
      if (!this.permission.table) {
        this.setTablePermission()
      }
      this.html = formHtml
      this.buttonActions = btnActions
      this.formInstanceId = formInstanceId
      eval(diyJs)
    },
    handleCancel() {
      this.$emit('cancel')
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
    //configList: [{nodeId: 'form', permission: {add: true, del: true, hidden: false, required: false}}]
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
  },
  created() {
    this.getForm()
  },
}
</script>
<style>
.btn-area {
  text-align: center;
}
</style>
