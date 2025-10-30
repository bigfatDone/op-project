<template>
  <div  class="flow-form-config">
    <el-form label-position="right" :label-width="labelWidth" :model="bpmForm" size="mini">
      <el-form-item label-width="90px" label="PC端" v-show="bpmForm.pc.type === 'INNER'" class="flow-form-config__form">
        <el-tag v-if="bpmForm.pc.name">{{ bpmForm.pc.name }}</el-tag>
        <template v-if="!bpmForm.pc.name">
          <el-button v-if="configDataRootKey===elementId" class="operation_text">请选择</el-button>
          <el-button v-else class="operation_text" @click="onSwitch">请设置全局配置表单</el-button>
        </template>
        <template v-if="isNodeFormConfigSwitch">
          <el-button icon="el-icon-search" @click="selectForm(bpmForm.pc)" :disabled="!isEditor"></el-button>
          <el-button
              v-if="bpmForm && bpmForm.pc.name"
              :disabled="!isEditor"
              @click="clearForm(bpmForm.pc)"
              icon="el-icon-refresh-left"
          ></el-button>
        </template>
      </el-form-item>

      <el-form-item label-width="90px" v-show="bpmForm.pc.type === 'FRAME'" label="PC端URL">
        <el-input v-model="bpmForm.pc.formValue"></el-input>
      </el-form-item>

      <el-form-item label-width="90px" label="设置" v-if="type !== '2' && bpmForm.pc.name">
        <template v-if="btnConfig.formPermission">
          <el-button v-if="bpmForm.pc.name" size="mini" @click="openFormAuthDialog()" icon="icon-permission">授权</el-button>
          <div class=" flow-config__alert flow-config__alert-danger" v-if="!hasPermission" style="margin-left: -30px;">
            尚未初始化/配置表单授权，请点击授权按钮操作设置！
          </div>
        </template>
        <template v-if="btnConfig.batchPermission">

          <el-button size="mini" icon="icon-permission" @click="openBatchFormAuthDialog()">批量授权</el-button>
          <el-dropdown @command='handleExport'>
            <el-button type="primary" style="margin-left: 8px">
              导出<i class="el-icon-arrow-down el-icon--right"></i>
            </el-button>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item command='field'>字段权限</el-dropdown-item>
              <el-dropdown-item command='table'>子表操作权限</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
          <import-permission v-if="!isAssp" :defConfigData="defConfigData" @update-config-data="handleImport"></import-permission>
        </template>
      </el-form-item>
    </el-form>
    <op-form-dialog
        ref="OpFormDialog"
        :single="true"
        @onConfirm="dialogConfirm"
        :formType="curSelectForm.formType"
        appendToBody></op-form-dialog>
    <FlowFormAuth ref="flowFormAuth"
                  :isFormAuthConfig="isEditor"
                  :formPermissionUrl="formPermissionUrl"
                  :defConfigData="defConfigData"
                  :is-assp="isAssp"
                  :disabled-activitys="disabledActivitys"
                  @on-form-auth="onFormAuth" ></FlowFormAuth>
  </div>
</template>

<script>
import bpmnInject from '@/components/mixins/bpmnInject';
import { EventBus } from '@/helper/eventBus';
import OpFormDialog from './OpFormDialog';
import FlowFormAuth from './FlowFormAuth';
import BatchFormAuth from './BatchFormAuth/index'
import { exportPermissionXlsxAction, exportTablePermissionXlsxAction } from './ExportPermissionXlsx/index';
import ImportPermission from './ExportPermissionXlsx/import';

export default {
  props: {
    onSetSwitchTab: Function,
    labelWidth: {
      type: String,
      default: '100px',
    },
    formPermissionUrl: String,
    bpmnId: String,
    title: String,
    formType: String,
    id: String,
    type: String,
    isNodeFormConfigSwitch: {
      type: Boolean,
      default: false,
    },
    isFormAuthConfig: {
      type: Boolean,
      default: true,
    },
    isEditor: {
      type: Boolean,
      default: true,
    },
    showConfig: {
      type: Object,
      default: () => {}
    },
    isAssp: {
      type: Boolean,
      default: false
    },
    disabledActivitys: { // 节点授权不可编辑
      type: Array,
      default: () => [],
    },
  },
  components: {
    FlowFormAuth,
    ImportPermission,
    OpFormDialog,
  },
  mixins: [bpmnInject],
  data() {
    return {
      currentNodeConfig: null,
      bpmForm: {
        pc: {
          type: 'INNER',
        },
        mb: {
          type: 'INNER',
        },
      },
      elementId: '',
      showAuthorizeSubData: false,
      formDialogVisible: false,
      formListData: [],
      tableColumns: [
        { prop: 'formKey', label: '表单key' },
        { prop: 'name', label: '表单名称', width: '300' },
        { prop: 'version', label: '版本号' },
      ],
      pageResult: {
        pageNo: 1,
        pageSize: 50,
        total: 0,
      },
      curSelectForm: {},
      files: [],
      // isEditor: true
    };
  },
  watch: {
    bpmForm: {
      handler(newValue, oldValue) {
        // this.updateForm();
      },
      deep: true,
    },
    id: {
      immediate: true,
      handler(val) {
        if (val && val.length) {
          this.elementId = val;
          this.resetFormList();
        }
      },
      deep: true,
    },
    bpmnId: {
      handler(val) {
        val && this.resetFormList();
      },
      deep: true,
    },
    defConfigData: {
      handler(val) {
        val && this.resetFormList();
      },
      deep: true,
    },
  },
  computed: {
    hasPermission() {
      return this.currentNodeConfig
          && this.currentNodeConfig.permission
          && Array.isArray(this.currentNodeConfig.permission)
          && this.currentNodeConfig.permission.length;
    },
    btnConfig() {
      return this.showConfig || {}
    }
  },
  methods: {
    resetFormList() {
      if (!this.defConfigData) {
        return;
      }
      /**
       * 默认只允许根节点配置表单，不配置表单权限。
       * */
      this.currentNodeConfig = this.getNodeConfigByElementId(this.elementId) || false;
      const pc = this.rootNodeConfig?.form?.pc || null;
      if (!pc) {
        this.bpmForm.pc = { type: 'INNER' }; // this.formConfig.form.pc ||
        this.$forceUpdate();
      } else {
        this.bpmForm.pc = this.rootNodeConfig.form.pc;
        this.$forceUpdate();
      }
    },
    updateElementPCFormKey(form, action) {
      // 默认值为null，首次使用需要初始化为对象
      if (!this.rootNodeConfig) this.rootNodeConfig = { form: {} };
      this.rootNodeConfig.form = { pc: form };
      // 初始化表单权限permission
      EventBus.$emit('permission-update', form.formValue);
      if (action === 'NEW') {
        // 如果切换表单，曾清空原本表单配置属性
        for (const key in this.defConfigData) {
          if (this.defConfigData[key] && this.defConfigData[key].permission) {
            delete this.defConfigData[key].permission;
          }
        }
      }
    },
    handleExport(command) {
      if(command === 'field') {
        exportPermissionXlsxAction(this.defConfigData)
      } else if (command === 'table') {
        exportTablePermissionXlsxAction(this.defConfigData)
      }

    },
    dialogCancel() {},
    dialogConfirm(data) {
      if (data && data.length > 0) {
        data = data[0];
        if (this.curSelectForm && this.curSelectForm.formValue && this.curSelectForm.formValue !== data.formKey) {
          const this_ = this;
          this.$confirm('更换表单将会清除之前的表单配置(权限配置)，是否确认更换？', '敏感操作提示！', {
            cancelButtonText: '取消',
            confirmButtonText: '确定',
            type: 'error',
            closeOnClickModal: false,
          }).then(() => {
            this.clearForm(this_.curSelectForm, () => {
              this_.curSelectForm.formValue = data.formKey;
              this_.curSelectForm.name = data.name;
              this_.formDialogVisible = false;
              this_.updateElementPCFormKey(
                this_.curSelectForm,
                'NEW',
              ); /** 更新提交数据时：表示全新，还是合并数据 */
              this_.$forceUpdate();
            });
          });
        } else {
          this.curSelectForm.formValue = data.formKey;
          this.curSelectForm.name = data.name;
          this.formDialogVisible = false;
          this.updateElementPCFormKey(this.curSelectForm);
          this.$forceUpdate();
        }
      }
    },
    selectForm(form) {
      form && (this.curSelectForm = form);
      this.$refs.OpFormDialog.showDialog();
    },

    // 批量设置授权
    openBatchFormAuthDialog() {
      const params = {
        formKey: this.bpmForm.pc.formValue,
        elementId: this.elementId,
        parentflowKey: '',
        type: this.formType,
      };
      BatchFormAuth({
        params,
        originPermission: [],
        formPermissionUrl: this.formPermissionUrl,
        isFormAuthConfig: this.isEditor,
        defConfigData: this.defConfigData,
        isAssp: this.isAssp,
        disabledActivitys: this.disabledActivitys,
      }).then(formAuthData => {
        const {activities, batchFields, batchTables} = formAuthData
        const message = {}

        const errorItems = []

        activities.forEach(_a => {
          if(_a.indexOf('Activity') === -1) {
            return
          }
          message[_a] = {
            new: [],
            modify: []
          }
          if (!this.defConfigData[_a]) {
            this.defConfigData[_a] = {
              permission: []
            };
          }

          // 存在一些错误的节点，节点id存在，但是没有permission数组
          if(!this.defConfigData[_a].permission) {
            errorItems.push(_a)
            return
          }
          // 处理新的permission列表table对象
          for(let batchTable of batchTables) {
            if(this.defConfigData[_a].permission.every(table => table.name !== batchTable.name)) {
              this.defConfigData[_a].permission.push(batchTable)
            }
          }

          for(let table of this.defConfigData[_a].permission) {
            // 查找需要批量更新的字段是否存在table中
            const filtersFields = batchFields.filter(x => x.tableName === table.name)
            if(filtersFields.length > 0) {
              for(let field of filtersFields) {
                const targetField = table.entityFieldList.find(x => {
                  return  x.name === field.name
                })
                if(targetField) {
                  // 如果找到，只修改全新字段
                  targetField.read = field.read
                  targetField.write = field.write
                  targetField.required = field.required
                  message[_a].modify.push({
                    field
                  })
                } else {
                  // 如果找不到，说明是建模新增字段，直接给table.entityFieldList推入一个新的字段
                  const newField = {
                    cannotConfig: field.cannotConfig,
                    customFieldName: field.customFieldName,
                    description: field.description,
                    name: field.name,
                    read: field.read,
                    write: field.write,
                    required: field.required,
                  }
                  table.entityFieldList.push(newField)
                  message[_a].new.push({
                    field
                  })
                }
              }
            }
          }
          // console.info(message)
        })
        console.log(errorItems)
        let text = '批量修改成功'
        if(errorItems.length > 0) {
          text += `，但是以下节点没有权限配置，无法批量修改：${errorItems.join('、')}`
        }
        this.$message.success(text)
      })
    },
    // 导入权限
    handleImport(configData) {
      this.defConfigData = Object.assign(this.defConfigData, configData)
      this.$message.success('导入成功')
    },
    // 设置表单权限弹窗
    openFormAuthDialog() {
      const param = {
        formKey: this.bpmForm.pc.formValue,
        elementId: this.elementId,
        parentflowKey: '',
        type: this.formType,
      };
      const originPermission = this.currentNodeConfig?.permission || [];
      this.$refs.flowFormAuth.showDialog(param, originPermission);
    },
    // 表单权限
    onFormAuth(formAuthData) {
      if (formAuthData.activities && formAuthData.activities.length) {
        formAuthData.activities.map(_a => {
          if (!this.defConfigData[_a]) {
            this.defConfigData[_a] = {};
          }
          this.defConfigData[_a].permission = formAuthData.permission;
        })
      } else {
        if (!this.currentNodeConfig) {
          this.currentNodeConfig = this.defConfigData[this.elementId] = {};
        }
        this.currentNodeConfig.permission = formAuthData.permission;
      }
    },
    clearForm(form, callBack) {
      // TODO 切换可formKey 权限需要全部重置
      // TODO 暂时只考虑PC
      if (this.defConfigData && this.currentNodeConfig) {
        if (this.rootNodeConfig.form) delete this.rootNodeConfig.form;
        if (this.currentNodeConfig.permission) delete this.currentNodeConfig.permission;
      }
      // 切换
      if (callBack) {
        callBack();
        this.rootNodeConfig.form = { pc: this.curSelectForm };
      } else {
        // 直接清空
        this.bpmForm.pc = { type: 'INNER' };
        form.name = '';
        form.formValue = '';
        // 初始化表单权限permission,此操作全部清空
        EventBus.$emit('permission-update', '');
      }
    },
    handleRemove(file, fileList) {
      this.bpmForm.pc.helpFile = '';
    },
    onSwitch() {
      if (this.onSetSwitchTab && typeof this.onSetSwitchTab === 'function') {
        this.onSetSwitchTab({ name: 'bpmn:Process' });
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.flow-form-config{
  margin: 10px 0 15px;
  ::v-deep .el-form-item__content{
    text-align: left;
  }
  &__form{
    button{
      margin-left: 10px !important;
    }
  }
  .operation_text{
    cursor: pointer;
  }
}
div >>> .box-card {
  margin-bottom: 20px;
}

div >>> .box-card .clearfix {
  padding-top: 20px;
}

div >>> .el-collapse-item__header {
  height: 40px;
  line-height: 40px;
  font-size: 14px;
  font-weight: bold;
}

div >>> .el-button {
  padding: 7px;
  margin-left: 10px;
}
.upload-demo {
  display: inline-block;
}

.upload-demo >>> .el-upload {
  display: inline;
}
.upload-demo >>> .el-upload-list__item {
  margin-top: 5px !important;
}
</style>
