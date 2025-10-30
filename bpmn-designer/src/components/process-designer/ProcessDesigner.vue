<template>
  <div class="my-process-designer">
    <div class="my-process-designer__header">
      <slot name="control-header"></slot>
      <template v-if="!$slots['control-header']">
        <el-button-group key="file-control">
          <el-button
            :size="headerButtonSize"
            :type="headerButtonType"
            icon="el-icon-folder-opened"
            @click="$refs.refFile.click()"
            >导入</el-button
          >
          <el-tooltip effect="light">
            <div slot="content">
              <el-button :size="headerButtonSize" type="text" @click="downloadProcessAsXml()"
                >下载为XML文件</el-button
              >
              <br />
              <el-button :size="headerButtonSize" type="text" @click="downloadProcessAsSvg()"
                >下载为SVG文件</el-button
              >
              <br />
              <el-button :size="headerButtonSize" type="text" @click="downloadProcessAsBpmn()"
                >下载为BPMN文件</el-button
              >
            </div>
            <el-button :size="headerButtonSize" :type="headerButtonType" icon="el-icon-download"
              >下载文件</el-button
            >
          </el-tooltip>
          <el-tooltip content="此操作将修改当版本！" placement="top">
            <el-button
              :size="headerButtonSize"
              type="success"
              icon="el-icon-finished"
              @click="saveProcessJson()"
              >保存</el-button
            >
          </el-tooltip>
          <el-tooltip content="此操作将部署当前版本！" placement="top">
            <el-button
              :size="headerButtonSize"
              type="warning"
              icon="el-icon-finished"
              @click="publicBpmnProcess()"
              >部署</el-button
            >
          </el-tooltip>
          <el-tooltip content="此操作将复制当前版本为新的版本！" placement="top">
            <el-button
              :size="headerButtonSize"
              :type="headerButtonType"
              icon="el-icon-finished"
              @click="publicNewVersion()"
              >复制新版本</el-button
            >
          </el-tooltip>
          <el-tooltip effect="light">
            <div slot="content">
              <el-button :size="headerButtonSize" type="text" @click="previewProcessXML"
                >预览XML</el-button
              >
              <br />
              <el-button :size="headerButtonSize" type="text" @click="previewProcessJson"
                >预览JSON</el-button
              >
              <br />
              <el-button :size="headerButtonSize" type="text" @click="previewConfigData"
                >预览CONFIG_DATA</el-button
              >
            </div>
            <el-button :size="headerButtonSize" :type="headerButtonType" icon="el-icon-view"
              >预览</el-button
            >
          </el-tooltip>
        </el-button-group>
        <el-button-group key="align-control">
          <el-tooltip
              v-if="simulation"
              effect="light"
              :content=" isPreferencePanel? '收起右侧配置面板' : '展开右侧配置面板' "
          >
            <el-button
                :size="headerButtonSize"
                :icon="isPreferencePanel?'el-icon-s-fold':'el-icon-s-unfold'"
                @click="$emit('isPreferencePanel')"
            >
              {{ isPreferencePanel? '隐藏配置' : '显示配置' }}
            </el-button>
          </el-tooltip>
<!--          <el-tooltip effect="light" content="向左对齐">-->
<!--            <el-button-->
<!--              :size="headerButtonSize"-->
<!--              class="align align-left"-->
<!--              icon="el-icon-s-data"-->
<!--              @click="elementsAlign('left')"-->
<!--            />-->
<!--          </el-tooltip>-->
<!--          <el-tooltip effect="light" content="向右对齐">-->
<!--            <el-button-->
<!--              :size="headerButtonSize"-->
<!--              class="align align-right"-->
<!--              icon="el-icon-s-data"-->
<!--              @click="elementsAlign('right')"-->
<!--            />-->
<!--          </el-tooltip>-->
<!--          <el-tooltip effect="light" content="向上对齐">-->
<!--            <el-button-->
<!--              :size="headerButtonSize"-->
<!--              class="align align-top"-->
<!--              icon="el-icon-s-data"-->
<!--              @click="elementsAlign('top')"-->
<!--            />-->
<!--          </el-tooltip>-->
<!--          <el-tooltip effect="light" content="向下对齐">-->
<!--            <el-button-->
<!--              :size="headerButtonSize"-->
<!--              class="align align-bottom"-->
<!--              icon="el-icon-s-data"-->
<!--              @click="elementsAlign('bottom')"-->
<!--            />-->
<!--          </el-tooltip>-->
<!--          <el-tooltip effect="light" content="水平居中">-->
<!--            <el-button-->
<!--              :size="headerButtonSize"-->
<!--              class="align align-center"-->
<!--              icon="el-icon-s-data"-->
<!--              @click="elementsAlign('center')"-->
<!--            />-->
<!--          </el-tooltip>-->
<!--          <el-tooltip effect="light" content="垂直居中">-->
<!--            <el-button-->
<!--              :size="headerButtonSize"-->
<!--              class="align align-middle"-->
<!--              icon="el-icon-s-data"-->
<!--              @click="elementsAlign('middle')"-->
<!--            />-->
<!--          </el-tooltip>-->
<!--        </el-button-group>-->
<!--        <el-button-group key="scale-control">-->
          <el-tooltip effect="light" content="缩小视图">
            <el-button
              :size="headerButtonSize"
              :disabled="defaultZoom < 0.2"
              icon="el-icon-zoom-out"
              @click="processZoomOut()"
            />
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
            />
          </el-tooltip>
          <el-tooltip effect="light" content="重置视图并居中">
            <el-button
              :size="headerButtonSize"
              icon="el-icon-c-scale-to-original"
              @click="processReZoom()"
            >重置视图</el-button>
          </el-tooltip>
        </el-button-group>
        <el-button-group key="stack-control">
          <el-tooltip effect="light" content="撤销">
            <el-button
              :size="headerButtonSize"
              :disabled="!revocable"
              icon="el-icon-refresh-left"
              @click="processUndo()"
            />
          </el-tooltip>
          <el-tooltip effect="light" content="恢复">
            <el-button
              :size="headerButtonSize"
              :disabled="!recoverable"
              icon="el-icon-refresh-right"
              @click="processRedo()"
            />
          </el-tooltip>
          <el-tooltip effect="light" content="重新绘制">
            <el-button :size="headerButtonSize" icon="el-icon-refresh" @click="processRestart" />
          </el-tooltip>
        </el-button-group>
      </template>
      <!-- 用于打开本地文件-->
      <input
        type="file"
        id="files"
        ref="refFile"
        style="display: none"
        accept=".xml, .bpmn"
        @change="importLocalFile"
      />
    </div>
    <div class="my-process-designer__container">
      <div class="my-process-designer__canvas" ref="bpmn-canvas"></div>
    </div>
    <op-highlightjs-dialog :visible.sync="previewModelVisible" :language="previewType" :previewResult="previewResult" />
  </div>
</template>

<script>
// 生产环境时优化
// const BpmnModeler = window.BpmnJS;
import BpmnModeler from 'bpmn-js/lib/Modeler';
import { Shape, Label, Root, Connection } from 'diagram-js/lib/model/index.js';
import convert from 'xml-js';
import bpmnInject from '@/components/mixins/bpmnInject';
import { isArray } from 'min-dash';
import DefaultEmptyXML from './plugins/defaultEmpty';
// 翻译方法
import customTranslate from './plugins/translate/customTranslate';
import translationsCN from './plugins/translate/zh';

// 标签解析 Moddle
import flowableModdleDescriptor from './plugins/descriptor/flowableDescriptor.json';
// 标签解析 Extension
import flowableModdleExtension from './plugins/extension-moddle/flowable';
import OpHighlightjsDialog from '../dialog/highlight/OpHighlightjsDialog';
// 引入json转换与高亮
import 'bpmn-js/dist/assets/diagram-js.css';
import 'bpmn-js/dist/assets/bpmn-font/css/bpmn.css';
import 'bpmn-js/dist/assets/bpmn-font/css/bpmn-codes.css';

// 公共方法
import { isConditionVisiable, getConditionIdPrefix } from '@/components/preference/helper/constract'

export default {
  name: 'MyProcessDesigner',
  componentName: 'MyProcessDesigner',
  components: { OpHighlightjsDialog },
  props: {
    value: String, // xml 字符串
    processId: String,
    processName: String,
    translations: Object, // 自定义的翻译文件
    additionalModel: [Object, Array], // 自定义model
    moddleExtension: Object, // 自定义moddle
    onlyCustomizeAddi: {
      type: Boolean,
      default: false,
    },
    onlyCustomizeModdle: {
      type: Boolean,
      default: false,
    },
    isPreferencePanel: {
      type: Boolean,
      default: true,
    },
    simulation: {
      type: Boolean,
      default: false,
    },
    keyboard: {
      type: Boolean,
      default: true,
    },
    prefix: {
      type: String,
      default: 'flowable',
    },
    events: {
      type: Array,
      default: () => ['element.click'],
    },
    headerButtonSize: {
      type: String,
      default: 'small',
      validator: (value) => ['default', 'medium', 'small', 'mini'].indexOf(value) !== -1,
    },
    headerButtonType: {
      type: String,
      default: 'primary',
      validator: (value) => ['default', 'primary', 'success', 'warning', 'danger', 'info'].indexOf(value) !== -1,
    },
  },
  mixins: [bpmnInject],
  data() {
    return {
      defaultZoom: 1,
      previewModelVisible: false,
      simulationStatus: false,
      previewResult: '',
      previewType: 'xml',
      recoverable: false,
      revocable: false,
      bpmnModeler: null,
      elementRegistry: null,
    };
  },
  computed: {
    additionalModules() {
      const Modules = [];
      // 仅保留用户自定义扩展模块
      if (this.onlyCustomizeAddi) {
        if (Object.prototype.toString.call(this.additionalModel) === '[object Array]') {
          return this.additionalModel || [];
        }
        return [this.additionalModel];
      }

      // 插入用户自定义扩展模块
      if (Object.prototype.toString.call(this.additionalModel) === '[object Array]') {
        Modules.push(...this.additionalModel);
      } else {
        this.additionalModel && Modules.push(this.additionalModel);
      }

      // 翻译模块
      const TranslateModule = {
        translate: ['value', customTranslate(this.translations || translationsCN)],
      };
      Modules.push(TranslateModule);

      // 模拟流转模块
      if (this.simulation) {
        // Modules.push(tokenSimulation);
      }

      // 根据需要的流程类型设置扩展元素构建模块
      // if (this.prefix === "bpmn") {
      //   Modules.push(bpmnModdleExtension);
      // }
      Modules.push(flowableModdleExtension);

      return Modules;
    },
    moddleExtensions() {
      const Extensions = {};
      // 仅使用用户自定义模块
      if (this.onlyCustomizeModdle) {
        return this.moddleExtension || null;
      }

      // 插入用户自定义模块
      if (this.moddleExtension) {
        for (const key in this.moddleExtension) {
          Extensions[key] = this.moddleExtension[key];
        }
      }

      // 根据需要的 "流程类型" 设置 对应的解析文件
      Extensions.flowable = flowableModdleDescriptor;
      return Extensions;
    },
  },
  destroyed() {
    this.$emit('hook:beforeDestroy');
  },
  methods: {
    importXML(bpmnModeler, bpmnXml = null) {
      if (bpmnXml && bpmnModeler) bpmnModeler.importXML(bpmnXml);
      this.createNewDiagram(this.value);
      this.$once('hook:beforeDestroy', () => {
        if (bpmnModeler) bpmnModeler.destroy();
        this.$emit('destroy', bpmnModeler);
        this.bpmnModeler = null;
      });
    },
    async initBpmnModeler(callback = () => {}) {
      this.bpmnModeler = await new BpmnModeler({
        container: this.$refs['bpmn-canvas'],
        keyboard: this.keyboard ? { bindTo: document } : null,
        additionalModules: this.additionalModules,
        moddleExtensions: this.moddleExtensions,
      });
      await this.initModelListeners();
      if (callback && typeof callback === 'function') {
        callback();
      }
      return this.bpmnModeler;
      // await EventBus.$emit('init-finished', this.bpmnModeler);
    },
    initModelListeners() {
      const EventBus = this.bpmnModeler.get('eventBus');
      this.elementRegistry = this.bpmnModeler.get('elementRegistry');
      const that = this;
      // 注册需要的监听事件, 将. 替换为 - , 避免解析异常
      this.events.forEach((event) => {
        EventBus.on(event, (eventObj) => {
          const eventName = event.replace(/\./g, '-');
          const element = eventObj ? eventObj.element : null;
          that.$emit(eventName, eventObj);
        });
      });
      // 监听元素点击 & save to store, key: currentElement
      EventBus.on('element.click', (event) => {
        // save current element object
        window.bpmnInstances.currentElement = event.element;
        // console.log('element.click', event.element.businessObject);
      });

      const updateProperties = (shape, id) => {
        try {
          this.bpmnModeler.get('modeling').updateProperties(shape, {
            id,
            di: { id: `${id}_di` },
          });
        } catch (e) {
          console.log(e);
        }
      };

      /**
       * 网关修改类型的时候，标记网关类型
       * 互斥网关：‘XOR’
       * 包容网关: ‘Inclusive’
       */
      EventBus.on('commandStack.shape.replace.postExecuted', (event) => {
        const { oldShape, newShape } = event.context;
        try {
          if (newShape.type.indexOf('Gateway') !== -1) {
            let id;
            const ids = oldShape.id.split('_');
            // 并行网关和历史数据非并行网关的id结构一致：Gateway_xxxxx
            const isCanNotConfigGateway = !isConditionVisiable(oldShape.type) || ids.length === 2
            if(isConditionVisiable(oldShape.type) && !isConditionVisiable(newShape.type)) {
              // 如果切回并行网关，节点id没有标记位，只拼接前后2个id
              if(isCanNotConfigGateway) {
                id = `${ids[0]}_${ids[1]}`
              } else {
                id = `${ids[0]}_${ids[2]}`
              }
            } else if (isConditionVisiable(newShape.type)) {
              // 如果切换到可配置的网关，分2个情况
              const newTag = getConditionIdPrefix(newShape.type)
              if(isCanNotConfigGateway) {
                // 1、并行网关/历史数据的非并行网关 -> 可配置网关
                id = [ids[0], newTag, ids[1]].join('_');
              } else if (isConditionVisiable(oldShape.type)) {
                // 2、可配置网关 -> 可配置网关
                id = [ids[0], newTag , ids[2]].join('_');
              }
            }
            this.bpmnModeler.get('modeling').unclaimId(oldShape.businessObject.id, oldShape.businessObject);
            this.bpmnModeler.get('modeling').updateProperties(newShape, { id });
          }
        } catch (e) {
          console.log(e);
        }
      });

      // 新建网关时候，标记互斥网关：‘XOR’
      EventBus.on('commandStack.shape.create.postExecuted', (event) => {
        console.log(event);
        const tag = getConditionIdPrefix(event.context.shape.type)
        if(tag) {
          const ids = event.context.shape.id.split('_');
          const id = [ids[0], tag, ids[1]].join('_');
          updateProperties(event.context.shape, id);
        }
      });

      // 监听图形改变返回xml
      EventBus.on('commandStack.changed', async (event) => {
        try {
          this.recoverable = this.bpmnModeler.get('commandStack').canRedo();
          this.revocable = this.bpmnModeler.get('commandStack').canUndo();
          const { xml } = await this.bpmnModeler.saveXML({ format: true });
          this.$emit('commandStack-changed', event);
          this.$emit('input', xml);
          this.$emit('change', xml);
        } catch (e) {
          console.error(`[Process Designer Warn]: ${e.message || e}`);
        }
      });
      // 监听视图缩放变化
      this.bpmnModeler.on('canvas.viewbox.changed', ({ viewbox }) => {
        this.$emit('canvas-viewbox-changed', { viewbox });
        const { scale } = viewbox;
        this.defaultZoom = Math.floor(scale * 100) / 100;
      });
    },
    /* 创建新的流程图 */
    async createNewDiagram(xml) {
      // 将字符串转换成图显示出来
      const newId = this.processId || `Process_${new Date().getTime()}`;
      const newName = this.processName || `业务流程_${new Date().getTime()}`;
      const xmlString = xml || DefaultEmptyXML(newId, newName, this.prefix);
      try {
        const { warnings } = await this.bpmnModeler.importXML(xmlString);
        if (warnings && warnings.length) {
          warnings.forEach((warn) => console.warn(warn));
        }
      } catch (e) {
        console.error(`[Process Designer Warn]: ${e.message || e}`);
      }
    },
    // 下载流程图到本地
    async downloadProcess(type, name) {
      try {
        const _this = this;
        // 按需要类型创建文件并下载
        if (type === 'xml' || type === 'bpmn') {
          const { err, xml } = await this.bpmnModeler.saveXML();
          // 读取异常时抛出异常
          if (err) {
            console.error(`[Process Designer Warn ]: ${err.message || err}`);
          }
          const { href, filename } = _this.setEncoded(type.toUpperCase(), name, xml);
          downloadFunc(href, filename);
        } else {
          const { err, svg } = await this.bpmnModeler.saveSVG();
          // 读取异常时抛出异常
          if (err) {
            return console.error(err);
          }
          const { href, filename } = _this.setEncoded('SVG', name, svg);
          downloadFunc(href, filename);
        }
      } catch (e) {
        console.error(`[Process Designer Warn ]: ${e.message || e}`);
      }
      // 文件下载方法
      function downloadFunc(href, filename) {
        if (href && filename) {
          const a = document.createElement('a');
          a.download = filename; // 指定下载的文件名
          a.href = href; //  URL对象
          a.click(); // 模拟点击
          URL.revokeObjectURL(a.href); // 释放URL 对象
        }
      }
    },
    // 根据所需类型进行转码并返回下载地址
    setEncoded(type, filename = 'diagram', data) {
      const encodedData = encodeURIComponent(data);
      return {
        filename: `${filename}.${type}`,
        href: `data:application/${
          type === 'svg' ? 'text/xml' : 'bpmn20-xml'
        };charset=UTF-8,${encodedData}`,
        data,
      };
    },
    // 加载本地文件
    importLocalFile() {
      const that = this;
      const file = this.$refs.refFile.files[0];
      const reader = new FileReader();
      reader.readAsText(file);

      reader.onload = async function () {
        // 根据当前图形跟节点属性更新导入响应根节点信息
        const xmlStr = await that.updateRootInfo.call(that, this.result);
        // 创建图形并渲染展示
        await that.createNewDiagram(xmlStr);
        // 默认刷新流程配置信息
        await that.resetDefConfigData.call(that);
      };
    },
    /**
     * @description 更新根节点id、name
     * @param xmlStr 图形xml字符串
     * @return xml 图形字符串
     * */
    updateRootInfo(xmlStr) {
      const jsonStr = convert.xml2json(xmlStr, { spaces: 0 });
      let reBackXml = xmlStr;
      const jsonObj = JSON.parse(jsonStr);
      const setRootInfo = (elements, oldId, newId, name) => elements.map((el) => {
        if (el.attributes && el.attributes && el.attributes.id.indexOf(oldId) !== -1) {
          el.attributes.id && (el.attributes.id = el.attributes.id.replace(oldId, newId));
          el.attributes.name && (el.attributes.name = name);
          el.attributes.bpmnElement && el.attributes.bpmnElement.replace(oldId, newId);
          if (el.elements) {
            setRootInfo(el.elements, oldId, newId, name);
          }
          return el;
        }
      });
      if (jsonObj.elements && isArray(jsonObj.elements) && jsonObj.elements.length) {
        const attributes = jsonObj?.elements?.[0]?.attributes || null;
        if (attributes) {
          jsonObj.elements[0].attributes.targetNamespace = this.flowConfigData.category;
        }
        const elements = jsonObj?.elements?.[0]?.elements || null;
        if (elements && isArray(elements)) {
          const oldId = elements[0].attributes.id;
          const newId = this.configDataRootKey;
          const { name } = this.flowConfigData;
          jsonObj.elements[0].elements = setRootInfo(elements, oldId, newId, name);
          reBackXml = convert.json2xml(JSON.stringify(jsonObj), {});
        }
      }
      return reBackXml;
    },
    /**
     * @description 根据图形节点重置流程配置信息
     * */
    resetDefConfigData() {
      const elementRegistry = this.bpmnModeler.get('elementRegistry');
      const elementsIds = Object.keys(elementRegistry._elements).filter((id) => (id.indexOf('Activity') !== -1 || id.indexOf(this.configDataRootKey) !== -1));
      const defConfigData = {};
      elementsIds.map((id) => {
        defConfigData[id] = {};
      });
      this.defConfigData = defConfigData;
    },
    /* ------------------------------------------------ refs methods ------------------------------------------------------ */
    downloadProcessAsXml() {
      this.downloadProcess('xml');
    },
    downloadProcessAsBpmn() {
      this.downloadProcess('bpmn');
    },
    downloadProcessAsSvg() {
      this.downloadProcess('svg');
    },
    processSimulation() {
      this.simulationStatus = !this.simulationStatus;
      this.simulation && this.bpmnModeler.get('toggleMode').toggleMode();
    },
    processRedo() {
      this.bpmnModeler.get('commandStack').redo();
    },
    processUndo() {
      this.bpmnModeler.get('commandStack').undo();
    },
    processZoomIn(zoomStep = 0.1) {
      const newZoom = Math.floor(this.defaultZoom * 100 + zoomStep * 100) / 100;
      if (newZoom > 4) {
        throw new Error('[Process Designer Warn ]: The zoom ratio cannot be greater than 4');
      }
      this.defaultZoom = newZoom;
      this.bpmnModeler.get('canvas').zoom(this.defaultZoom);
    },
    processZoomOut(zoomStep = 0.1) {
      const newZoom = Math.floor(this.defaultZoom * 100 - zoomStep * 100) / 100;
      if (newZoom < 0.2) {
        throw new Error('[Process Designer Warn ]: The zoom ratio cannot be less than 0.2');
      }
      this.defaultZoom = newZoom;
      this.bpmnModeler.get('canvas').zoom(this.defaultZoom);
    },
    processZoomTo(newZoom = 1) {
      if (newZoom < 0.2) {
        throw new Error('[Process Designer Warn ]: The zoom ratio cannot be less than 0.2');
      }
      if (newZoom > 4) {
        throw new Error('[Process Designer Warn ]: The zoom ratio cannot be greater than 4');
      }
      this.defaultZoom = newZoom;
      this.bpmnModeler.get('canvas').zoom(newZoom);
    },
    processReZoom() {
      this.defaultZoom = 1;
      this.bpmnModeler.get('canvas').zoom('fit-viewport', 'auto');
    },
    processRestart() {
      this.recoverable = false;
      this.revocable = false;
      this.createNewDiagram(null).then(() => this.bpmnModeler.get('canvas').zoom(1, 'auto'));
    },
    elementsAlign(align) {
      const Align = this.bpmnModeler.get('alignElements');
      const Selection = this.bpmnModeler.get('selection');
      const SelectedElements = Selection.get();
      if (!SelectedElements || SelectedElements.length <= 1) {
        this.__Warning('请按住 Ctrl 键选择多个元素对齐');
        return;
      }
      this.$confirm('自动对齐可能造成图形变形，是否继续？', '警告', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(() => Align.trigger(SelectedElements, align));
    },
    previewProcessXML() {
      this.bpmnModeler.saveXML({ format: true }).then(({ xml }) => {
        this.previewResult = xml;
        this.previewType = 'xml';
        this.previewModelVisible = true;
      });
    },
    previewProcessJson() {
      this.bpmnModeler.saveXML({ format: true }).then(({ xml }) => {
        this.previewResult = convert.xml2json(xml, { spaces: 2 });
        this.previewType = 'json';
        this.previewModelVisible = true;
      });
    },
    previewConfigData() {
      this.$emit('preview-config-data');
    },
    // 获取bpmn xml detail
    getBpmnXml() {
      return this.bpmnModeler
        .saveXML({ format: true })
        .then((item) => item.xml)
        .catch((e) => false);
    },
    // 保存草稿
    async saveProcessJson() {
      function getDesc(name, id) {
        return (name || '') + '(' + id + ')'
      }
      let elementRegistry = this.bpmnModeler.get('elementRegistry');

      const validateFails = []
      const Rule1MessageArr = []

      const Rule2MessageArr = []

      const Rule3MessageArr = []

      // 校验流程图是否合法
      // 规则1：检测流程图中的元素是否均有incoming和outgoing（StartEvent可以只有outgoing，EndEvent可以只有incoming）
      elementRegistry.forEach(item => {
        if(!(item instanceof Label) && !(item instanceof Root) && !(item instanceof Connection)) {
          if(item.type == 'bpmn:StartEvent' && !item.outgoing.length) {
            validateFails.push(item)
            Rule1MessageArr.push(item.businessObject.name)
          }
          if(item.type == 'bpmn:EndEvent' && !item.incoming.length) {
            validateFails.push(item)
            Rule1MessageArr.push(item.businessObject.name)
          }
          if(item.type !== 'bpmn:StartEvent' && item.type !== 'bpmn:EndEvent') {
            if(!item.incoming.length || !item.outgoing.length) {
              validateFails.push(item)
              Rule1MessageArr.push(getDesc(item.businessObject.name, item.id))
            }
          }
        }
        // 规则2：检验是否存在有线条连接两个完全一样的元素
        if(item instanceof Connection) {
          if(item.target && item.source && item.target.id === item.source.id) {
            Rule2MessageArr.push(getDesc(item.target.businessObject.name, item.target.id))
          }
        }

        // 规则3：校验流程图是否存在包容网关配置了默认分支
        if(item instanceof Shape && item.type == "bpmn:InclusiveGateway" && item.businessObject.default) {
          console.log(item)
          const target = item.businessObject.default.targetRef
          Rule3MessageArr.push(`${item.id}->${getDesc(target.name, target.id)}`)
        }
      })

      // 规则4：并行网关的incoming不能来源于某个排他网关的outgoing
      // 规则5：包容和并行不能出现嵌套
      // TODO: 需要用图论算法解决
      if(Rule1MessageArr.length || Rule2MessageArr.length || Rule3MessageArr.length) {
        const rule1Message = `以下节点存在没有输入或者输出：${Rule1MessageArr.join('，')}；`
        const rule2Message = `以下节点存在自己连接自己：${Rule2MessageArr.join('，')}；`
        const rule3Message = `以下包容网关存在配置了默认分支：${Rule3MessageArr.join('，')}`

        const messageList = []
        if(Rule1MessageArr.length) {
          messageList.push(rule1Message)
        }
        if(Rule2MessageArr.length) {
          messageList.push(rule2Message)
        }
        if(Rule3MessageArr.length) {
          messageList.push(rule3Message)
        }
        const h = this.$createElement;
        this.$msgbox({
          title: '流程图校验失败',
          customClass: 'validate-fail',
          message: h('div', {
          }, messageList.map(item => h('p', null, item))),
          confirmButtonText: '确定',
        })
      } else {
        this.$emit('save-process-json', await this.getBpmnXml());
      }
    },
    // 发布流程
    async publicBpmnProcess() {
      this.$emit('publish-bpmn-process');
    },
    // 发布新版本流程
    async publicNewVersion() {
      const bpmnXml = await this.getBpmnXml();
      if (!bpmnXml) return;
      this.$emit('publish-new-process', bpmnXml);
    },
  },
};
</script>

<style lang="scss" scoped>
.my-process-designer {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  /*// 边框被 token-simulation 样式覆盖了*/
  ::v-deep .djs-palette {
    background: var(--palette-background-color);
    border: solid 1px var(--palette-border-color) !important;
    border-radius: 2px;
  }
  .my-process-designer__header {
    width: 100%;
    min-height: 36px;
    .el-button {
      text-align: center;
    }
    .el-button-group {
      margin: 4px;
    }
    .el-tooltip__popper {
      .el-button {
        width: 100%;
        text-align: left;
        padding-left: 8px;
        padding-right: 8px;
      }
      .el-button:hover {
        background: rgba(64, 158, 255, 0.8);
        color: #ffffff;
      }
    }
    .align {
      position: relative;
      i {
        &:after {
          content: "|";
          position: absolute;
          transform: rotate(90deg) translate(200%, 60%);
        }
      }
    }
    .align.align-left i {
      transform: rotate(90deg);
    }
    .align.align-right i {
      transform: rotate(-90deg);
    }
    .align.align-top i {
      transform: rotate(180deg);
    }
    .align.align-bottom i {
      transform: rotate(0deg);
    }
    .align.align-center i {
      transform: rotate(90deg);
      &:after {
        transform: rotate(90deg) translate(0, 60%);
      }
    }
    .align.align-middle i {
      transform: rotate(0deg);
      &:after {
        transform: rotate(90deg) translate(0, 60%);
      }
    }
  }
  .my-process-designer__container {
    display: inline-flex;
    width: 100%;
    flex: 1;
    .my-process-designer__canvas {
      flex: 1;
      height: 100%;
      position: relative;
      background: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImEiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTTAgMTBoNDBNMTAgMHY0ME0wIDIwaDQwTTIwIDB2NDBNMCAzMGg0ME0zMCAwdjQwIiBmaWxsPSJub25lIiBzdHJva2U9IiNlMGUwZTAiIG9wYWNpdHk9Ii4yIi8+PHBhdGggZD0iTTQwIDBIMHY0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZTBlMGUwIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2EpIi8+PC9zdmc+")
      repeat !important;
      ::v-deep div.toggle-mode {
        display: none;
      }
    }
    .my-process-designer__property-panel {
      height: 100%;
      overflow: scroll;
      overflow-y: auto;
      z-index: 10;
      * {
        box-sizing: border-box;
      }
    }
    ::v-deep svg {
      width: 100%;
      height: 100%;
      min-height: 100%;
      overflow: hidden;
    }
  }
}
</style>
