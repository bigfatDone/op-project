<template>
  <div class="bpm-editor-container">
    <process-designer
      :key="`designer-${reloadIndex}`"
      v-model="xmlString"
      v-bind="controlForm"
      keyboard
      :process-id="controlForm.processId"
      :process-name="controlForm.processName"
      ref="processDesigner"
      @element-click="elementClick"
      @save-process-json="bpmnXml => $emit('save-process-json', bpmnXml, modeler)"
      @publish-bpmn-process="modelId => $emit('publish-bpmn-process', modelId)"
      @publish-new-process="bpmnXml => $emit('publish-new-process', bpmnXml)"
      @init-finished="bpmnModeler => $emit('init-finished', bpmnModeler)"
      @preview-config-data="() => $refs.myPreferencePanel.showConfig()"
      @isPreferencePanel="onFoldPanel"
      :is-preference-panel="isPreferencePanel"
      :events="events"
      @commandStack-shape-delete-postExecuted="deletePostExecuted"
      @commandStack-shape-create-postExecuted="createPostExecuted"
    />
    <preference-panel
      ref="myPreferencePanel"
      v-if="modeler"
      :key="`penal-${reloadIndex}`"
      :bpmn-modeler="modeler"
      :prefix="controlForm.prefix"
      class="process-panel"
      :config-data="flowConfigData"
      is-preview-config
      is-form-auth-config
      is-all-form-config-switch
      is-root-node-form-config
      is-can-script
      is-node-button-config
      is-other-config
      @update-bpmn-xml="() => $emit('update-bpmn-xml')"
    >
    </preference-panel>
  </div>
</template>
<script>
import bpmnProvider from '@/components/mixins/bpmnProvider';
import initData from '@/components/mixins/initData';
import translations from './translations';
// 自定义渲染（隐藏了 label 标签）
import CustomRenderer from '../../modules/custom-renderer';
// 自定义元素选中时的弹出菜单（修改 默认任务 为 用户任务）
import CustomContentPadProvider from '../process-designer/plugins/content-pad';
// 自定义左侧菜单（修改 默认任务 为 用户任务）
import CustomPaletteProvider from '../process-designer/plugins/palette';
import PreferencePanel from '../preference/PreferencePanel';
import ProcessDesigner from '../process-designer/ProcessDesigner';

export default {
  name: 'bpmEditor',
  components: { PreferencePanel, ProcessDesigner },
  mixins: [bpmnProvider, initData],
  props: {
    modelInfo: Object,
  },
  data() {
    return {
      events: [
        'element.click',
        'commandStack.shape.delete.postExecuted',
        'commandStack.shape.move.postExecuted',
        'commandStack.shape.create.postExecuted',
      ],
      loading: null,
      xmlString: '',
      modeler: null,
      reloadIndex: 0,
      controlDrawerVisible: false,
      isPreferencePanel: true,
      translationsSelf: translations,
      controlForm: {
        processId: '',
        processName: '',
        simulation: true,
        labelEditing: false,
        labelVisible: false,
        prefix: 'flowable',
        headerButtonSize: 'mini',
        additionalModel: [CustomContentPadProvider, CustomPaletteProvider],
      },
      addis: {},
      CustomRenderer,
      query: null,
      flowModelInfo: { id: null },
      mode: 'model'
    };
  },
  watch: {
    modelInfo: {
      handler(val) {
        if (val) {
          // console.log(val)
          this.flowModelInfo = val;
        }
      },
      deep: true,
    },
    flowConfigData: {
      handler(val, oVal) {
        if (val) {
          this.flowModelInfo = val;
          // console.log(JSON.stringify(val))
        }
      },
      deep: true,
    },
  },
  methods: {
    // 初始化完BPMN实例
    async initFinished(bpmnModeler, modelInfo, callback) {
      this.modeler = bpmnModeler;
      this.$refs.processDesigner && await this.$refs.processDesigner.createNewDiagram(modelInfo.bpmnXml);
      this.flowConfigData = this.initConfigData(bpmnModeler, modelInfo);
      if (callback && typeof callback === 'function') {
        callback(this.flowConfigData);
      }
      this.$forceUpdate();
      this.controlForm.processId = modelInfo.configDataRootKey;
      this.controlForm.processName = modelInfo.name;
    },
    initConfigData(bpmnModeler, modelInfo) {
      const { _elements } = bpmnModeler.get('elementRegistry');
      // 忽略非用户任务节点
      const nodes = Object.keys(_elements).filter((key) => (key.indexOf('Activity') !== -1));
      if (!nodes || !Array.isArray(nodes) || !nodes.length) return modelInfo;
      if (!modelInfo.defConfigData) return modelInfo;
      const { defConfigData } = modelInfo;
      // 修复旧数据，相关节点配置，但需要主动点击保存按钮才生效
      nodes.map(async (node) => {
        // 弥补就节点未初始化节点配置
        if (!defConfigData[node] || !Object.keys(defConfigData[node]).length) defConfigData[node] = await this.getConfigInitData();
        // 弥补旧数据初始化未添加表单权限逻辑
        if (defConfigData[node]
            && !defConfigData[node].permission
            || !Array.isArray(defConfigData[node].permission)
            || !defConfigData[node].permission.length) {
          defConfigData[node].permission = await this.getPermissionStructureByFormKey();
        }
      });
      modelInfo.defConfigData = defConfigData;
      return modelInfo;
    },
    initBpmnModeler() {
      this.$refs.processDesigner && this.$refs.processDesigner.initBpmnModeler();
    },
    reloadProcessDesigner() {
      this.controlForm.additionalModel = [];
      for (const key in this.addis) {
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
    // 收起/关闭右侧配置面板
    onFoldPanel() {
      this.$refs.myPreferencePanel.showCollapse = !this.$refs.myPreferencePanel.showCollapse;
      this.isPreferencePanel = this.$refs.myPreferencePanel.showCollapse;
    },
    // 监听添加节点
    async createPostExecuted(el) {
      if (!el?.context?.shape) return;
      const { id, type } = el.context.shape;
      // 创建任务节点
      if (type === 'bpmn:UserTask') {
        const currentNodeConfig = this.flowConfigData?.defConfigData?.[id];
        if (!currentNodeConfig) {
          this.flowConfigData.defConfigData[id] = await this.getConfigInitData();
        }
      }
      // 创建结束节点，追加名称成为：结束
      if (type === 'bpmn:EndEvent') {
        window.bpmnInstances.modeling.updateProperties(el.context.shape, { name: '结束' })
      }
      // 创建开始节点，追加名称成为：开始
      if (type === 'bpmn:StartEvent') {
        window.bpmnInstances.modeling.updateProperties(el.context.shape, { name: '开始' })
      }
    },
    // 监听删除节点
    deletePostExecuted(el) {
      if (!el?.context?.shape) return;
      const { id, type } = el.context.shape;
      // 删除用户任务节点
      if (type === 'bpmn:UserTask') {
        // let currentNodeConfig = this.flowConfigData?.defConfigData[id]
        if (this.flowConfigData?.defConfigData?.[id]) {
          delete this.flowConfigData?.defConfigData[id];
          console.log('节点id：', id, `节点类型：${type}`, '，节点配置均删除成功');
        }
      }
    },
  },
};
</script>
<style lang="scss" scoped>
.bpm-editor-container {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  display: inline-grid;
  grid-template-columns: auto max-content;
  overflow: hidden;
  margin: 0;

  .process-panel {
    position: fixed;
    right: 0;
    bottom: 0;
    top:40px;
    &::-webkit-scrollbar {
      width: 5px;
    }
    &::-webkit-scrollbar-track {
      box-shadow: inset 0 0 5px rgba(13, 88, 171, 0.3);
    }
    &::-webkit-scrollbar-thumb {
      background-color: #0d58ab;
      outline: 1px solid slategrey;
    }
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
