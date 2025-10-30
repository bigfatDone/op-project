<template>
  <div class="op-edit-flow-define">
    <el-container style="height: 100%;">
      <slot name="title" v-if="$slots.title"></slot>
      <el-header type="primary" height="40px" class="op-edit-flow-define__header" v-else>
        流程定义编辑:<span>{{defNameAndVersionTitle}}</span>
      </el-header>
      <el-main style="padding: 0">
        <div class="bpmn-view">
          <div class="h-full w-full bpmn-view__canvas" ref="canvas"></div>
          <template v-if="isEditor">
            <div class="tools">
              <el-button-group key="scale-control" style="margin-right: 10px;">
                <el-tooltip effect="light" content="缩小视图">
                  <el-button
                      :size="headerButtonSize"
                      :disabled="defaultZoom < 0.2"
                      icon="el-icon-zoom-out"
                      @click="processZoomOut()"
                  >缩小</el-button>
                </el-tooltip>
                <el-button :size="headerButtonSize">{{
                    Math.floor(this.defaultZoom * 10 * 10) + '%'
                  }}</el-button>
                <el-tooltip effect="light" content="放大视图">
                  <el-button
                      :size="headerButtonSize"
                      :disabled="defaultZoom > 4"
                      icon="el-icon-zoom-in"
                      @click="processZoomIn()"
                  >放大</el-button>
                </el-tooltip>
                <el-tooltip effect="light" content="重置视图并居中">
                  <el-button
                      :size="headerButtonSize"
                      icon="el-icon-c-scale-to-original"
                      @click="processReZoom()"
                  >重置视图</el-button>
                </el-tooltip>
                <el-tooltip effect="light" content="收起右侧配置面板" v-if="$refs.myPreferencePanel">
                  <el-button
                      :size="headerButtonSize"
                      :icon="$refs.myPreferencePanel.showCollapse?'el-icon-s-unfold':'el-icon-s-fold'"
                      @click="$refs.myPreferencePanel.showCollapse = !$refs.myPreferencePanel.showCollapse"
                  >{{$refs.myPreferencePanel.showCollapse?'隐藏配置':'显示配置'}}</el-button>
                </el-tooltip>
              </el-button-group>
              <el-button-group>
                <template v-if="status">
                  <el-button
                      type="danger"
                      plain
                      size="mini"
                      v-if="flowConfigData && !flowConfigData.activable"
                      @click="handleAction(flowConfigData, 'suspend')"
                  >挂起</el-button
                  >
                  <el-button
                      type="success"
                      plain
                      size="mini"
                      @click="handleAction(flowConfigData, 'active')"
                      v-else
                  >激活</el-button>
                </template>
                <el-button size="mini" @click="showHistory" type="info" plain >修改记录</el-button>
<!--                <el-button v-if="isPreviewConfig" size="mini" type="warning" @click="showConfig">预览配置</el-button>-->
                <el-tooltip effect="dark" v-if="isPreviewConfig" >
                  <div slot="content">
                    <el-button size="small" type="text" @click="previewProcessXML"
                    >预览XML</el-button
                    >
                    <br />
                    <el-button size="small" type="text" @click="previewProcessJson"
                    >预览JSON</el-button
                    >
                    <br />
                    <el-button size="small" type="text" @click="showConfig"
                    >预览CONFIG_DATA</el-button
                    >
                  </div>
                  <el-button size="mini" type="warning" icon="el-icon-view"
                  >预览</el-button
                  >
                </el-tooltip>
                <el-button v-if="isPreviewConfig" size="mini" type="success" @click="createNewModelByDefineCopy">新建模型版本</el-button>
                <el-button type="danger" size="mini" @click="saveDefConfigData">立即生效</el-button>
              </el-button-group>
            </div>
          </template>
        </div>
        <preference-panel
          v-if="flowConfigData"
          ref="myPreferencePanel"
          :key="`penal-${reloadIndex}`"
          :bpmn-modeler="bpmnViewer"
          :config-data="flowConfigData"
          :formPermissionUrl="formPermissionUrl"
          prefix="flowable"
          :is-only-read="true"
          :is-editor="isEditor"
          :is-preview-config="isPreviewConfig"
          :is-form-auth-config="isFormAuthConfig"
          :is-root-node-form-auth-config="isRootNodeFormAuthConfig"
          :is-node-form-config-switch="isNodeFormConfigSwitch"
          :is-root-node-form-config-switch="isRootNodeFormConfigSwitch"
          :is-root-node-form-config="isRootNodeFormConfig"
          :is-node-button-config="isNodeButtonConfig"
          :is-other-config="isOtherConfig"
          :is-can-script="isCanScript"
          class="process-panel"
        >
        </preference-panel>
      </el-main>
    </el-container>
    <flow-define-history-dialog ref="flowDefineHistoryDialog" />
    <op-highlightjs-dialog :visible.sync="previewModelVisible" :language="previewType" :previewResult="previewResult" />
  </div>
</template>

<script>
/**
 * @description 流程实例定义组件
 * @props modelKey <String> 流程模型key
 * @props isEditor <Boolean> 是否为编辑状态，默认是：true
 * @props status <Boolean> 是可以操作状态【挂起/激活】，默认是：false
 * @props isPreviewConfig <Boolean> 是否展示预览配置JSON文件窗口的操作按钮，默认是：false
 * @props formPermissionUrl <String> 流程表单字段权限列表api url
 * @props isFormAuthConfig <Boolean> 是否允许配置表单权限的操作按钮，此项指控到全局表单权限按钮，节点表单允许配置。默认是：false
 * @props isNodeFormConfigSwitch <Boolean> 节点表单是否允许配置，默认是：false
 * @event @error 初始化数据失败回调
 * @event @update-title 更新标题
 * @method show(procdefId/modelKey) 如果props中modelKey不为空的情况下，组件挂载完成后直接调起show方法，或者父组件调用此方法传入实例id或者modelKey
 * @slot title 插槽 不设置默认是 <el-header></el-header>
 * @example <op-edit-flow-define />
 * */
import BpmnViewer from 'bpmn-js/lib/Viewer';
import MoveModule from 'diagram-js/lib/features/move';
import ModelingModule from 'bpmn-js/lib/features/modeling';
import MoveCanvasModule from 'diagram-js/lib/navigation/movecanvas';
import bpmnProvider from '@/components/mixins/bpmnProvider';
import PreferencePanel from '../preference/PreferencePanel';
// import

import { DefineConfig, Process } from '../../api';
import zoomScroll from './zoomScroll.js';
import { Base64 } from 'js-base64';
import FlowDefineHistoryDialog from "@/components/flow/history/FlowDefineHistoryDialog";
import convert from "xml-js";
import OpHighlightjsDialog from "@/components/dialog/highlight/OpHighlightjsDialog";

export default {
  name: 'manage-flow-define',
  mixins: [bpmnProvider],
  props: {
    modelKey: String,
    isEditor: {
      type: Boolean,
      default: true,
    },
    color: {
      type: String,
      default: '#4b63c1',
    },
    showTitle: {
      type: Boolean,
      default: true,
    },
    status: {
      type: Boolean,
      default: false,
    },
    formPermissionUrl: String,
    isPreviewConfig: {
      type: Boolean,
      default: false,
    },
    isFormAuthConfig: {
      type: Boolean,
      default: true,
    },
    isRootNodeFormAuthConfig: {
      type: Boolean,
      default: false,
    },
    isNodeFormConfigSwitch: {
      type: Boolean,
      default: false,
    },
    isRootNodeFormConfigSwitch: {
      type: Boolean,
      default: true,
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
    isCanScript: { // 是否隐藏其他设置
      type: Boolean,
      default: false,
    },
    canvasHeight: { // 画板高度
      type: String,
      default: () => '100%',
    },
    canvasWidth: { // 画板宽度
      type: String,
      default: '100%',
    },
  },
  components: {
    PreferencePanel,
    FlowDefineHistoryDialog,
    OpHighlightjsDialog
  },
  watch: {
    modelKey: {
      immediate: true,
      handler(val) {
        if (val) {
          this.modelKey = val;
          this.show();
        }
      },
    },
    flowConfigData: {
      deep: true,
      handler(val) {
        if (process.env.NODE_ENV !== 'production') {
          console.log('--------------------------------------------------------------------------');
          console.log(`
              流程配置信息：
                        定义名称：  ${val.name}
                        版本号：    ${val.version}
                        所属应用:   ${val.tenantId}
                        根节点ID：  ${val.configDataRootKey}
                        定义ID：    ${val.id}
                        部署记录ID： ${val.deploymentId}
                        模型key：   ${val.modelKey}
                        所有节点：   ${Object.keys(val.defConfigData)}
                        各节点配置: %o
            `, val.defConfigData);
          console.log('--------------------------------------------------------------------------');
        }
      },
    },
  },
  data() {
    return {
      previewModelVisible: false,
      previewResult: '',
      previewType: 'xml',
      procdefId: '',
      headerButtonSize: '',
      defaultZoom: 1,
      curSelectDefId: '',
      activeName: '',
      defNameAndVersionTitle: '',
      loading: '',
      bpmnViewer: null,
      flowConfigData: null,
      reloadIndex: 0,
      events: ['element.click'],
    };
  },
  mounted() {
    if (this.modelKey) {
      this.show();
    }
    this.$once('hook:beforeDestroy', () => {
      if (this.bpmnViewer) this.bpmnViewer.destroy();
      this.$emit('destroy', this.bpmnViewer);
      this.bpmnViewer = null;
    });
  },
  beforeDestroy() {
    console.log('beforeDestroy');
    this.bpmnViewer && this.bpmnViewer.destroy();
    this.bpmnViewer = null;
  },
  destroyed() {
    console.log('destroyed');
    this.bpmnViewer && this.bpmnViewer.destroy();
    this.bpmnViewer = null;
  },
  methods: {
    async show(procdefId = '') {
      this.procdefId = procdefId;
      if (this.modelKey) {
        this.flowConfigData = (await this.getConfigDataWithModelKey(this.modelKey)) || null;
      } else {
        this.flowConfigData = (await this.getConfigData(procdefId)) || null;
      }
      if (this.flowConfigData) {
        // TODO 后续优化
        this.defNameAndVersionTitle = `${this.flowConfigData.name}(版本: ${this.flowConfigData.configDataRootKey})`;
        if (this.$slots.title) {
          this.$emit('update-title', this.defNameAndVersionTitle);
        }
        await this.init(this.flowConfigData.bpmnXml);
      }
    },
    // 通过modelKey查询最新的实例详情
    async getConfigDataWithModelKey(modelKey) {
      if (!modelKey) {
        this.__Error('数据异常！modelKey');
        return false;
      }
      this.loading = this.__Loading();
      const { status, data, message } = await this.$request().get(Process.configDataWithModelKey, { modelKey })
        .finally(() => this.loading.close());
      if (!status || !data) {
        this.__Error(message);
        this.$emit('error', message);
        return false;
      }
      data.defConfigData = JSON.parse(data.defConfigData || '{}');
      return data;
    },
    // 获取定义详情
    async getConfigData(processDefinitionId) {
      if (processDefinitionId) {
        this.loading = this.__Loading();
        return this.$request()
          .get(Process.configData.replace('{processDefinitionId}', processDefinitionId))
          .then(({ status, data, message }) => {
            if (!status || !data || !data.bpmnXml) {
              this.__Error(message);
              this.$emit('error', message);
              return false;
            }
            data.defConfigData = JSON.parse(data.defConfigData || '{}');
            return data;
          })
          .finally(() => this.loading.close());
      }
      this.__Error('数据异常！processDefinitionId');
      return false;
    },
    setUnit(num) {
      if ((`${num}`).indexOf('%') === -1
          && (`${num}`).indexOf('px') === -1
          && (`${num}`).indexOf('vh') === -1
          && (`${num}`).indexOf('vw') === -1) {
        num += 'px';
      }
      if ((`${num}`).indexOf('vw') !== -1) {
        return `calc(${num} - 40px)`;
      }
      if ((`${num}`).indexOf('vh') !== -1) {
        return `calc(${num} - 80px)`;
      }
      return num;
    },
    // 初始化bpmn viewer
    async init(bpmnXml) {
      this.bpmnViewer && this.bpmnViewer.destroy();
      this.bpmnViewer = null;
      // window.bpmnInstances = null;
      this.bpmnViewer = await new BpmnViewer({
        container: this.$refs.canvas,
        height: this.setUnit(this.canvasHeight),
        width: this.setUnit(this.canvasWidth),
        keyboard: {
          bindTo: window,
        },
        additionalModules: [
          MoveModule, // 可以调整元素
          ModelingModule, // 基础工具 MoveModule、SetColor 等依赖于此
          MoveCanvasModule, // 移动整个画布
          zoomScroll, // 放大缩小
        ],
      });

      await this.initListeners();
      setTimeout(async () => {
        await this.createNewDiagram(bpmnXml);
      }, 300);
    },
    // 事件监听初始化
    initListeners() {
      const EventBus = this.bpmnViewer.get('eventBus');
      const that = this;
      // 注册需要的监听事件, 将. 替换为 - , 避免解析异常
      this.events.forEach((event) => {
        EventBus.on(event, (eventObj) => {
          const eventName = event.replace(/\./g, '-');
          // console.log('eventName', eventName);
          const element = eventObj ? eventObj.element : null;
          that.$emit(eventName, element, eventObj);
        });
      });
      // 监听元素点击 & save to store, key: currentElement
      EventBus.on('element.click', (event) => {
        // save current element object
        window.bpmnInstances.currentElement = event.element;
        // console.log('element.click', event.element.businessObject);
      });
    },
    // 导入渲染图形
    async createNewDiagram(xml) {
      try {
        await this.bpmnViewer.importXML(xml);
      } catch (e) {
        console.log(e.message, e.warnings);
      }
    },
    onRenderFinish() {
      this.loading && this.loading.close();
    },
    // 关闭窗口&销毁bpmn实例、消息监听
    handleClose() {
      this.bpmnViewer && this.bpmnViewer.destroy();
      this.flowConfigData = null;
    },
    // 保存当前定义配置信息
    async saveDefConfigData(procdefId) {
      const confirm = await this.$confirm('是否立即生效刚刚修改的配置！？', '敏感操作提示！', {
        cancelButtonText: '取消',
        confirmButtonText: '确定',
        type: 'warning',
        closeOnClickModal: false,
      }).then((r) => r).catch((err) => err);
      if (confirm === 'cancel') return this.__Warning('你已取消生效操作！');
      if (!procdefId) return;
      const loadingInstance = this.__Loading( '保存中...');
      const data = {
        defConfigData: Base64.encode(JSON.stringify(this.flowConfigData.defConfigData || {})),
      };
      // 根据流程定义ID修改
      let url = DefineConfig.modify;
      if (!this.modelKey) {
        data.procdefId = this.procdefId;
      } else {
        // 根据模型当前主版本
        data.modelKey = this.modelKey;
        url = DefineConfig.modifyByModelMasterVersion;
      }
      const { status, message } = await this.$request()
        .post(url, data)
        .finally(() => {
          loadingInstance.close();
        });

      if (!status) {
        return this.__Error(message || '未知错误！');
      }
      if (this.modelKey) {
        await this.getConfigDataWithModelKey(this.modelKey);
      } else {
        await this.getConfigData(this.procdefId);
      }
      this.__Success( '保存成功！');
      this.$emit('update');
    },
    // 执行接口调用
    executeAction(action, queryId, text, method = 'post') {
      if (!Process[action]) return;
      this.__WarningConfirm( text, async () => {
        const loading = this.__Loading( `正在${text}...`);
        const { status, message } = await this.$request()[method](
          Process[action].replace('{deploymentId}', queryId),
        );
        loading.close();
        if (status) {
          // 窗口打开状态 && action === 'active'|'suspend'
          if (['active', 'suspend'].includes(action)) {
            this.flowConfigData.activable = action === 'suspend';
          }
          this.$emit('update');
          return this.__Success( `${text}成功`);
        }
        return this.__Error(message);
      });
    },
    // col 操作
    handleAction(flowConfigData, action) {
      const { deploymentId, suspended } = this.flowConfigData;
      const nextStatusText = !suspended ? '挂起' : '激活';
      this.executeAction(action, deploymentId, `${nextStatusText}流程定义`);
    },
    // 预览配置json
    showConfig() {
      this.$refs.myPreferencePanel.showConfig();
    },
    async createNewModelByDefineCopy() {
      const confirm = await this.$confirm('是否以次定义配置新建此关联模型版本？', '操作提示！', {
        cancelButtonText: '取消',
        confirmButtonText: '确定',
        type: 'warning',
        closeOnClickModal: false,
      }).then((r) => r).catch((err) => err);
      if (confirm === 'cancel') return this.__Warning('你已取消操作！');
      const loading = this.__Loading();
      const url = Process.copyDefinitionAsNewModel.replace('{processDefinitionId}', this.flowConfigData.id);
      const { status, message, data: modelId } = await this.$request().post(url).finally(() => loading.close());
      if (status && modelId) {
        const confirm = await this.$confirm('去查看新的模型版本嘛？', '操作提示！', {
          cancelButtonText: '取消',
          confirmButtonText: '确定',
          type: 'success',
          closeOnClickModal: false,
        }).then((r) => r).catch((err) => err);
        if (confirm === 'confirm') {
          const defineData = JSON.parse(JSON.stringify(this.flowConfigData));
          defineData.hasOwnProperty('bpmnXml') && delete defineData.bpmnXml;
          defineData.hasOwnProperty('buttonList') && delete defineData.buttonList;
          defineData.defineId = defineData.id;
          defineData.id = modelId;
          this.$emit('handle-success', defineData);
        }
        return;
      }
      this.$emit('handler-error', message || '未知错误，青请联系管理员！');
    },
    processZoomIn(zoomStep = 0.1) {
      const newZoom = Math.floor(this.defaultZoom * 100 + zoomStep * 100) / 100;
      if (newZoom > 4) {
        throw new Error('[Process Designer Warn ]: The zoom ratio cannot be greater than 4');
      }
      this.defaultZoom = newZoom;
      this.bpmnViewer.get('canvas').zoom(this.defaultZoom);
    },
    processZoomOut(zoomStep = 0.1) {
      const newZoom = Math.floor(this.defaultZoom * 100 - zoomStep * 100) / 100;
      if (newZoom < 0.2) {
        throw new Error('[Process Designer Warn ]: The zoom ratio cannot be less than 0.2');
      }
      this.defaultZoom = newZoom;
      this.bpmnViewer.get('canvas').zoom(this.defaultZoom);
    },
    processZoomTo(newZoom = 1) {
      if (newZoom < 0.2) {
        throw new Error('[Process Designer Warn ]: The zoom ratio cannot be less than 0.2');
      }
      if (newZoom > 4) {
        throw new Error('[Process Designer Warn ]: The zoom ratio cannot be greater than 4');
      }
      this.defaultZoom = newZoom;
      this.bpmnViewer.get('canvas').zoom(newZoom);
    },
    processReZoom() {
      this.defaultZoom = 1;
      this.bpmnViewer.get('canvas').zoom('fit-viewport', 'auto');
    },
    showHistory() {
      this.$refs.flowDefineHistoryDialog.show(this.flowConfigData)
    },
    previewProcessXML() {
      console.log(this.bpmnViewer.saveXML)
      this.bpmnViewer.saveXML({ format: true }).then(({ xml }) => {
        console.log(xml)
        this.previewResult = xml;
        this.previewType = 'xml';
        this.previewModelVisible = true;
      });
    },
    previewProcessJson() {
      this.bpmnViewer.saveXML({ format: true }).then(({ xml }) => {
        this.previewResult = convert.xml2json(xml, { spaces: 2 });
        this.previewType = 'json';
        this.previewModelVisible = true;
      });
    },
  },
};
</script>
<style lang="scss" scoped>
.op-edit-flow-define{
  position: relative;
  height: 100%;
  max-height: 100%;
  min-height: 80vh;
  box-sizing: border-box;
  &__header{
    color: #333333 !important;
    background-color: #f5f5f5;
    line-height: 40px;
    text-align: left;
    font-size: 14px;
    font-weight: bold;
    box-sizing: border-box;
    span{
      padding-left: 10px;
      color: #0d58ab;
    }
  }
  .process-panel {
    position: absolute;
    right: 0;
    top: 0;
    height: 100%;
    box-sizing: border-box;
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
  .bpmn-view {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    padding: 40px 10px 0;
    position: relative;
    &__canvas {
      flex: 1;
      height: 100%;
      width: 100%;
      position: relative;
      background: url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImEiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTTAgMTBoNDBNMTAgMHY0ME0wIDIwaDQwTTIwIDB2NDBNMCAzMGg0ME0zMCAwdjQwIiBmaWxsPSJub25lIiBzdHJva2U9IiNlMGUwZTAiIG9wYWNpdHk9Ii4yIi8+PHBhdGggZD0iTTQwIDBIMHY0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZTBlMGUwIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2EpIi8+PC9zdmc+')
      repeat !important;
      div.toggle-mode {
        display: none;
      }
    }
    svg {
      width: 100%;
      height: 100%;
      overflow: hidden;
    }
    .tools{
      position: absolute;
      top: 5px;
    }
  }
}

</style>
