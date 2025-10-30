((typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] = (typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] || []).push([[25],{

/***/ "288a":
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin

/***/ }),

/***/ "49f1":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowNodeAttributes_vue_vue_type_style_index_0_id_f86c7334_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("288a");
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowNodeAttributes_vue_vue_type_style_index_0_id_f86c7334_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowNodeAttributes_vue_vue_type_style_index_0_id_f86c7334_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0__);
/* unused harmony reexport * */


/***/ }),

/***/ "53d7":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js?{"cacheDirectory":"node_modules/.cache/vue-loader","cacheIdentifier":"51edeb7e-vue-loader-template"}!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/preference/node-attributes/FlowNodeAttributes.vue?vue&type=template&id=f86c7334&scoped=true&
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('div',[_c('div',{staticClass:"form-inline"},[_c('el-tooltip',{staticClass:"item",attrs:{"effect":"dark","content":"不为空时只能驳回到此节点(设置的节点必须是可支持驳回的，不支持驳回的话，后台会自动过滤)","placement":"left"}},[_c('div',{staticClass:"control-label left-label"},[_c('i',{staticClass:"el-icon-warning"}),_vm._v("驳回节点:")])]),_c('el-select',{staticStyle:{"width":"240px !important"},attrs:{"multiple":"","filterable":"","allow-create":"","default-first-option":"","placeholder":"请选择驳回节点"},on:{"change":_vm.onSelect},model:{value:(_vm.properties.backNode),callback:function ($$v) {_vm.$set(_vm.properties, "backNode", $$v)},expression:"properties.backNode"}},_vm._l((_vm.elements),function(item){return _c('el-option',{key:item.id,attrs:{"label":item.name,"value":item.id}})}),1)],1)])}
var staticRenderFns = []


// CONCATENATED MODULE: ./src/components/preference/node-attributes/FlowNodeAttributes.vue?vue&type=template&id=f86c7334&scoped=true&

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.function.name.js
var es_function_name = __webpack_require__("868d");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.array.filter.js
var es_array_filter = __webpack_require__("2d6d");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.object.to-string.js
var es_object_to_string = __webpack_require__("ef1f");

// EXTERNAL MODULE: ./src/helper/eventBus.js
var eventBus = __webpack_require__("6e6e");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/lodash/merge.js
var merge = __webpack_require__("1fcb");
var merge_default = /*#__PURE__*/__webpack_require__.n(merge);

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--13-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/thread-loader/dist/cjs.js!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/babel-loader/lib!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/preference/node-attributes/FlowNodeAttributes.vue?vue&type=script&lang=js&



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


/* harmony default export */ var FlowNodeAttributesvue_type_script_lang_js_ = ({
  name: 'FlowNodeAttributes',
  props: {
    id: String,
    title: String,
    type: String,
    bpmnId: String
  },
  watch: {
    id: {
      immediate: true,
      handler: function handler(val) {
        if (val && val.length) {
          this.elementId = val;
          this.bpmnElement = window.bpmnInstances.bpmnElement;
          this.resetTaskForm();
        }
      }
    },
    bpmnId: {
      handler: function handler(val) {
        this.bpmnElement = window.bpmnInstances.bpmnElement;

        if (val && val.length) {
          this.resetTaskForm();
        }
      },
      deep: true
    }
  },
  data: function data() {
    return {
      configData: null,
      elementId: null,
      elements: [],
      value: '',
      //帮助内容
      properties: {
        backNode: ''
      }
    };
  },
  methods: {
    resetTaskForm: function resetTaskForm() {
      this.initElements();
      this.configData = window.bpmnInstances.configData;

      if (this.elementId && this.configData.defConfigData && this.configData.defConfigData[this.elementId]) {
        this.properties = this.configData.defConfigData[this.elementId]['properties'] || {
          backNode: ''
        };
      }
    },
    onSelect: function onSelect() {
      this.configData.defConfigData[this.elementId] = merge_default()(this.configData.defConfigData[this.elementId], {
        properties: this.properties
      });
      eventBus["a" /* EventBus */].$emit('on:config-update', this.configData);
    },
    initElements: function initElements() {
      var _elements = window.bpmnInstances.elementRegistry._elements;
      var elements = [];

      for (var handlerElement in _elements) {
        elements.push({
          id: _elements[handlerElement].element.id,
          type: _elements[handlerElement].element.type,
          name: _elements[handlerElement].element.businessObject.name
        });
      }

      this.elements = elements.filter(function (item) {
        return item.type.indexOf('UserTask') != -1;
      });
    }
  },
  mounted: function mounted() {}
});
// CONCATENATED MODULE: ./src/components/preference/node-attributes/FlowNodeAttributes.vue?vue&type=script&lang=js&
 /* harmony default export */ var node_attributes_FlowNodeAttributesvue_type_script_lang_js_ = (FlowNodeAttributesvue_type_script_lang_js_); 
// EXTERNAL MODULE: ./src/components/preference/node-attributes/FlowNodeAttributes.vue?vue&type=style&index=0&id=f86c7334&lang=scss&scoped=true&
var FlowNodeAttributesvue_type_style_index_0_id_f86c7334_lang_scss_scoped_true_ = __webpack_require__("49f1");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/runtime/componentNormalizer.js
var componentNormalizer = __webpack_require__("2be6");

// CONCATENATED MODULE: ./src/components/preference/node-attributes/FlowNodeAttributes.vue






/* normalize component */

var component = Object(componentNormalizer["a" /* default */])(
  node_attributes_FlowNodeAttributesvue_type_script_lang_js_,
  render,
  staticRenderFns,
  false,
  null,
  "f86c7334",
  null
  
)

/* harmony default export */ var FlowNodeAttributes = __webpack_exports__["default"] = (component.exports);

/***/ })

}]);