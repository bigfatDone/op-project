<template>
  <div style="margin: 10px 0 15px;">
    <el-form label-position="right" :label-width="labelWidth" :model="bpmForm" size="mini">
      <el-form-item :label="title">
        <el-select v-model="bpmForm.pc.type" placeholder="请选择表单类型">
          <el-option label="在线表单" value="INNER"></el-option>
          <el-option label="URL表单" value="FRAME"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="PC端" v-show="bpmForm.pc.type === 'INNER'">
        <el-tag v-if="bpmForm.pc.name">{{ bpmForm.pc.name }}</el-tag>
        <span v-if="!bpmForm.pc.name" class="operation_text">请选择</span>
        <el-button icon="el-icon-search" @click="selectForm(bpmForm.pc)"></el-button>
        <el-button
          v-if="bpmForm.pc.name"
          @click="clearForm(bpmForm.pc)"
          icon="el-icon-refresh-left"
        ></el-button>
      </el-form-item>
      <!--      <el-form-item v-show="bpmForm.pc.type == 'INNER'" label="手机端">-->
      <!--        <el-tag v-show="bpmForm.mb.name">{{ bpmForm.mb.name }}</el-tag>-->
      <!--        <span v-if="!bpmForm.mb.name" class="operation_text">请选择</span>-->
      <!--        <el-button icon="el-icon-search" @click="selectForm(bpmForm.mb)"></el-button>-->
      <!--        <el-button v-if="bpmForm.mb.name" @click="clearForm(bpmForm.mb)" icon="el-icon-refresh-left"></el-button>-->
      <!--      </el-form-item>-->

      <el-form-item v-show="bpmForm.pc.type === 'FRAME'" label="PC端URL">
        <el-input v-model="bpmForm.pc.formValue"></el-input>
      </el-form-item>

      <el-form-item label="设置" v-if="type !== '2' && bpmForm.pc.name">
        <el-button v-if="bpmForm.pc.name" size="mini" @click="formAuth()" icon="icon-permission"
          >授权</el-button
        >
        <!--        <el-button-->
        <!--          v-if="type != '2' && bpmForm.pc.name"-->
        <!--          size="mini"-->
        <!--          @click="setFormExtraConf"-->
        <!--          icon="icon-feedback"-->
        <!--          >扩展映射字段</el-button-->
        <!--        >-->
        <!--        <el-upload-->
        <!--          v-if="type != '2'"-->
        <!--          class="upload-demo"-->
        <!--          :action="actionUrl"-->
        <!--          :on-remove="handleRemove"-->
        <!--          :file-list="files"-->
        <!--          with-credentials-->
        <!--          :on-success="success"-->
        <!--          ref="fileUp"-->
        <!--          :limit="1"-->
        <!--        >-->
        <!--          <el-button-->
        <!--            style="margin-top: 8px"-->
        <!--            size="mini"-->
        <!--            v-if="!bpmForm.pc.helpFile"-->
        <!--            icon="icon-query"-->
        <!--            >审批帮助</el-button-->
        <!--          >-->
        <!--        </el-upload>-->
      </el-form-item>
    </el-form>

    <EipFormDialog
      ref="eipFormDialog"
      :single="true"
      @onConfirm="dialogConfirm"
      :formType="curSelectForm.formType"
      appendToBody
    />
    <FlowFormAuth ref="flowFormAuth" @on-form-auth="onFormAuth" />
    <FlowFormExtraPropSet @formPropSetConfirm="formPropSetConfirm" ref="flowFormExtraPropSet" />
  </div>
</template>

<script>
import { EventBus } from '@/helper/eventBus';
import merge from 'lodash/merge';
const FlowFormAuth = () => import('./FlowFormAuth.vue');
const FlowFormExtraPropSet = () => import('./FlowFormExtraPropSet.vue');
const EipFormDialog = () => import('./EipFormDialog.vue');

export default {
  props: {
    labelWidth: {
      type: String,
      default: '100px'
    },
    defId: String,
    bpmnId: String,
    title: String,
    formType: String,
    nodeId: String,
    defkey: String,
    id: String,
    type: String
  },
  components: {
    FlowFormAuth,
    FlowFormExtraPropSet,
    EipFormDialog
  },
  data() {
    return {
      tempSettting: {},
      configData: null,
      bpmForm: {
        pc: {
          type: 'INNER'
        },
        mb: {
          type: 'INNER'
        }
      },
      elementId: '',
      showAuthorizeSubData: false,
      formDialogVisible: false,
      formListData: [],
      tableColumns: [
        { prop: 'formKey', label: '表单key' },
        { prop: 'name', label: '表单名称', width: '300' },
        { prop: 'version', label: '版本号' }
      ],
      pageResult: {
        page: 1,
        pageSize: 50,
        total: 0
      },
      curSelectForm: {},
      files: []
    };
  },
  watch: {
    bpmForm: {
      handler(newValue, oldValue) {
        // this.updateForm();
      },
      deep: true
    },
    id: {
      immediate: true,
      handler(val) {
        if (val && val.length) {
          this.elementId = val;
          this.resetFormList();
        }
      },
      deep: true
    },
    bpmnId: {
      handler(val) {
        val && this.resetFormList();
      },
      deep: true
    }
  },
  methods: {
    resetFormList() {
      const { defConfigData } = window.bpmnInstances.configData;
      this.configData = window.bpmnInstances.configData;
      if (!defConfigData || !defConfigData[this.elementId] || !defConfigData[this.elementId].form) {
        this.bpmForm.pc = { type: 'INNER' };
        this.$forceUpdate();
      } else {
        setTimeout(() => {
          this.bpmForm.pc =
            defConfigData[this.elementId].form && defConfigData[this.elementId].form.pc;
          this.$forceUpdate();
        }, 300);
      }
    },
    updateElementPCFormKey(form, action) {
      const bpmnElement = window.bpmnInstances.bpmnElement;
      window.bpmnInstances.modeling &&
        window.bpmnInstances.modeling.updateProperties(bpmnElement, { formKey: form.formValue });
      this.configData.defConfigData[this.elementId] = { form: { pc: form } };

      EventBus.$emit('on:config-update', this.configData, action);
    },
    dialogCancel() {},
    // 表单权限
    onFormAuth(formAuthData) {
      const configData = this.configData || {};
      configData.defConfigData[this.elementId] = merge(
        configData.defConfigData[this.elementId] || {},
        { permission: formAuthData.permission }
      );
      EventBus.$emit('on:config-update', configData);
    },
    formPropSetConfirm(conf) {
      this.bpmForm.pc.formExtraConf = JSON.stringify(conf);
    },
    setFormExtraConf() {
      let param = {
        formkey: this.bpmForm.pc.formValue,
        propConf: this.bpmForm.pc.formExtraConf
      };
      this.$refs.flowFormExtraPropSet.showDialog(param);
    },
    dialogConfirm(data) {
      if (data && data.length > 0) {
        data = data[0];

        if (this.curSelectForm.formValue && this.curSelectForm.formValue !== data.formKey) {
          let this_ = this;
          this.$confirm('更换表单将会清除之前的表单配置，是否确认更换？', '提示', {
            cancelButtonText: '取消',
            confirmButtonText: '确定',
            type: 'warning',
            closeOnClickModal: false
          }).then(() => {
            this.clearForm(this_.curSelectForm, function() {
              this_.curSelectForm.formValue = data.formKey;
              this_.curSelectForm.name = data.name;
              this_.formDialogVisible = false;
              this_.updateElementPCFormKey(
                this_.curSelectForm,
                'NEW'
              ); /**更新提交数据时：表示全新，还是合并数据*/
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
      this.curSelectForm = form;
      this.$refs.eipFormDialog.showDialog();
    },
    formAuth() {
      let param = {
        // flowKey: this.flowModelId,
        formKey: this.bpmForm.pc.formValue,
        elementId: this.elementId,
        parentflowKey: '',
        type: this.formType
      };
      this.$refs.flowFormAuth.showDialog(param);
    },
    clearForm(form, callBack) {
      // TODO 暂时只考虑PC
      // 删除配置数据
      const configData = this.configData || {};
      if (configData.defConfigData && configData.defConfigData[this.elementId]) {
        const element = configData.defConfigData[this.elementId];
        if (element.form) delete configData.defConfigData[this.elementId].form;
        if (element.permission) delete configData.defConfigData[this.elementId].permission;
        window.bpmnInstances.configData = configData;
        this.configData = configData;
      }
      // 切换
      if (callBack) {
        callBack();
        this.configData.defConfigData[this.elementId]['form'] = { pc: this.curSelectForm };
      } else {
        // 直接清空
        this.bpmForm.pc = { type: 'INNER' };
        form.name = '';
        form.formValue = '';
      }
      EventBus.$emit('on:config-update', configData, '');
    },
    success(response, file, fileList) {
      this.files = [];
      for (let i = 0; i < fileList.length; i++) {
        if (fileList[i].response) {
          let value = JSON.parse(fileList[i].response.value);
          let arrarFile = {};
          arrarFile.id = value.fileId;
          arrarFile.name = value.fileName;
          arrarFile.size = value.size;
          this.files.push(arrarFile);
        }
      }
      this.bpmForm.pc.helpFile = JSON.stringify(this.files);
    },
    handleRemove(file, fileList) {
      this.bpmForm.pc.helpFile = '';
    }
  }
};
</script>

<style scoped>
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
