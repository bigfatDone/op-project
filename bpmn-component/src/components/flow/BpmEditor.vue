<template>
  <div class="bpm-editor-container">
    <my-process-designer
      :key="`designer-${reloadIndex}`"
      v-model="xmlString"
      v-bind="controlForm"
      keyboard
      ref="processDesigner"
      @element-click="elementClick"
      @save-process-json="bpmnXml => $emit('save-process-json', bpmnXml)"
      @publish-bpmn-process="modelId => $emit('publish-bpmn-process', modelId)"
      @publish-new-process="bpmnXml => $emit('publish-new-process', bpmnXml)"
      @init-finished="bpmnModeler => $emit('init-finished', bpmnModeler)"
    />
    <my-preference-panel
      v-if="modeler"
      :key="`penal-${reloadIndex}`"
      :bpmn-modeler="modeler"
      :prefix="controlForm.prefix"
      class="process-panel"
      :config-data="flowModelInfo"
    >
    </my-preference-panel>

    <!-- demo config -->
    <div class="demo-control-bar">
      <div class="open-control-dialog" @click="controlDrawerVisible = true">
        <i class="el-icon-setting"></i>
      </div>
    </div>
    <el-drawer
      :visible.sync="controlDrawerVisible"
      size="400px"
      title="偏好设置"
      append-to-body
      destroy-on-close
    >
      <el-form
        :model="controlForm"
        size="small"
        label-width="100px"
        class="control-form"
        @submit.native.prevent
      >
        <!--        <el-form-item label="流程ID">-->
        <!--          <el-input v-model="controlForm.processId" @change="reloadProcessDesigner" />-->
        <!--        </el-form-item>-->
        <!--        <el-form-item label="流程名称">-->
        <!--          <el-input v-model="controlForm.processName" @change="reloadProcessDesigner" />-->
        <!--        </el-form-item>-->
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
          <el-radio-group v-model="controlForm.prefix" @change="reloadProcessDesigner" disabled>
            <el-radio label="flowable">flowable</el-radio>
            <!--            <el-radio label="camunda">camunda</el-radio>-->
            <!--            <el-radio label="activiti">activiti</el-radio>-->
          </el-radio-group>
        </el-form-item>
        <el-form-item label="工具栏">
          <el-radio-group v-model="controlForm.headerButtonSize" disabled>
            <el-radio label="mini">mini</el-radio>
            <!--            <el-radio label="small">small</el-radio>-->
            <!--            <el-radio label="medium">medium</el-radio>-->
          </el-radio-group>
        </el-form-item>
      </el-form>
      <br />
      <p style="color: #999999">注：activiti 不支持表单配置，控制台可能会报错</p>
    </el-drawer>
  </div>
</template>
<script>
import screenfull from 'screenfull';
import translations from '@/translations';
// 自定义渲染（隐藏了 label 标签）
import CustomRenderer from '@/modules/custom-renderer';
// 自定义元素选中时的弹出菜单（修改 默认任务 为 用户任务）
import CustomContentPadProvider from '@/components/process-designer/plugins/content-pad';
// 自定义左侧菜单（修改 默认任务 为 用户任务）
import CustomPaletteProvider from '@/components/process-designer/plugins/palette';

export default {
  name: 'bpm-editor',
  props: {
    modelInfo: Object
  },
  data() {
    return {
      fullscreen: false,
      isLoading: false,
      loading: null,
      xmlString: '',
      modeler: null,
      reloadIndex: 0,
      controlDrawerVisible: false,
      translationsSelf: translations,
      controlForm: {
        processId: '',
        processName: '',
        simulation: true,
        labelEditing: false,
        labelVisible: false,
        prefix: 'flowable',
        headerButtonSize: 'mini',
        additionalModel: [CustomContentPadProvider, CustomPaletteProvider]
      },
      addis: {},
      CustomRenderer,
      query: null,
      flowModelInfo: { id: null }
    };
  },
  watch: {
    modelInfo: {
      handler(val) {
        if (val) {
          this.flowModelInfo = val;
        }
      },
      deep: true
    }
  },
  methods: {
    // 初始化完BPMN实例
    initFinished(bpmnModeler, modelInfo) {
      this.modeler = bpmnModeler;
      this.$refs.processDesigner && this.$refs.processDesigner.createNewDiagram(modelInfo.bpmnXml);
    },
    initBpmnModeler() {
      this.$refs.processDesigner && this.$refs.processDesigner.initBpmnModeler();
    },
    reloadProcessDesigner() {
      this.controlForm.additionalModel = [];
      for (let key in this.addis) {
        if (this.addis[key]) {
          this.controlForm.additionalModel.push(this.addis[key]);
        }
      }
      this.reloadIndex += 1;
      this.modeler = null; // 避免 panel 异常
    },
    changeLabelEditingStatus(status) {
      this.addis.labelEditing = status ? { labelEditingProvider: ['value', ''] } : false;
      this.reloadProcessDesigner();
    },
    changeLabelVisibleStatus(status) {
      this.addis.customRenderer = status ? CustomRenderer : false;
      this.reloadProcessDesigner();
    },
    elementClick(element) {
      this.element = element;
    },
    toggle() {
      if (!screenfull.isEnabled) {
        this.$message({
          message: '不支持全屏',
          type: 'warning'
        });
        return false;
      }
      screenfull.toggle(this.$el);
      this.fullscreen = !this.fullscreen;
    },
    // 配置信息毁掉
    // form update event
    onUpdateConfigData(item) {
      console.log('onUpdateConfigData', item);
      this.$emit('on-update-config-data', item);
    }
  }
};
</script>
<style lang="scss" scoped>
.bpm-editor-container {
  width: 100%;
  height: calc(100vh - 40px) !important;
  box-sizing: border-box;
  display: inline-grid;
  grid-template-columns: auto max-content;
  overflow: hidden;
  margin: 0;

  /* 滚动条 */
  &::-webkit-scrollbar-track-piece {
    background-color: #fff; /*滚动条的背景颜色*/
    -webkit-border-radius: 0; /*滚动条的圆角宽度*/
  }
  &::-webkit-scrollbar {
    width: 10px; /*滚动条的宽度*/
    height: 8px; /*滚动条的高度*/
  }
  &::-webkit-scrollbar-thumb:vertical {
    /*垂直滚动条的样式*/
    height: 50px;
    background-color: rgba(153, 153, 153, 0.5);
    -webkit-border-radius: 4px;
    outline: 2px solid #fff;
    outline-offset: -2px;
    border: 2px solid #fff;
  }
  &::-webkit-scrollbar-thumb {
    /*滚动条的hover样式*/
    background-color: rgba(159, 159, 159, 0.3);
    -webkit-border-radius: 4px;
  }
  &::-webkit-scrollbar-thumb:hover {
    /*滚动条的hover样式*/
    background-color: rgba(159, 159, 159, 0.5);
    -webkit-border-radius: 4px;
  }
  .demo-control-bar {
    position: fixed;
    right: 3px;
    bottom: 15px;
    z-index: 1;
    .open-control-dialog {
      width: 25px;
      height: 25px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
      font-size: 20px;
      background: rgba(64, 158, 255, 1);
      color: #ffffff;
      cursor: pointer;
    }
  }
  .control-form {
    .el-radio {
      width: 100%;
      line-height: 32px;
    }
  }
}
</style>
