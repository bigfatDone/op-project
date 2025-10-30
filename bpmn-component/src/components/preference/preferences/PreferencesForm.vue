<template>
  <div>
    <el-form
      :model="controlForm"
      size="small"
      label-width="100px"
      class="control-form"
      @submit.native.prevent
    >
      <el-form-item label="流程ID">
        <el-input v-model="controlForm.processId" @change="reloadProcessDesigner" />
      </el-form-item>
      <el-form-item label="流程名称">
        <el-input v-model="controlForm.processName" @change="reloadProcessDesigner" />
      </el-form-item>
      <el-form-item label="流转模拟">
        <el-switch
          v-model="controlForm.simulation"
          inactive-text="停用"
          active-text="启用"
          @change="reloadProcessDesigner"
        />
      </el-form-item>
      <el-form-item label="禁用双击">
        <el-switch
          v-model="controlForm.labelEditing"
          inactive-text="停用"
          active-text="启用"
          @change="changeLabelEditingStatus"
        />
      </el-form-item>
      <el-form-item label="隐藏label">
        <el-switch
          v-model="controlForm.labelVisible"
          inactive-text="停用"
          active-text="启用"
          @change="changeLabelVisibleStatus"
        />
      </el-form-item>
      <el-form-item label="流程引擎">
        <el-radio-group v-model="controlForm.prefix" @change="reloadProcessDesigner">
          <el-radio label="camunda">camunda</el-radio>
          <el-radio label="flowable">flowable</el-radio>
          <el-radio label="activiti">activiti</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="工具栏">
        <el-radio-group v-model="controlForm.headerButtonSize">
          <el-radio label="mini">mini</el-radio>
          <el-radio label="small">small</el-radio>
          <el-radio label="medium">medium</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <br />
    <p style="color: #999999">注：activiti 好像不支持表单配置，控制台可能会报错</p>
    <p style="color: #999999">
      更多配置请查看源码：<a href="https://github.com/miyuesc/bpmn-process-designer"
        >MiyueSC/bpmn-process-designer</a
      >
    </p>
  </div>
</template>

<script>
import CustomContentPadProvider from '../../process-designer/plugins/content-pad';
import CustomPaletteProvider from '../../process-designer/plugins/palette';

export default {
  name: 'PreferencesForm',
  props: {
    controlForm: {
      type: Object,
      default: () => {
        return {
          processId: '',
          processName: '',
          simulation: true,
          labelEditing: false,
          labelVisible: false,
          prefix: 'camunda',
          headerButtonSize: 'mini',
          additionalModel: [CustomContentPadProvider, CustomPaletteProvider]
        };
      }
    },
    customRenderer: {
      // eslint-disable-next-line vue/require-prop-type-constructor
      type: [Function | Boolean],
      default: false
    }
  },
  data() {
    return {
      addis: {},
      reloadIndex: 0
    };
  },
  methods: {
    reloadProcessDesigner() {
      const controlForm = JSON.parse(JSON.stringify(this.controlForm));
      controlForm.additionalModel = [];
      for (let key in this.addis) {
        if (this.addis[key]) {
          controlForm.additionalModel.push(this.addis[key]);
        }
      }
      this.reloadIndex += 1;
      const modeler = null; // 避免 panel 异常
      this.$emit('on-preferences', modeler, this.reloadIndex, controlForm);
    },
    changeLabelEditingStatus(status) {
      this.addis.labelEditing = status ? { labelEditingProvider: ['value', ''] } : false;
      this.reloadProcessDesigner();
    },
    changeLabelVisibleStatus(status) {
      this.addis.customRenderer = status ? this.customRenderer : false;
      this.reloadProcessDesigner();
    }
  }
};
</script>

<style scoped></style>
