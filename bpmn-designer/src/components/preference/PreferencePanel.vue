<template>
  <div class="process-panel__container" :style="{backgroundColor: showCollapse? '#fff':'rgba(0,0,0,0)'}">
    <el-tabs v-show="showCollapse" v-model="activeName" type="card" @tab-click="tabClick" >
        <el-tab-pane label="节点配置" name="bpmn:Node" v-show="activeName === 'bpmn:Node'" style="height: 100%;">
          <el-scrollbar :style="{height: clientHeight}">
            <el-collapse
              v-model="activeTab"
              :style="{ width: `${this.width}px`, overflow: 'auto', paddingBottom: '200px', borderBottom: 'none' }"
            >
              <el-collapse-item name="base" v-if="activeName === 'bpmn:Node'">
                <div slot="title" class="panel-tab__title"><i class="el-icon-info"></i>常规</div>
                <element-base-info
                  :id="elementId+`|${Math.random()}`"
                  :id-edit-disabled="idEditDisabled"
                  :business-object="elementBusinessObject"
                  :type="elementType"
                />
              </el-collapse-item>
              <el-collapse-item name="form" v-if="formVisible && isNodeFormConfigShow" key="form">
                <div slot="title" class="panel-tab__title">
                  <i class="el-icon-s-order"></i>节点表单
                </div>
                <flow-form-config
                  title="表单类型"
                  :bpmn-id="currentBpmnId"
                  :id="elementId"
                  :type="elementType"
                  form-type="1"
                  label-width="90px"
                  :showConfig="{formPermission: true}"
                  :is-editor="isEditor"
                  :is-form-auth-config="isFormAuthConfig"
                  :is-node-form-config-switch="isNodeFormConfigSwitch"
                  :formPermissionUrl="formPermissionUrl"
                  :onSetSwitchTab="resetTabClickToRoot"
                />
              </el-collapse-item>
              <el-collapse-item name="user" v-if="elementType.indexOf('Task') !== -1" key="user">
                <div slot="title" class="panel-tab__title">
                  <i class="el-icon-s-check"></i>节点审核人
                </div>
                <flow-node-user-config
                  title="节点审核人"
                  :id="elementId"
                  :type="elementType"
                  :bpmn-id="currentBpmnId"
                  :is-can-script="isCanScript"
                />
              </el-collapse-item>
              <el-collapse-item name="toReade" v-if="elementType.indexOf('Task') !== -1 && isReadUserConfigShow" key="toReade">
                <div slot="title" class="panel-tab__title">
                  <i class="el-icon-s-comment"></i>节点传阅人员
                </div>
                <flow-node-to-read-user-config
                  title="节点传阅人员"
                  :id="elementId"
                  :type="elementType"
                  :bpmn-id="currentBpmnId"
                  :is-can-script="isCanScript"
                />
              </el-collapse-item>
              <el-collapse-item name="attribute" key="attribute" v-if="elementType.indexOf('Task') !== -1 && isNodeAttributesConfigShow">
                <div slot="title" class="panel-tab__title"><i class="el-icon-share"></i>节点属性</div>
                <flow-node-attributes
                  :id="elementId"
                  :type="elementType"
                  :bpmn-id="currentBpmnId"
                  title="节点属性"
                />
              </el-collapse-item>
              <el-collapse-item name="btn" key="btn" v-if="elementType.indexOf('Task') !== -1 && isNodeButtonConfig">
                <div slot="title" class="panel-tab__title">
                  <i class="el-icon-s-operation"></i>节点按钮
                </div>
                <flow-node-button-list
                  :id="elementId"
                  :type="elementType"
                  :bpmn-id="currentBpmnId"
                  title="节点按钮设置"
                />
              </el-collapse-item>
              <el-collapse-item name="condition" key="condition" v-if="conditionVisible">
                <div slot="title" class="panel-tab__title">
                  <i class="el-icon-s-cooperation"></i>网关条件
                </div>
                <flow-branch-condition-list
                  :id="elementId"
                  :type="elementType"
                  :bpmn-id="currentBpmnId"
                  v-on="$listeners"
                  @open-collapse="openCollapseCondition"
                />
              </el-collapse-item>
            </el-collapse>
          </el-scrollbar>
        </el-tab-pane>
        <el-tab-pane
          label="全局配置"
          name="bpmn:Process"
          v-show="activeName === 'bpmn:Process'">
          <el-collapse v-model="activeRightTab" :style="{ width: `${this.width}px` }">
            <el-collapse-item name="base" v-if="activeName === 'bpmn:Process'">
              <div slot="title" class="panel-tab__title"><i class="el-icon-info"></i>常规</div>
              <element-base-info
                :id="elementId+`|${Math.random()}`"
                :id-edit-disabled="idEditDisabled"
                :business-object="elementBusinessObject"
                :type="elementType"
              />
            </el-collapse-item>
            <el-collapse-item name="form" key="form" v-if="isRootNodeFormConfig">
              <div slot="title" class="panel-tab__title">
                <i class="el-icon-s-order"></i>全局表单
              </div>
              <flow-form-config
                :is-editor="isEditor"
                :id="elementId"
                :type="elementType"
                :bpmn-id="currentBpmnId"
                title="全局表单"
                form-type="1"
                :showConfig="{
                  batchPermission: true
                }"
                label-width="90px"
                :formPermissionUrl="formPermissionUrl"
                :is-form-auth-config="isRootNodeFormAuthConfig"
                :is-node-form-config-switch="isRootNodeFormConfigSwitch"
              />
            </el-collapse-item>
            <el-collapse-item name="other" key="other" v-if="isOtherConfig">
              <div slot="title" class="panel-tab__title">
                <i class="el-icon-s-tools"></i>其他设置
              </div>
              <other-setting
                  :id="elementId+`|${Math.random()}`"
                  :type="elementType"
                  :bpmn-id="currentBpmnId"
                  @open-collapse="openCollapseCondition"
              />
            </el-collapse-item>
          </el-collapse>
        </el-tab-pane>
    </el-tabs>
    <op-highlightjs-dialog ref="opHighlightjsDialog" :previewResult="previewResult" :visible.sync="previewConfigVisible"  />
  </div>
</template>
<script>
import bpmnInject from '@/components/mixins/bpmnInject';
import ElementBaseInfo from './base/ElementBaseInfo';
import FlowFormConfig from '../form/FlowFormConfig';
import FlowNodeUserConfig from '../staff/FlowNodeUserConfig';
import FlowNodeToReadUserConfig from '../staff/FlowNodeToReadUserConfig';
import FlowNodeAttributes from './node-attributes/FlowNodeAttributes';
import FlowNodeButtonList from './node-button-list/FlowNodeButtonList';
import FlowBranchConditionList from './condition/FlowBranchConditionList';
import OpHighlightjsDialog from '../dialog/highlight/OpHighlightjsDialog';
import OtherSetting from './other/OtherSetting';
import { isConditionVisiable, canConfigNode } from './helper/constract'

export default {
  name: 'preference-panel',
  components: {
    FlowFormConfig,
    FlowNodeUserConfig,
    FlowNodeToReadUserConfig,
    ElementBaseInfo,
    FlowNodeAttributes,
    FlowNodeButtonList,
    FlowBranchConditionList,
    OpHighlightjsDialog,
    OtherSetting,
  },
  props: {
    bpmnModeler: Object,
    configData: Object,
    formPermissionUrl: String,
    prefix: {
      type: String,
      default: 'flowable',
    },
    width: {
      type: Number,
      default: 420,
    },
    idEditDisabled: {
      type: Boolean,
      default: false,
    },
    isCanScript: {
      type: Boolean,
      default: false,
    },
    isOnlyRead: {
      type: Boolean,
      default: false,
    },
    isEditor: {
      type: Boolean,
      default: true,
    },
    isPreviewConfig: {
      type: Boolean,
      default: false,
    },
    isFormAuthConfig: {
      type: Boolean,
      default: true,
    },
    isNodeFormConfigSwitch: {
      type: Boolean,
      default: false,
    },
    isNodeFormConfigShow: {
      type: Boolean,
      default: true,
    },
    isReadUserConfigShow: {
      type: Boolean,
      default: true,
    },
    isNodeAttributesConfigShow: {
      type: Boolean,
      default: true,
    },
    isRootNodeFormConfigSwitch: {
      type: Boolean,
      default: true,
    },
    isRootNodeFormAuthConfig: {
      type: Boolean,
      default: false,
    },
    isRootNodeFormConfig: {
      type: Boolean,
      default: false,
    },
    isNodeButtonConfig: { // 是否隐藏节点按钮操作
      type: Boolean,
      default: false,
    },
    isOtherConfig: { // 是否隐藏其他设置
      type: Boolean,
      default: false,
    },
  },
  mixins: [bpmnInject],
  provide() {
    return {
      prefix: this.prefix,
      width: this.width,
    };
  },
  data() {
    return {
      previewConfigVisible: false,
      previewResult: '',
      previewType: 'json',
      activeName: 'bpmn:Process',
      activeTab: ['base', 'form', 'user','toReade'],
      activeRightTab: ['base', 'form', 'other'],
      elementId: '',
      elementType: '',
      currentBpmnId: '',
      elementBusinessObject: {}, // 元素 businessObject 镜像，提供给需要做判断的组件使用
      conditionFormVisible: false, // 流转条件设置
      formVisible: false, // 表单配置
      conditionVisible: false, // 网关条件配置
      showCollapse: true,
      oldSelectionElement: null, // 上一次选中的task节点
    };
  },
  computed: {
    clientHeight() {
      let  clientHeight = this.$parent?.$el?.clientHeight;
      return clientHeight > 600 ? clientHeight + 'px' : `calc(100vh - 40px)`;
    }
  },
  watch: {
    elementId: {
      immediate: true,
      handler() {
        this.activeTab = ['base', 'form', 'user', 'attribute', 'btn','toReade']; //  'btn', 'attribute'
      },
      deep: true,
    },
    configData: {
      immediate: true,
      handler(val) {
        if (val && val.id) {
          this.currentBpmnId = val.modelKey;
        }
        val && this.initModels(val);
      },
      deep: true,
    },
  },
  methods: {
    initModels(configData = null) {
      // 初始化 modeler 以及其他 moddle
      if (!this.bpmnModeler) {
        // 避免加载时 流程图 并未加载完成
        this.timer = setTimeout(() => this.initModels(configData), 10);
        return;
      }
      if (this.timer) clearTimeout(this.timer);
      // 初始化bpmn操作对象
      window.bpmnInstances = {};
      window.bpmnInstances.modeler = this.bpmnModeler;
      window.bpmnInstances.moddle = this.bpmnModeler.get('moddle');
      window.bpmnInstances.eventBus = this.bpmnModeler.get('eventBus');
      window.bpmnInstances.elementRegistry = this.bpmnModeler.get('elementRegistry');
      window.bpmnInstances.selection = this.bpmnModeler.get('selection');
      window.bpmnInstances.isEditor = this.isEditor;
      window.bpmnInstances.currentElement = null;
      // 可设计状态下的操作对象
      if (!this.isOnlyRead) {
        window.bpmnInstances.modeling = this.bpmnModeler.get('modeling');
        window.bpmnInstances.bpmnFactory = this.bpmnModeler.get('bpmnFactory');
        window.bpmnInstances.replace = this.bpmnModeler.get('replace');
      }

      this.getActiveElement();
    },
    getActiveElement() {
      // 初始第一个选中元素 bpmn:Process
      // this.initFormOnChanged(null);
      this.bpmnModeler.on('import.done', (e) => {
        this.initFormOnChanged(null);
      });
      // 当删除用户任务节点时候，对应清空节点相关配置 TODO 改造中
      // if (!this.isOnlyRead) {
      //   this.bpmnModeler.on('commandStack.shape.delete.postExecuted', ({ context }) => {
      //     // 删除user task
      //     const elementId = context.shape.id;
      //     const shapeType = context.shape.type;
      //     if (shapeType.indexOf('UserTask') !== -1 && this.defConfigData && this.getNodeConfigByElementId(elementId)) {
      //       delete this.defConfigData[elementId];
      //       const defConfigData = this.defConfigData
      //       for (let id in defConfigData) {
      //         if (defConfigData[id] && defConfigData[id].properties && defConfigData[id].properties.backNode) {
      //           defConfigData[id].properties.backNode = defConfigData[id].properties.backNode.filter(item => item !== elementId);
      //           this.defConfigData = defConfigData;
      //           this.initFormOnChanged(null);
      //         }
      //       }
      //     }
      //     // 删除网关
      //     if (context.shape.type.indexOf('Gateway') !==-1) {
      //       console.log('删除网关')
      //     }
      //   })
      // }
      // 监听选择事件，修改当前激活的元素以及表单
      this.bpmnModeler.on('selection.changed', ({ newSelection }) => {
        // 当下最新选中的user task节点
        if (newSelection && newSelection.length && newSelection[0].type.indexOf('UserTask') !== -1) {
          this.oldSelectionElement = newSelection[0];
          this.initFormOnChanged(newSelection[0] || null);
          this.showCollapse = true;

          // 首次初始化 & 点击空白区域默认选中根节点
        } else if (newSelection && newSelection.length && isConditionVisiable(newSelection[0].type)) {
          this.bpmnElement = newSelection[0];
          this.initFormOnChanged(newSelection[0] || null);
        } else if (!this.bpmnElement || (this.elementId === this.bpmnElement.id && this.bpmnElement.id.indexOf(this.currentBpmnId) !== -1)) {
          this.initFormOnChanged(null);
        }
      });

      this.bpmnModeler.on('element.changed', ({ element }) => {
        // 保证 修改 "默认流转路径" 类似需要修改多个元素的事件发生的时候，更新表单的元素与原选中元素不一致。
        if (element && element.id === this.elementId) {
          this.initFormOnChanged(element);
        }
      });
    },
    resetTabClickToRoot() {
      this.activeName = 'bpmn:Process';
      this.tabClick({ name: 'bpmn:Process' });
      this.$forceUpdate();
    },
    // tab 切换
    tabClick({ name }) {
      let activatedElement;
      const modelKey = this.flowConfigData?.modelKey;
      const elementActivity = window.bpmnInstances.elementRegistry.filter((item) => (item.id.indexOf('Activity') !== -1));
      if (name === 'bpmn:Process') {
        activatedElement = window.bpmnInstances.elementRegistry.find((item) => (item.id.indexOf(modelKey) !== -1));
      } else {
        const noActivedSomeoneNode = name === 'bpmn:Node' && this.elementId.indexOf(modelKey) !== -1;
        activatedElement = noActivedSomeoneNode ? (this.oldSelectionElement || elementActivity[0]) : elementActivity.find((item) => item.id === this.elementId);
      }
      this.initFormOnChanged(activatedElement);
      this.activeName = name;
    },
    // 初始化数据
    initFormOnChanged(element) {
      let activatedElement = element;
      if (!activatedElement) {
        activatedElement = window.bpmnInstances.elementRegistry.find((el) => el.type === 'bpmn:Process')
          ?? window.bpmnInstances.elementRegistry.find((el) => el.type === 'bpmn:Collaboration');
      }
      if (!activatedElement) return;

      if (activatedElement.businessObject.$type) {
        this.$nextTick(() => {
          // TODO: 这里目前只有用户任务和网关支持配置
          this.activeName = canConfigNode(activatedElement.businessObject.$type)
            ? 'bpmn:Node'
            : 'bpmn:Process';
        });
      }

      // console.log(`
      //         ----------
      // select element changed:
      //           id:  ${activatedElement.id}
      //         type:  ${activatedElement.businessObject.$type}
      //         ----------
      //         `);
      window.bpmnInstances.bpmnElement = activatedElement;
      this.bpmnElement = activatedElement;
      this.elementId = activatedElement.id;
      this.elementType = activatedElement.type.split(':')[1];
      this.elementBusinessObject = JSON.parse(JSON.stringify(activatedElement.businessObject));
      // console.log(this.elementBusinessObject.name)
      this.conditionFormVisible = !!(
        this.elementType === 'SequenceFlow'
        && activatedElement.source
        && activatedElement.source.type.indexOf('StartEvent') === -1
      );
      // 用户任务和开始事件【全局】情况下支持表单配置
      this.formVisible = this.elementType === 'UserTask' || this.elementType === 'StartEvent';
      // 互斥网关和流程设计状态下显示网关条件配置
      this.conditionVisible = !!isConditionVisiable(this.elementType);
    },
    // 展开网关条件
    openCollapseCondition() {
      this.activeTab.push('condition');
    },
    showConfig() {
      this.previewResult = JSON.stringify(this.defConfigData, null, 10); // this.defConfigData
      this.previewConfigVisible = true;
    },
    handleClipboard() {
      const text = Clipboard.copy(JSON.stringify(JSON.parse(this.previewResult || '{}')));
      if (text) this.__Success( '已经复制到剪切板了！');
    },
  },
  destroyed() {
    console.log('destroyed');
  },
  beforeDestroy() {
    console.log('beforeDestroy');
    // window.bpmnInstances = null;
  },
};
</script>

<style>
.bjs-powered-by{
  display: none !important;
  /*opacity: 0 !important;*/
}
</style>
<style lang="scss" scoped>
::v-deep {
  // tab选择底部边距
  .el-tabs__header {
    margin: 0;
  }
  // 折叠板内边距
  .el-collapse-item__content {
    padding-bottom: 0;
  }
  .el-scrollbar {
    height: 100%;
    display: flex;
    flex: 1;
    overflow-y: auto;
    &::-webkit-scrollbar {
      display: none; /* Chrome Safari */
    }
    margin-bottom: 60px;
  }
  .el-collapse-item__header{
    background-color: #f5f5f5;
    height: 35px;
    line-height: 35px;
  }
}
.process-panel__container{
  box-sizing: border-box;
  box-shadow:  10px 80px 60px #999999, 20px 0 0 #999999;
  border-left: 1px solid #eeeeee;
  max-height: 100%;
  position: relative;
  overflow-y: hidden;;
  ::v-deep .el-tab-pane{
     overflow-y: scroll;
     scrollbar-width: none; /* firefox */
     -ms-overflow-style: none; /* IE 10+ */
   }
  ::v-deep .el-tab-pane::-webkit-scrollbar {
    display: none; /* Chrome Safari */
  }

  .hidden-collapse{
    width: 80px;
    background-color: rgba(0,0,0,0);
  }
  &__tools {
    box-shadow: 0 0 20px #ededed;
    text-align: left;
    border-bottom: dashed 1px #ededed;
    position: absolute;
    display: flex;
    top: 0;
    right: 0;
    z-index: 999;
    //width: 420px;
    box-sizing: border-box;
    padding: 10px 15px 10px;
    border-top: dashed 1px #ededed;
    align-content: center;
    background-color: #fff;
  }

  ::v-deep .el-tabs__item.is-disabled {
    color: #333333;
  }
  ::v-deep .el-tabs__item.is-active {
    color: #4b63c1 !important;
  }
  ::v-deep .el-tabs__content {
    height: calc(100vh - 85px);
    overflow-y: auto;
  }
  ::v-deep .el-dialog__close {
    color: #ffffff !important;
    font-size: 18px !important;
    font-weight: 600 !important;
  }
  .fade-enter-active,
  .fade-leave-active {
    transition: opacity 0.5s;
  }
  .fade-enter, .fade-leave-to /* .fade-leave-active below version 2.1.8 */ {
    opacity: 0;
  }

  .show {
    display: block;
  }
  .hide {
    display: none;
  }
  .panel-tab__title {
    font-weight: 600;
    padding: 0 8px;
    font-size: 1.1em;
    line-height: 1.2em;
    i {
      margin-right: 8px;
      font-size: 1.2em;
    }
  }
  .panel-tab__content {
    width: 100%;
    box-sizing: border-box;
    border-top: 1px solid #eeeeee;
    padding: 8px 16px 0;
    .panel-tab__content--title {
      display: flex;
      justify-content: space-between;
      padding-bottom: 8px;
      span {
        flex: 1;
        text-align: left;
      }
    }
  }
  .element-property {
    width: 100%;
    display: flex;
    align-items: flex-start;
    margin: 8px 0;
    .element-property__label {
      display: block;
      width: 90px;
      text-align: right;
      overflow: hidden;
      padding-right: 12px;
      line-height: 32px;
      font-size: 14px;
      box-sizing: border-box;
    }
    .element-property__value {
      flex: 1;
      line-height: 32px;
    }
    .el-form-item {
      width: 100%;
      margin-bottom: 0;
      padding-bottom: 18px;
    }
  }
  .list-property {
    flex-direction: column;
    .element-listener-item {
      width: 100%;
      display: inline-grid;
      grid-template-columns: 16px auto 32px 32px;
      grid-column-gap: 8px;
    }
    .element-listener-item + .element-listener-item {
      margin-top: 8px;
    }
  }
}
</style>
