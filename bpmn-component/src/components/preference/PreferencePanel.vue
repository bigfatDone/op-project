<template>
  <div class="process-panel__container">
    <template v-if="showCollapse">
      <slot name="controlTop"></slot>
    </template>
    <div class="process-panel__bar" @click="showCollapse = !showCollapse">
      <i :class="['el-icon-caret-' + (showCollapse ? 'right' : 'left')]"></i>
    </div>
    <transition name="fade">
      <el-tabs v-show="showCollapse" v-model="activeName" type="card" @tab-click="tabClick">
        <el-tab-pane label="节点配置" name="bpmn:Node" v-show="activeName === 'bpmn:Node'" disabled>
          <el-collapse v-model="activeTab" :style="{ width: `${this.width}px`, overflow: 'auto', paddingBottom: '200px' }">
            <el-collapse-item name="base">
              <div slot="title" class="panel-tab__title"><i class="el-icon-info"></i>常规</div>
              <element-base-info
                :id-edit-disabled="idEditDisabled"
                :business-object="elementBusinessObject"
                :type="elementType"
              />
            </el-collapse-item>
            <el-collapse-item name="form" v-if="formVisible" key="form">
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
              />
            </el-collapse-item>
            <el-collapse-item name="task" v-if="elementType.indexOf('Task') !== -1" key="task">
              <div slot="title" class="panel-tab__title">
                <i class="el-icon-s-claim"></i>节点审核人
              </div>
              <flow-node-user-config
                title="节点审核人"
                :id="elementId"
                :type="elementType"
                :bpmn-id="currentBpmnId"
              />
            </el-collapse-item>
            <el-collapse-item name="attribute" key="attribute">
              <div slot="title" class="panel-tab__title"><i class="el-icon-share"></i>节点属性</div>
              <flow-node-attributes
                :id="elementId"
                :type="elementType"
                :bpmn-id="currentBpmnId"
                title="节点属性"
              />
            </el-collapse-item>
            <el-collapse-item name="btn" key="btn">
              <div slot="title" class="panel-tab__title">
                <i class="el-icon-s-tools"></i>节点按钮
              </div>
              <flow-node-button-list
                :id="elementId"
                :type="elementType"
                :bpmn-id="currentBpmnId"
                title="节点按钮设置"
              />
            </el-collapse-item>
          </el-collapse>
        </el-tab-pane>
        <el-tab-pane
          label="全局配置"
          name="bpmn:Process"
          v-show="activeName === 'bpmn:Process'"
          disabled
        >
          <el-collapse v-model="activeRightTab" :style="{ width: `${this.width}px` }">
            <el-collapse-item name="base">
              <div slot="title" class="panel-tab__title"><i class="el-icon-info"></i>常规</div>
              <element-base-info
                :id-edit-disabled="idEditDisabled"
                :business-object="elementBusinessObject"
                :type="elementType"
              />
            </el-collapse-item>
            <el-collapse-item name="condition" key="form">
              <div slot="title" class="panel-tab__title">
                <i class="el-icon-s-order"></i>全局表单
              </div>
              <flow-form-config
                :id="elementId"
                :type="elementType"
                :bpmn-id="currentBpmnId"
                title="全局表单"
                form-type="1"
                label-width="90px"
              />
            </el-collapse-item>
          </el-collapse>
        </el-tab-pane>
      </el-tabs>
    </transition>
  </div>
</template>
<script>
const ElementBaseInfo = () => import('./base/ElementBaseInfo.vue');
const FlowFormConfig = () => import('../form/FlowFormConfig.vue');
const FlowNodeUserConfig = () => import('../staff/FlowNodeUserConfig.vue');
const FlowNodeAttributes = () => import('./node-attributes/FlowNodeAttributes.vue');
const FlowNodeButtonList = () => import('./node-button-list/FlowNodeButtonList.vue');

export default {
  name: 'MyPreferencePanel',
  components: {
    FlowFormConfig,
    FlowNodeUserConfig,
    ElementBaseInfo,
    FlowNodeAttributes,
    FlowNodeButtonList
  },
  componentName: 'MyPreferencePanel',
  props: {
    bpmnModeler: Object,
    configData: Object,
    prefix: {
      type: String,
      default: 'camunda'
    },
    width: {
      type: Number,
      default: 420
    },
    idEditDisabled: {
      type: Boolean,
      default: false
    },
    isOnlyRead: {
      type: Boolean,
      default: false
    }
  },
  provide() {
    return {
      prefix: this.prefix,
      width: this.width
    };
  },
  data() {
    return {
      activeName: 'bpmn:Process',
      activeTab: ['base', 'form', 'task'],
      activeRightTab: 'base',
      elementId: '',
      elementType: '',
      currentBpmnId: '',
      elementBusinessObject: {}, // 元素 businessObject 镜像，提供给需要做判断的组件使用
      conditionFormVisible: false, // 流转条件设置
      formVisible: false, // 表单配置
      showCollapse: true
    };
  },
  watch: {
    elementId: {
      immediate: true,
      handler() {
        this.activeTab = 'base';
      },
      deep: true
    },
    configData: {
      immediate: true,
      handler(val) {
        if (val && val.id) {
          this.currentBpmnId = val.modelKey;
        }
        val && this.initModels(val);
      },
      deep: true
    }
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
      if (this.isOnlyRead) {
        window.bpmnInstances = {
          modeler: this.bpmnModeler,
          moddle: this.bpmnModeler.get('moddle'),
          eventBus: this.bpmnModeler.get('eventBus'),
          elementRegistry: this.bpmnModeler.get('elementRegistry'),
          selection: this.bpmnModeler.get('selection'),
          configData
        };
      } else {
        window.bpmnInstances = {
          modeler: this.bpmnModeler,
          modeling: this.bpmnModeler.get('modeling'),
          moddle: this.bpmnModeler.get('moddle'),
          eventBus: this.bpmnModeler.get('eventBus'),
          bpmnFactory: this.bpmnModeler.get('bpmnFactory'),
          elementRegistry: this.bpmnModeler.get('elementRegistry'),
          replace: this.bpmnModeler.get('replace'),
          selection: this.bpmnModeler.get('selection'),
          configData
        };
      }

      this.getActiveElement();
    },
    getActiveElement() {
      // 初始第一个选中元素 bpmn:Process
      // this.initFormOnChanged(null);
      this.bpmnModeler.on('import.done', e => {
        this.initFormOnChanged(null);
      });
      // 监听选择事件，修改当前激活的元素以及表单
      this.bpmnModeler.on('selection.changed', ({ newSelection }) => {
        this.initFormOnChanged(newSelection[0] || null);
      });
      this.bpmnModeler.on('element.changed', ({ element }) => {
        // 保证 修改 "默认流转路径" 类似需要修改多个元素的事件发生的时候，更新表单的元素与原选中元素不一致。
        if (element && element.id === this.elementId) {
          this.initFormOnChanged(element);
        }
      });
    },
    // tab 切换
    tabClick({ name }) {
      if (name === 'bpmn:Process') {
        this.elementId = this.bpmnElement.id;
        this.elementType = 'Process';
      }
    },
    // 初始化数据
    initFormOnChanged(element) {
      let activatedElement = element;
      if (!activatedElement) {
        activatedElement =
          window.bpmnInstances.elementRegistry.find(el => el.type === 'bpmn:Process') ??
          window.bpmnInstances.elementRegistry.find(el => el.type === 'bpmn:Collaboration');
      }
      if (!activatedElement) return;

      if (activatedElement.businessObject.$type) {
        this.$nextTick(() => {
          this.activeName =
            activatedElement.businessObject.$type === 'bpmn:UserTask'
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
      // console.log("businessObject: ", activatedElement.businessObject);
      window.bpmnInstances.bpmnElement = activatedElement;
      this.bpmnElement = activatedElement;
      this.elementId = activatedElement.id;
      this.elementType = activatedElement.type.split(':')[1];
      this.elementBusinessObject = JSON.parse(JSON.stringify(activatedElement.businessObject));
      this.conditionFormVisible = !!(
        this.elementType === 'SequenceFlow' &&
        activatedElement.source &&
        activatedElement.source.type.indexOf('StartEvent') === -1
      );
      this.formVisible = this.elementType === 'UserTask' || this.elementType === 'StartEvent';
    },
    beforeDestroy() {
      window.bpmnInstances = null;
    }
  }
};
</script>
<style lang="scss" scoped>
::v-deep .el-tabs__item.is-disabled {
  color: #333333;
}
::v-deep .el-tabs__item.is-active {
  color: #0d58ab !important;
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
.process-panel__container {
  box-sizing: border-box;
  border-left: 1px solid #eeeeee;
  box-shadow: 0 0 8px #cccccc;
  max-height: 100%;
  overflow-y: scroll;
}
.show {
  display: block;
}
.hide {
  display: none;
}
.process-panel__bar {
  width: 40px;
  padding: 10px 5px;
  cursor: pointer;
  display: block;
  text-align: center;
  line-height: 0.8em;
  color: #0d58ab;
  i {
    font-size: 36px;
  }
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
  padding: 8px 16px;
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
//.listener-filed__title {
//  display: inline-flex;
//  width: 100%;
//  justify-content: space-between;
//  align-items: center;
//  margin-top: 0;
//  span {
//    width: 200px;
//    text-align: left;
//    font-size: 14px;
//  }
//  i {
//    margin-right: 8px;
//  }
//}
//.element-drawer__button {
//  margin-top: 8px;
//  width: 100%;
//  display: inline-flex;
//  justify-content: space-around;
//}
//.element-drawer__button > .el-button {
//  width: 100%;
//}
//
//.el-collapse-item__content {
//  padding-bottom: 0;
//}
//.el-input.is-disabled .el-input__inner {
//  color: #999999;
//}
//.el-form-item.el-form-item--mini {
//  margin-bottom: 0;
//  & + .el-form-item {
//    margin-top: 16px;
//  }
//}
</style>
