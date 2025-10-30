<template>
    <!-- 驳回节点 -->
    <el-form class="form-inline" :disabled="isAssp">
        <el-form-item label-width="140px" label="驳回节点:">
          <el-select
              style="width: 240px !important;"
              v-model="properties.backNode"
              multiple
              filterable
              allow-create
              :disabled="!isEditor"
              default-first-option
              @change="onSelect"
              placeholder="请选择驳回节点"
          >
            <el-option v-for="item in elements" :key="item.id" :label="item.name" :value="item.id">
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item label-width="140px" label="批量审批:" v-if="!isAssp">
          <el-switch
              v-model="properties.isBatchCheck"
              @change="onChangeNode"
              :disabled="!isEditor">
          </el-switch>
        </el-form-item>
      <el-form-item label-width="140px" label="驳回处理人:">
        <el-radio-group v-model="properties.rejectionHandler">
          <el-radio label="NODE_HISTORY">节点历史处理人<el-tooltip content="谁提交就驳回给谁">
            <i class="property-tip icon-question" />
          </el-tooltip></el-radio>
          <el-radio label="NODE_CURRENT">节点配置人<el-tooltip content="驳回时，实时取流程图配置的该节点审核人">
            <i class="property-tip icon-question" />
          </el-tooltip></el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label-width="140px" label="扩展属性对象:" v-if="!isAssp">
        <div>
          <el-button style="margin-bottom: 10px;padding: 5px 10px"
                     icon="el-icon-edit"
                     size="mini"
                     type="primary"
                     :disabled="!isEditor"
                     @click="openMonacoEditor('extendProperties')" plain>编辑</el-button>
          <div
            class="flow-config__alert-danger flow-config__alert"
            style="padding: 0 10px;width: auto;"
            v-if="!properties.extendProperties"
          >
            尚未配置扩展属性，请点击编辑按钮配置
          </div>
        </div>
      </el-form-item>
      <template v-if="currentNodeConfig
       && currentNodeConfig.type
       && currentNodeConfig.type === 'multi'">
        <el-form-item label-width="140px" label="实例事件类型:">
          <el-tag v-if="properties.isSequential">时序多重事件</el-tag>
          <el-tag v-else>并行多重事件</el-tag>
          <span class="flow-config__alert-danger" style="margin-left: 10px;padding: 3px 15px;border-radius: 4px;">(会签类型)</span>
        </el-form-item>
        <el-form-item label-width="140px"
                      style="padding-right: 10px; box-sizing: border-box;"
                      label="事件表达式:">
          <div style="">
            <el-button style="margin-bottom: 10px;padding: 5px 10px"
                       icon="el-icon-edit"
                       size="mini"
                       type="primary"
                       :disabled="!isEditor"
                       @click="openMonacoEditorForCompletionCondition('completionCondition')" plain>编辑</el-button>
            <el-input type="textarea"
                      readonly
                      placeholder="请点击编辑按钮编辑时间脚本"
                      v-model="completionCondition"
                      @input="onCompletionCondition"
                      :disabled="!isEditor"
                      :autosize="{ minRows: 5, maxRows: 10 }"/>
          </div>
        </el-form-item>
      </template>
<!--      <edit-script-dialog ref="editScriptDialog" language="json" @on-confirm="onScriptUpdate" />-->
  </el-form>

<!--      <el-tooltip-->
<!--        class="item"-->
<!--        effect="dark"-->
<!--        content="不为空时只能驳回到此节点(设置的节点必须是可支持驳回的，不支持驳回的话，后台会自动过滤)"-->
<!--        placement="left"-->
<!--      >-->
<!--        <div class="control-label left-label"><i class="el-icon-warning"></i>驳回节点:</div>-->
<!--      </el-tooltip>-->
<!--      <el-select-->
<!--        style="width: 240px !important;"-->
<!--        v-model="properties.backNode"-->
<!--        multiple-->
<!--        filterable-->
<!--        allow-create-->
<!--        :disabled="!isEditor"-->
<!--        default-first-option-->
<!--        @change="onSelect"-->
<!--        placeholder="请选择驳回节点"-->
<!--      >-->
<!--        <el-option v-for="item in elements" :key="item.id" :label="item.name" :value="item.id">-->
<!--        </el-option>-->
<!--      </el-select>-->
<!--     TODO 暂时屏蔽此操作 <div class="form-item">-->
<!--        <el-tooltip content="流程驳回处理后，是否跳过处理过的历史节点"-->
<!--                    effect="dark"-->
<!--                    placement="left">-->
<!--          <span><i class="el-icon-warning"></i>是否跳过历史节点:</span>-->
<!--        </el-tooltip>-->
<!--          <el-switch-->
<!--              :disabled="!isEditor"-->
<!--              v-model="properties.skipHistoryNode"-->
<!--              @change="onChangeNode"-->
<!--              :active-value="true"-->
<!--              :inactive-value="false">-->
<!--          </el-switch>-->
<!--      </div>-->
<!--      <el-row type="flex" style="padding:0 30px;height: 36px;">-->
<!--        <el-col :span="6"><i class="el-icon-warning"></i>批量驳回:</el-col>-->
<!--        <el-col :span="6">-->
<!--          <el-switch-->
<!--              v-model="properties.isBatchReject"-->
<!--              @change="onChangeNode"-->
<!--              :disabled="!isEditor">-->
<!--          </el-switch>-->
<!--        </el-col>-->
<!--      </el-row>-->
</template>

<script>
import bpmnInject from '@/components/mixins/bpmnInject';
import {isObject} from "min-dash";
import {getBusinessObject} from "bpmn-js/lib/util/ModelUtil";
import EditScriptDialog from "@/components/common/EditScriptDialog";
import SignEditScriptDialog from "./SignEditScriptDialog";
const NODE_CURRENT = 'NODE_CURRENT';
const NODE_HISTORY = 'NODE_HISTORY';
export default {
  name: 'FlowNodeAttributes',
  props: {
    id: String,
    title: String,
    type: String,
    bpmnId: String,
    isCanScript: {
      type: Boolean,
      default: true
    },
    isAssp: {
      type: Boolean,
      default: false
    }
  },
  mixins: [bpmnInject],
  watch: {
    id: {
      immediate: true,
      handler(val) {
        if (val && val.length) {
          this.elementId = val;
          this.bpmnElement = window.bpmnInstances.bpmnElement;
          this.resetTaskForm();
        }
      },
    },
    bpmnId: {
      handler(val) {
        this.bpmnElement = window.bpmnInstances.bpmnElement;
        if (val && val.length) {
          this.resetTaskForm();
        }
      },
      deep: true,
    },
    completionCondition: {
      handler(val) {
        if (this.currentNodeConfig && this.currentNodeConfig.type === 'multi') {
          this.properties.completionCondition = val;

        }
      },
      deep: true,
    },
  },
  data() {
    return {
      visibleDialog: false,
      currentNodeConfig: null,
      configData: null,
      elementId: null,
      elements: [],
      isEditor: true,
      completionCondition: '',
      properties: {
        backNode: '',
        completionCondition: '',
        skipHistoryNode: false,
        isBatchCheck: false, // 是否批量审核
        isBatchReject: false, // 是否批量驳回
        rejectionHandler: NODE_CURRENT, // 驳回后处理人
        extendProperties: ''
      },
    };
  },
  mounted() {
    // 监听节点图形变化
    const EventBus = window?.bpmnInstances?.eventBus || false;
    const elementRegistry = window?.bpmnInstances?.elementRegistry || false;
    const moddle = window?.bpmnInstances?.moddle || false;
    const modeling = window?.bpmnInstances?.modeling || false;
    let firstUpdate = false
    if (EventBus) {
      EventBus.on('element.click', (_e) => {
        if (_e && _e.element && _e.element.id) {
          const shape = elementRegistry.get(_e.element.id);
          if (shape.type === "bpmn:UserTask") {
            const newBusinessObject = getBusinessObject(shape)
            this.$nextTick(() => {
              this.initCurrentNodeConfigMultiInstanceLoop(newBusinessObject);
            })
          }
        }
      })
      EventBus.on('commandStack.element.updateProperties.postExecuted', (_e) => {
        // 多重事件节点处理 oldProperties, properties
        const { element } = _e.context;
        if (!element || this.elementId !== element.id) {
          return
        }
        // elementRegistry
        const shape = elementRegistry.get(element.id);
        const businessObject = getBusinessObject(shape);
        firstUpdate = true
        if (businessObject.loopCharacteristics) {
          const loopCharacteristics = businessObject.loopCharacteristics

          const completionCondition = moddle.create('bpmn:FormalExpression', {
            body: this.completionCondition,
          });
          completionCondition.$parent = shape;
          loopCharacteristics['completionCondition'] = completionCondition;
          loopCharacteristics['collection'] = "assigneeList";
          loopCharacteristics['elementVariable'] = "assignee";
          const properties = { loopCharacteristics, "assignee": "${assignee}" }
          if (!firstUpdate) {
            modeling && modeling.updateProperties(shape, properties);
          }
        } else {
          if (businessObject.assignee)  delete businessObject.assignee
          if (!firstUpdate) {
            modeling && modeling.updateProperties(shape, businessObject);
          }
        }
        //自定义扩展项
        // let varDescProperty = moddle.create("flowable:Property",{
        //   name: "conditionExpressionVarDesc",
        //   value: "conditionExpressionVarDesc"
        // });
        const newBusinessObject = getBusinessObject(shape);
        this.initCurrentNodeConfigMultiInstanceLoop(newBusinessObject);
      })
    }
    if (!firstUpdate) {
      const shape = elementRegistry.get(this.elementId)
      const newBusinessObject = getBusinessObject(shape);
      this.initCurrentNodeConfigMultiInstanceLoop(newBusinessObject);
    }
  },
  methods: {
    initCurrentNodeConfigMultiInstanceLoop(businessObject) {
      const type = 'bpmn:MultiInstanceLoopCharacteristics';
      let currentActivityConfigInfo = this.currentNodeConfig || null;
      if (!currentActivityConfigInfo) {
        currentActivityConfigInfo = this.currentNodeConfig = {};
      }
      const isMultiInstanceLoopCharacteristics = businessObject.loopCharacteristics && businessObject.loopCharacteristics.$type === type
      currentActivityConfigInfo['type'] = isMultiInstanceLoopCharacteristics ? 'multi' : 'single'

      if (isMultiInstanceLoopCharacteristics) {
        if (!currentActivityConfigInfo.properties) {
          currentActivityConfigInfo['properties'] = {};
        }
        currentActivityConfigInfo.properties['isSequential'] = businessObject?.loopCharacteristics?.isSequential || false
        currentActivityConfigInfo.properties['completionCondition'] = businessObject?.loopCharacteristics?.completionCondition?.body || "";
      } else {
        // 非复合事件节点 去除对应属性
        // FIXME: 这里点击发起申请人节点会稳定报错
        if (currentActivityConfigInfo.properties && currentActivityConfigInfo.properties.hasOwnProperty('isSequential')) {
          delete currentActivityConfigInfo.properties.isSequential;
        }
        if (currentActivityConfigInfo.properties && currentActivityConfigInfo.properties.hasOwnProperty('completionCondition')) {
          delete currentActivityConfigInfo.properties.completionCondition;
        }
        currentActivityConfigInfo.properties['completionCondition'] = "";
      }
      this.properties = currentActivityConfigInfo.properties;
      // 回填当前节点配置
      this.$nextTick(() => {
        this.currentNodeConfig = currentActivityConfigInfo;
        this.defConfigData[this.elementId] = this.currentNodeConfig
        // 回填默认值
        this.completionCondition = currentActivityConfigInfo.properties['completionCondition'];
      })
      this.$forceUpdate();
    },
    onCompletionCondition() {
      setTimeout(() => {
        const elementRegistry = window?.bpmnInstances?.elementRegistry || false;
        const modeling = window?.bpmnInstances?.modeling || false;
        const moddle = window?.bpmnInstances?.moddle || false;
        const shape = elementRegistry.get(this.elementId);
        const businessObject = getBusinessObject(shape);
        const loopCharacteristics = businessObject.loopCharacteristics
        const completionCondition = moddle.create('bpmn:FormalExpression', {
          body: this.completionCondition,
        });
        completionCondition.$parent = shape;
        loopCharacteristics['completionCondition'] = completionCondition;
        const properties = { loopCharacteristics, "assignee": "${assignee}" };
        modeling && modeling.updateProperties(shape, properties);
      }, 300)
    },
    resetTaskForm() {
      // 初始化当前节点的全部上游节点
      this.elementId && (this.elements = this.getMyPreNodesByNodeId(this.elementId));
      if (!this.defConfigData) return;
      this.currentNodeConfig = this.getNodeConfigByElementId(this.elementId);
      // TODO　是否可编辑
      this.isEditor = window.bpmnInstances.isEditor;
      if (this.currentNodeConfig && this.currentNodeConfig.properties) {
        this.properties = this.currentNodeConfig.properties;
      } else {
        // 节点不存在配置，为节点配置初始画一个空对象；
        if (!this.currentNodeConfig) {
          this.currentNodeConfig = this.defConfigData[this.elementId] = {};
        }
        this.properties = {
          backNode: '',
          completionCondition: '',
          skipHistoryNode: false,
          isBatchCheck: false,
          isBatchReject: false,
          rejectionHandler: NODE_CURRENT, // 驳回后处理人
          extendProperties: ''
        };
      }
    },
    onSelect() {
      this.currentNodeConfig.properties = this.properties;
    },
    getMyPreNodesByNodeId(current = '') {
      // 整理全部节点
      const { _elements } = window.bpmnInstances.elementRegistry;
      const elementList = [];
      for (const elementsKey in _elements) {
        elementList.push(_elements[elementsKey]);
      }
      let elementChildren = elementList[0].element.children;
      elementChildren = elementChildren.map((element) => ({
        id: element.id,
        type: element.type,
        businessObject: element.businessObject,
        name: element.businessObject ? element.businessObject.name : null,
        incoming: element.incoming ? element.incoming.map(({ id, type }) => ({
          id,
          type,
        })) : null,
        outgoing: element.outgoing ? element.outgoing.map(({ id, type }) => ({
          id,
          type,
        })) : null,
        parent: element.parent,
        sourceId: element.source ? element.source.id : null,
        sourceType: element.source ? element.source.type : null,
        targetId: element.target ? element.target.id : null,
        targetType: element.target ? element.target.type : null,
      }));
      // 找出连线节点
      const flows = elementChildren.filter((e) => e.type === 'bpmn:SequenceFlow');
      // 找出用户任务节点
      const Activities = elementChildren.filter((e) => e.type !== 'bpmn:SequenceFlow');

      // 生成节点链式表
      const activities = Activities.map((_a) => {
        let f = flows.filter((_f) => _f.sourceId === _a.id);
        if (f && f.length > 0) {
          _a.nextId = f ? f.map((subF) => subF.targetId) : null;
          _a.nextType = f ? f.map((subF) => subF.targetType) : null;
          _a.preId = f ? f.sourceId : null;
          _a.preType = f ? f.sourceType : null;
          _a.flowId = f?.id;
        } else {
          f = f[0];
          _a.nextId = f ? f.targetId : null;
          _a.nextType = f ? f.targetType : null;
          _a.preId = f ? f.sourceId : null;
          _a.preType = f ? f.sourceType : null;
          _a.flowId = f?.id;
        }
        return _a;
      });

      // 根据指定节点查出全部上游节点
      const myPres = [];
      for (let i = 0; i < activities.length; i++) {
        const preItems = activities.filter((preItem) => {
          if (Array.isArray(preItem.nextId)) {
            return preItem.nextId.includes(current);
          }
          return preItem.nextId === current;
        });
        if (preItems && preItems.length) {
          current = preItems[0].id;
          myPres.unshift(...preItems);
        }
      }
      // 找出全部用户任务节点
      return myPres.filter((_p) => _p.id.indexOf('Activity') !== -1);
    },
    // 监听开关器，不区分审核&驳回切换，统一保存
    onChangeNode() {
      this.currentNodeConfig.properties = this.properties;
    },
    // 打开扩展属性编辑器
    async openMonacoEditor() {
      const id = 'extendProperties';
      const scriptStr = JSON.stringify(
        this.currentNodeConfig?.properties?.extendProperties || {},
        null,
        4
      );
      EditScriptDialog({
        id,
        title: '扩展属性对象',
        language: "json",
        scriptStr,
      }).then(({ extendProperties }) => {
        try {
          if (!isObject(JSON.parse(extendProperties))) return false;
          this.properties.extendProperties = JSON.parse(extendProperties)
          this.$forceUpdate()
        } catch (e) {
          this.$message.error('必须为JSON对象数据格式！');
          return false;
        }
      })
    },
    // 打开扩展属性编辑器
    async openMonacoEditorForCompletionCondition() {
      const id = 'completionCondition'
      SignEditScriptDialog({
        id,
        title: '会签节点表达式',
        scriptStr: this.completionCondition,
        language: 'juel',
        width: '70%'
      }).then(({ id: key, completionCondition }) => {
        this.completionCondition = completionCondition;
        this.onCompletionCondition()
      })
    },
  },
};
</script>

<style lang="scss" scoped>
@import 'highlight.js/styles/default.css';
.form-item{
  width: 100%;
  display: flex;
  justify-content: flex-start;
  padding: 30px 20px;
  span{
    padding-right: 50px;
    word-break: break-all;
    text-align: right;
    color: #545252;
    font-size: 12px;
    font-weight: bold;
  }
}
>>> label.el-radio-horizontal {
  margin: 5px 10px 0 0;
}
>>> label.el-checkbox {
  margin: 5px 10px 0 0;
}
.ht {
  float: left;
  width: 70%;
}
.form-inline {
  float: left;
  width: 100%;
  padding: 10px 0;
}
:v-deep .el-select {
  display: inline-block;
}
:v-deep .el-select__tags {
  max-width: 180px !important;
}
.left-label {
  width: 23%;
  float: left;
}
.control-label {
  word-break: break-all;
  text-align: right;
  color: #545252;
  font-size: 12px;
  padding: 0px 10px !important;
  font-weight: bold;
  line-height: 35px;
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
  margin-right: 10px;
  margin-left: 0px !important;
}
</style>
