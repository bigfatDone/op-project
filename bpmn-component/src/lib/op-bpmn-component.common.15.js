((typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] = (typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] || []).push([[15],{

/***/ "2029":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js?{"cacheDirectory":"node_modules/.cache/vue-loader","cacheIdentifier":"51edeb7e-vue-loader-template"}!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/preference/PreferencePanel.vue?vue&type=template&id=9856fc10&scoped=true&
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('div',{staticClass:"process-panel__container"},[(_vm.showCollapse)?[_vm._t("controlTop")]:_vm._e(),_c('div',{staticClass:"process-panel__bar",on:{"click":function($event){_vm.showCollapse = !_vm.showCollapse}}},[_c('i',{class:['el-icon-caret-' + (_vm.showCollapse ? 'right' : 'left')]})]),_c('transition',{attrs:{"name":"fade"}},[_c('el-tabs',{directives:[{name:"show",rawName:"v-show",value:(_vm.showCollapse),expression:"showCollapse"}],attrs:{"type":"card"},on:{"tab-click":_vm.tabClick},model:{value:(_vm.activeName),callback:function ($$v) {_vm.activeName=$$v},expression:"activeName"}},[_c('el-tab-pane',{directives:[{name:"show",rawName:"v-show",value:(_vm.activeName === 'bpmn:Node'),expression:"activeName === 'bpmn:Node'"}],attrs:{"label":"节点配置","name":"bpmn:Node","disabled":""}},[_c('el-collapse',{style:({ width: ((this.width) + "px"), overflow: 'auto', paddingBottom: '200px' }),model:{value:(_vm.activeTab),callback:function ($$v) {_vm.activeTab=$$v},expression:"activeTab"}},[_c('el-collapse-item',{attrs:{"name":"base"}},[_c('div',{staticClass:"panel-tab__title",attrs:{"slot":"title"},slot:"title"},[_c('i',{staticClass:"el-icon-info"}),_vm._v("常规")]),_c('element-base-info',{attrs:{"id-edit-disabled":_vm.idEditDisabled,"business-object":_vm.elementBusinessObject,"type":_vm.elementType}})],1),(_vm.formVisible)?_c('el-collapse-item',{key:"form",attrs:{"name":"form"}},[_c('div',{staticClass:"panel-tab__title",attrs:{"slot":"title"},slot:"title"},[_c('i',{staticClass:"el-icon-s-order"}),_vm._v("节点表单 ")]),_c('flow-form-config',{attrs:{"title":"表单类型","bpmn-id":_vm.currentBpmnId,"id":_vm.elementId,"type":_vm.elementType,"form-type":"1","label-width":"90px"}})],1):_vm._e(),(_vm.elementType.indexOf('Task') !== -1)?_c('el-collapse-item',{key:"task",attrs:{"name":"task"}},[_c('div',{staticClass:"panel-tab__title",attrs:{"slot":"title"},slot:"title"},[_c('i',{staticClass:"el-icon-s-claim"}),_vm._v("节点审核人 ")]),_c('flow-node-user-config',{attrs:{"title":"节点审核人","id":_vm.elementId,"type":_vm.elementType,"bpmn-id":_vm.currentBpmnId}})],1):_vm._e(),_c('el-collapse-item',{key:"attribute",attrs:{"name":"attribute"}},[_c('div',{staticClass:"panel-tab__title",attrs:{"slot":"title"},slot:"title"},[_c('i',{staticClass:"el-icon-share"}),_vm._v("节点属性")]),_c('flow-node-attributes',{attrs:{"id":_vm.elementId,"type":_vm.elementType,"bpmn-id":_vm.currentBpmnId,"title":"节点属性"}})],1),_c('el-collapse-item',{key:"btn",attrs:{"name":"btn"}},[_c('div',{staticClass:"panel-tab__title",attrs:{"slot":"title"},slot:"title"},[_c('i',{staticClass:"el-icon-s-tools"}),_vm._v("节点按钮 ")]),_c('flow-node-button-list',{attrs:{"id":_vm.elementId,"type":_vm.elementType,"bpmn-id":_vm.currentBpmnId,"title":"节点按钮设置"}})],1)],1)],1),_c('el-tab-pane',{directives:[{name:"show",rawName:"v-show",value:(_vm.activeName === 'bpmn:Process'),expression:"activeName === 'bpmn:Process'"}],attrs:{"label":"全局配置","name":"bpmn:Process","disabled":""}},[_c('el-collapse',{style:({ width: ((this.width) + "px") }),model:{value:(_vm.activeRightTab),callback:function ($$v) {_vm.activeRightTab=$$v},expression:"activeRightTab"}},[_c('el-collapse-item',{attrs:{"name":"base"}},[_c('div',{staticClass:"panel-tab__title",attrs:{"slot":"title"},slot:"title"},[_c('i',{staticClass:"el-icon-info"}),_vm._v("常规")]),_c('element-base-info',{attrs:{"id-edit-disabled":_vm.idEditDisabled,"business-object":_vm.elementBusinessObject,"type":_vm.elementType}})],1),_c('el-collapse-item',{key:"form",attrs:{"name":"condition"}},[_c('div',{staticClass:"panel-tab__title",attrs:{"slot":"title"},slot:"title"},[_c('i',{staticClass:"el-icon-s-order"}),_vm._v("全局表单 ")]),_c('flow-form-config',{attrs:{"id":_vm.elementId,"type":_vm.elementType,"bpmn-id":_vm.currentBpmnId,"title":"全局表单","form-type":"1","label-width":"90px"}})],1)],1)],1)],1)],1)],2)}
var staticRenderFns = []


// CONCATENATED MODULE: ./src/components/preference/PreferencePanel.vue?vue&type=template&id=9856fc10&scoped=true&

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.array.iterator.js
var es_array_iterator = __webpack_require__("9531");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.object.to-string.js
var es_object_to_string = __webpack_require__("ef1f");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.promise.js
var es_promise = __webpack_require__("26d3");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.string.iterator.js
var es_string_iterator = __webpack_require__("f3b8");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/web.dom-collections.iterator.js
var web_dom_collections_iterator = __webpack_require__("918c");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.number.constructor.js
var es_number_constructor = __webpack_require__("e94e");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.function.name.js
var es_function_name = __webpack_require__("868d");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.array.find.js
var es_array_find = __webpack_require__("841a");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.regexp.exec.js
var es_regexp_exec = __webpack_require__("2aa5");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.string.split.js
var es_string_split = __webpack_require__("62c8");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.json.stringify.js
var es_json_stringify = __webpack_require__("d331b");

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--13-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/thread-loader/dist/cjs.js!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/babel-loader/lib!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/preference/PreferencePanel.vue?vue&type=script&lang=js&












//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
var ElementBaseInfo = function ElementBaseInfo() {
  return __webpack_require__.e(/* import() */ 32).then(__webpack_require__.bind(null, "39f1"));
};

var FlowFormConfig = function FlowFormConfig() {
  return __webpack_require__.e(/* import() */ 24).then(__webpack_require__.bind(null, "31db"));
};

var FlowNodeUserConfig = function FlowNodeUserConfig() {
  return __webpack_require__.e(/* import() */ 21).then(__webpack_require__.bind(null, "872f"));
};

var FlowNodeAttributes = function FlowNodeAttributes() {
  return __webpack_require__.e(/* import() */ 25).then(__webpack_require__.bind(null, "53d7"));
};

var FlowNodeButtonList = function FlowNodeButtonList() {
  return __webpack_require__.e(/* import() */ 13).then(__webpack_require__.bind(null, "25e0"));
};

/* harmony default export */ var PreferencePanelvue_type_script_lang_js_ = ({
  name: 'MyPreferencePanel',
  components: {
    FlowFormConfig: FlowFormConfig,
    FlowNodeUserConfig: FlowNodeUserConfig,
    ElementBaseInfo: ElementBaseInfo,
    FlowNodeAttributes: FlowNodeAttributes,
    FlowNodeButtonList: FlowNodeButtonList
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
  provide: function provide() {
    return {
      prefix: this.prefix,
      width: this.width
    };
  },
  data: function data() {
    return {
      activeName: 'bpmn:Process',
      activeTab: ['base', 'form', 'task'],
      activeRightTab: 'base',
      elementId: '',
      elementType: '',
      currentBpmnId: '',
      elementBusinessObject: {},
      // 元素 businessObject 镜像，提供给需要做判断的组件使用
      conditionFormVisible: false,
      // 流转条件设置
      formVisible: false,
      // 表单配置
      showCollapse: true
    };
  },
  watch: {
    elementId: {
      immediate: true,
      handler: function handler() {
        this.activeTab = 'base';
      },
      deep: true
    },
    configData: {
      immediate: true,
      handler: function handler(val) {
        if (val && val.id) {
          this.currentBpmnId = val.modelKey;
        }

        val && this.initModels(val);
      },
      deep: true
    }
  },
  methods: {
    initModels: function initModels() {
      var _this = this;

      var configData = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : null;

      // 初始化 modeler 以及其他 moddle
      if (!this.bpmnModeler) {
        // 避免加载时 流程图 并未加载完成
        this.timer = setTimeout(function () {
          return _this.initModels(configData);
        }, 10);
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
          configData: configData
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
          configData: configData
        };
      }

      this.getActiveElement();
    },
    getActiveElement: function getActiveElement() {
      var _this2 = this;

      // 初始第一个选中元素 bpmn:Process
      // this.initFormOnChanged(null);
      this.bpmnModeler.on('import.done', function (e) {
        _this2.initFormOnChanged(null);
      }); // 监听选择事件，修改当前激活的元素以及表单

      this.bpmnModeler.on('selection.changed', function (_ref) {
        var newSelection = _ref.newSelection;

        _this2.initFormOnChanged(newSelection[0] || null);
      });
      this.bpmnModeler.on('element.changed', function (_ref2) {
        var element = _ref2.element;

        // 保证 修改 "默认流转路径" 类似需要修改多个元素的事件发生的时候，更新表单的元素与原选中元素不一致。
        if (element && element.id === _this2.elementId) {
          _this2.initFormOnChanged(element);
        }
      });
    },
    // tab 切换
    tabClick: function tabClick(_ref3) {
      var name = _ref3.name;

      if (name === 'bpmn:Process') {
        this.elementId = this.bpmnElement.id;
        this.elementType = 'Process';
      }
    },
    // 初始化数据
    initFormOnChanged: function initFormOnChanged(element) {
      var _this3 = this;

      var activatedElement = element;

      if (!activatedElement) {
        var _window$bpmnInstances;

        activatedElement = (_window$bpmnInstances = window.bpmnInstances.elementRegistry.find(function (el) {
          return el.type === 'bpmn:Process';
        })) !== null && _window$bpmnInstances !== void 0 ? _window$bpmnInstances : window.bpmnInstances.elementRegistry.find(function (el) {
          return el.type === 'bpmn:Collaboration';
        });
      }

      if (!activatedElement) return;

      if (activatedElement.businessObject.$type) {
        this.$nextTick(function () {
          _this3.activeName = activatedElement.businessObject.$type === 'bpmn:UserTask' ? 'bpmn:Node' : 'bpmn:Process';
        });
      } // console.log(`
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
      this.conditionFormVisible = !!(this.elementType === 'SequenceFlow' && activatedElement.source && activatedElement.source.type.indexOf('StartEvent') === -1);
      this.formVisible = this.elementType === 'UserTask' || this.elementType === 'StartEvent';
    },
    beforeDestroy: function beforeDestroy() {
      window.bpmnInstances = null;
    }
  }
});
// CONCATENATED MODULE: ./src/components/preference/PreferencePanel.vue?vue&type=script&lang=js&
 /* harmony default export */ var preference_PreferencePanelvue_type_script_lang_js_ = (PreferencePanelvue_type_script_lang_js_); 
// EXTERNAL MODULE: ./src/components/preference/PreferencePanel.vue?vue&type=style&index=0&id=9856fc10&lang=scss&scoped=true&
var PreferencePanelvue_type_style_index_0_id_9856fc10_lang_scss_scoped_true_ = __webpack_require__("3ebf");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/runtime/componentNormalizer.js
var componentNormalizer = __webpack_require__("2be6");

// CONCATENATED MODULE: ./src/components/preference/PreferencePanel.vue






/* normalize component */

var component = Object(componentNormalizer["a" /* default */])(
  preference_PreferencePanelvue_type_script_lang_js_,
  render,
  staticRenderFns,
  false,
  null,
  "9856fc10",
  null
  
)

/* harmony default export */ var PreferencePanel = __webpack_exports__["default"] = (component.exports);

/***/ }),

/***/ "3ebf":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_PreferencePanel_vue_vue_type_style_index_0_id_9856fc10_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("4a24");
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_PreferencePanel_vue_vue_type_style_index_0_id_9856fc10_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_PreferencePanel_vue_vue_type_style_index_0_id_9856fc10_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0__);
/* unused harmony reexport * */


/***/ }),

/***/ "4a24":
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin

/***/ }),

/***/ "5ba0":
/***/ (function(module, exports, __webpack_require__) {

var uncurryThis = __webpack_require__("70b7");

// `thisNumberValue` abstract operation
// https://tc39.es/ecma262/#sec-thisnumbervalue
module.exports = uncurryThis(1.0.valueOf);


/***/ }),

/***/ "61ad":
/***/ (function(module, exports, __webpack_require__) {

var uncurryThis = __webpack_require__("70b7");
var requireObjectCoercible = __webpack_require__("730c");
var toString = __webpack_require__("2a3e");
var whitespaces = __webpack_require__("fbf7");

var replace = uncurryThis(''.replace);
var whitespace = '[' + whitespaces + ']';
var ltrim = RegExp('^' + whitespace + whitespace + '*');
var rtrim = RegExp(whitespace + whitespace + '*$');

// `String.prototype.{ trim, trimStart, trimEnd, trimLeft, trimRight }` methods implementation
var createMethod = function (TYPE) {
  return function ($this) {
    var string = toString(requireObjectCoercible($this));
    if (TYPE & 1) string = replace(string, ltrim, '');
    if (TYPE & 2) string = replace(string, rtrim, '');
    return string;
  };
};

module.exports = {
  // `String.prototype.{ trimLeft, trimStart }` methods
  // https://tc39.es/ecma262/#sec-string.prototype.trimstart
  start: createMethod(1),
  // `String.prototype.{ trimRight, trimEnd }` methods
  // https://tc39.es/ecma262/#sec-string.prototype.trimend
  end: createMethod(2),
  // `String.prototype.trim` method
  // https://tc39.es/ecma262/#sec-string.prototype.trim
  trim: createMethod(3)
};


/***/ }),

/***/ "62c8":
/***/ (function(module, exports, __webpack_require__) {

"use strict";

var apply = __webpack_require__("d54f");
var call = __webpack_require__("b546");
var uncurryThis = __webpack_require__("70b7");
var fixRegExpWellKnownSymbolLogic = __webpack_require__("95b2");
var isRegExp = __webpack_require__("8e5d");
var anObject = __webpack_require__("157c");
var requireObjectCoercible = __webpack_require__("730c");
var speciesConstructor = __webpack_require__("433a");
var advanceStringIndex = __webpack_require__("e3f6");
var toLength = __webpack_require__("b495");
var toString = __webpack_require__("2a3e");
var getMethod = __webpack_require__("60de");
var arraySlice = __webpack_require__("de02");
var callRegExpExec = __webpack_require__("df8c");
var regexpExec = __webpack_require__("42c5");
var stickyHelpers = __webpack_require__("2f6a");
var fails = __webpack_require__("72df");

var UNSUPPORTED_Y = stickyHelpers.UNSUPPORTED_Y;
var MAX_UINT32 = 0xFFFFFFFF;
var min = Math.min;
var $push = [].push;
var exec = uncurryThis(/./.exec);
var push = uncurryThis($push);
var stringSlice = uncurryThis(''.slice);

// Chrome 51 has a buggy "split" implementation when RegExp#exec !== nativeExec
// Weex JS has frozen built-in prototypes, so use try / catch wrapper
var SPLIT_WORKS_WITH_OVERWRITTEN_EXEC = !fails(function () {
  // eslint-disable-next-line regexp/no-empty-group -- required for testing
  var re = /(?:)/;
  var originalExec = re.exec;
  re.exec = function () { return originalExec.apply(this, arguments); };
  var result = 'ab'.split(re);
  return result.length !== 2 || result[0] !== 'a' || result[1] !== 'b';
});

// @@split logic
fixRegExpWellKnownSymbolLogic('split', function (SPLIT, nativeSplit, maybeCallNative) {
  var internalSplit;
  if (
    'abbc'.split(/(b)*/)[1] == 'c' ||
    // eslint-disable-next-line regexp/no-empty-group -- required for testing
    'test'.split(/(?:)/, -1).length != 4 ||
    'ab'.split(/(?:ab)*/).length != 2 ||
    '.'.split(/(.?)(.?)/).length != 4 ||
    // eslint-disable-next-line regexp/no-empty-capturing-group, regexp/no-empty-group -- required for testing
    '.'.split(/()()/).length > 1 ||
    ''.split(/.?/).length
  ) {
    // based on es5-shim implementation, need to rework it
    internalSplit = function (separator, limit) {
      var string = toString(requireObjectCoercible(this));
      var lim = limit === undefined ? MAX_UINT32 : limit >>> 0;
      if (lim === 0) return [];
      if (separator === undefined) return [string];
      // If `separator` is not a regex, use native split
      if (!isRegExp(separator)) {
        return call(nativeSplit, string, separator, lim);
      }
      var output = [];
      var flags = (separator.ignoreCase ? 'i' : '') +
                  (separator.multiline ? 'm' : '') +
                  (separator.unicode ? 'u' : '') +
                  (separator.sticky ? 'y' : '');
      var lastLastIndex = 0;
      // Make `global` and avoid `lastIndex` issues by working with a copy
      var separatorCopy = new RegExp(separator.source, flags + 'g');
      var match, lastIndex, lastLength;
      while (match = call(regexpExec, separatorCopy, string)) {
        lastIndex = separatorCopy.lastIndex;
        if (lastIndex > lastLastIndex) {
          push(output, stringSlice(string, lastLastIndex, match.index));
          if (match.length > 1 && match.index < string.length) apply($push, output, arraySlice(match, 1));
          lastLength = match[0].length;
          lastLastIndex = lastIndex;
          if (output.length >= lim) break;
        }
        if (separatorCopy.lastIndex === match.index) separatorCopy.lastIndex++; // Avoid an infinite loop
      }
      if (lastLastIndex === string.length) {
        if (lastLength || !exec(separatorCopy, '')) push(output, '');
      } else push(output, stringSlice(string, lastLastIndex));
      return output.length > lim ? arraySlice(output, 0, lim) : output;
    };
  // Chakra, V8
  } else if ('0'.split(undefined, 0).length) {
    internalSplit = function (separator, limit) {
      return separator === undefined && limit === 0 ? [] : call(nativeSplit, this, separator, limit);
    };
  } else internalSplit = nativeSplit;

  return [
    // `String.prototype.split` method
    // https://tc39.es/ecma262/#sec-string.prototype.split
    function split(separator, limit) {
      var O = requireObjectCoercible(this);
      var splitter = separator == undefined ? undefined : getMethod(separator, SPLIT);
      return splitter
        ? call(splitter, separator, O, limit)
        : call(internalSplit, toString(O), separator, limit);
    },
    // `RegExp.prototype[@@split]` method
    // https://tc39.es/ecma262/#sec-regexp.prototype-@@split
    //
    // NOTE: This cannot be properly polyfilled in engines that don't support
    // the 'y' flag.
    function (string, limit) {
      var rx = anObject(this);
      var S = toString(string);
      var res = maybeCallNative(internalSplit, rx, S, limit, internalSplit !== nativeSplit);

      if (res.done) return res.value;

      var C = speciesConstructor(rx, RegExp);

      var unicodeMatching = rx.unicode;
      var flags = (rx.ignoreCase ? 'i' : '') +
                  (rx.multiline ? 'm' : '') +
                  (rx.unicode ? 'u' : '') +
                  (UNSUPPORTED_Y ? 'g' : 'y');

      // ^(? + rx + ) is needed, in combination with some S slicing, to
      // simulate the 'y' flag.
      var splitter = new C(UNSUPPORTED_Y ? '^(?:' + rx.source + ')' : rx, flags);
      var lim = limit === undefined ? MAX_UINT32 : limit >>> 0;
      if (lim === 0) return [];
      if (S.length === 0) return callRegExpExec(splitter, S) === null ? [S] : [];
      var p = 0;
      var q = 0;
      var A = [];
      while (q < S.length) {
        splitter.lastIndex = UNSUPPORTED_Y ? 0 : q;
        var z = callRegExpExec(splitter, UNSUPPORTED_Y ? stringSlice(S, q) : S);
        var e;
        if (
          z === null ||
          (e = min(toLength(splitter.lastIndex + (UNSUPPORTED_Y ? q : 0)), S.length)) === p
        ) {
          q = advanceStringIndex(S, q, unicodeMatching);
        } else {
          push(A, stringSlice(S, p, q));
          if (A.length === lim) return A;
          for (var i = 1; i <= z.length - 1; i++) {
            push(A, z[i]);
            if (A.length === lim) return A;
          }
          q = p = e;
        }
      }
      push(A, stringSlice(S, p));
      return A;
    }
  ];
}, !SPLIT_WORKS_WITH_OVERWRITTEN_EXEC, UNSUPPORTED_Y);


/***/ }),

/***/ "841a":
/***/ (function(module, exports, __webpack_require__) {

"use strict";

var $ = __webpack_require__("6b1d");
var $find = __webpack_require__("d054").find;
var addToUnscopables = __webpack_require__("ed2b");

var FIND = 'find';
var SKIPS_HOLES = true;

// Shouldn't skip holes
if (FIND in []) Array(1)[FIND](function () { SKIPS_HOLES = false; });

// `Array.prototype.find` method
// https://tc39.es/ecma262/#sec-array.prototype.find
$({ target: 'Array', proto: true, forced: SKIPS_HOLES }, {
  find: function find(callbackfn /* , that = undefined */) {
    return $find(this, callbackfn, arguments.length > 1 ? arguments[1] : undefined);
  }
});

// https://tc39.es/ecma262/#sec-array.prototype-@@unscopables
addToUnscopables(FIND);


/***/ }),

/***/ "8e5d":
/***/ (function(module, exports, __webpack_require__) {

var isObject = __webpack_require__("7526");
var classof = __webpack_require__("6a61");
var wellKnownSymbol = __webpack_require__("7d53");

var MATCH = wellKnownSymbol('match');

// `IsRegExp` abstract operation
// https://tc39.es/ecma262/#sec-isregexp
module.exports = function (it) {
  var isRegExp;
  return isObject(it) && ((isRegExp = it[MATCH]) !== undefined ? !!isRegExp : classof(it) == 'RegExp');
};


/***/ }),

/***/ "8fa9":
/***/ (function(module, exports, __webpack_require__) {

var isCallable = __webpack_require__("3ce8");
var isObject = __webpack_require__("7526");
var setPrototypeOf = __webpack_require__("c1a2");

// makes subclassing work correct for wrapped built-ins
module.exports = function ($this, dummy, Wrapper) {
  var NewTarget, NewTargetPrototype;
  if (
    // it can work only with native `setPrototypeOf`
    setPrototypeOf &&
    // we haven't completely correct pre-ES6 way for getting `new.target`, so use this
    isCallable(NewTarget = dummy.constructor) &&
    NewTarget !== Wrapper &&
    isObject(NewTargetPrototype = NewTarget.prototype) &&
    NewTargetPrototype !== Wrapper.prototype
  ) setPrototypeOf($this, NewTargetPrototype);
  return $this;
};


/***/ }),

/***/ "e94e":
/***/ (function(module, exports, __webpack_require__) {

"use strict";

var DESCRIPTORS = __webpack_require__("d4cb");
var global = __webpack_require__("f498");
var uncurryThis = __webpack_require__("70b7");
var isForced = __webpack_require__("ebac");
var redefine = __webpack_require__("b8ba");
var hasOwn = __webpack_require__("7a25");
var inheritIfRequired = __webpack_require__("8fa9");
var isPrototypeOf = __webpack_require__("fb9b");
var isSymbol = __webpack_require__("cfd1");
var toPrimitive = __webpack_require__("083f");
var fails = __webpack_require__("72df");
var getOwnPropertyNames = __webpack_require__("65d0").f;
var getOwnPropertyDescriptor = __webpack_require__("185a").f;
var defineProperty = __webpack_require__("abdf").f;
var thisNumberValue = __webpack_require__("5ba0");
var trim = __webpack_require__("61ad").trim;

var NUMBER = 'Number';
var NativeNumber = global[NUMBER];
var NumberPrototype = NativeNumber.prototype;
var TypeError = global.TypeError;
var arraySlice = uncurryThis(''.slice);
var charCodeAt = uncurryThis(''.charCodeAt);

// `ToNumeric` abstract operation
// https://tc39.es/ecma262/#sec-tonumeric
var toNumeric = function (value) {
  var primValue = toPrimitive(value, 'number');
  return typeof primValue == 'bigint' ? primValue : toNumber(primValue);
};

// `ToNumber` abstract operation
// https://tc39.es/ecma262/#sec-tonumber
var toNumber = function (argument) {
  var it = toPrimitive(argument, 'number');
  var first, third, radix, maxCode, digits, length, index, code;
  if (isSymbol(it)) throw TypeError('Cannot convert a Symbol value to a number');
  if (typeof it == 'string' && it.length > 2) {
    it = trim(it);
    first = charCodeAt(it, 0);
    if (first === 43 || first === 45) {
      third = charCodeAt(it, 2);
      if (third === 88 || third === 120) return NaN; // Number('+0x1') should be NaN, old V8 fix
    } else if (first === 48) {
      switch (charCodeAt(it, 1)) {
        case 66: case 98: radix = 2; maxCode = 49; break; // fast equal of /^0b[01]+$/i
        case 79: case 111: radix = 8; maxCode = 55; break; // fast equal of /^0o[0-7]+$/i
        default: return +it;
      }
      digits = arraySlice(it, 2);
      length = digits.length;
      for (index = 0; index < length; index++) {
        code = charCodeAt(digits, index);
        // parseInt parses a string to a first unavailable symbol
        // but ToNumber should return NaN if a string contains unavailable symbols
        if (code < 48 || code > maxCode) return NaN;
      } return parseInt(digits, radix);
    }
  } return +it;
};

// `Number` constructor
// https://tc39.es/ecma262/#sec-number-constructor
if (isForced(NUMBER, !NativeNumber(' 0o1') || !NativeNumber('0b1') || NativeNumber('+0x1'))) {
  var NumberWrapper = function Number(value) {
    var n = arguments.length < 1 ? 0 : NativeNumber(toNumeric(value));
    var dummy = this;
    // check on 1..constructor(foo) case
    return isPrototypeOf(NumberPrototype, dummy) && fails(function () { thisNumberValue(dummy); })
      ? inheritIfRequired(Object(n), dummy, NumberWrapper) : n;
  };
  for (var keys = DESCRIPTORS ? getOwnPropertyNames(NativeNumber) : (
    // ES3:
    'MAX_VALUE,MIN_VALUE,NaN,NEGATIVE_INFINITY,POSITIVE_INFINITY,' +
    // ES2015 (in case, if modules with ES2015 Number statics required before):
    'EPSILON,MAX_SAFE_INTEGER,MIN_SAFE_INTEGER,isFinite,isInteger,isNaN,isSafeInteger,parseFloat,parseInt,' +
    // ESNext
    'fromString,range'
  ).split(','), j = 0, key; keys.length > j; j++) {
    if (hasOwn(NativeNumber, key = keys[j]) && !hasOwn(NumberWrapper, key)) {
      defineProperty(NumberWrapper, key, getOwnPropertyDescriptor(NativeNumber, key));
    }
  }
  NumberWrapper.prototype = NumberPrototype;
  NumberPrototype.constructor = NumberWrapper;
  redefine(global, NUMBER, NumberWrapper);
}


/***/ }),

/***/ "fbf7":
/***/ (function(module, exports) {

// a string of all valid unicode whitespaces
module.exports = '\u0009\u000A\u000B\u000C\u000D\u0020\u00A0\u1680\u2000\u2001\u2002' +
  '\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200A\u202F\u205F\u3000\u2028\u2029\uFEFF';


/***/ })

}]);