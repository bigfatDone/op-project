((typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] = (typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] || []).push([[30],{

/***/ "537e":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js?{"cacheDirectory":"node_modules/.cache/vue-loader","cacheIdentifier":"51edeb7e-vue-loader-template"}!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/staff/selector/FlowVarSelector.vue?vue&type=template&id=df2de54e&scoped=true&
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('div',{staticStyle:{"display":"inline-block"}},[(_vm.type != '2')?_c('el-popover',{attrs:{"placement":"bottom-start"},model:{value:(_vm.visible),callback:function ($$v) {_vm.visible=$$v},expression:"visible"}},[(_vm.visible)?_c('ht-tree',{staticStyle:{"max-height":"400px","width":"300px","overflow":"auto"},attrs:{"data":_vm.data,"node-key":"id","expand-on-click-node":false,"props":_vm.defaultProps,"support-filter":"","default-expand-all":""},on:{"node-click":_vm.handleNodeClick}}):_vm._e(),_c('el-button',{attrs:{"slot":"reference"},slot:"reference"},[_vm._v("选择变量")])],1):_vm._e(),(_vm.type == '2')?_c('ht-tree',{staticStyle:{"height":"100%","width":"300px","overflow":"auto"},attrs:{"data":_vm.data,"node-key":"id","expand-on-click-node":false,"props":_vm.defaultProps,"support-filter":"","default-expand-all":""},on:{"node-click":_vm.handleNodeClick}}):_vm._e()],1)}
var staticRenderFns = []


// CONCATENATED MODULE: ./src/components/staff/selector/FlowVarSelector.vue?vue&type=template&id=df2de54e&scoped=true&

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/@babel/runtime/helpers/esm/createForOfIteratorHelper.js
var createForOfIteratorHelper = __webpack_require__("da1e");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.function.name.js
var es_function_name = __webpack_require__("868d");

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--13-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/thread-loader/dist/cjs.js!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/babel-loader/lib!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/staff/selector/FlowVarSelector.vue?vue&type=script&lang=js&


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
/* harmony default export */ var FlowVarSelectorvue_type_script_lang_js_ = ({
  props: ['defId', 'nodeId', 'type', 'value'],
  //type 1，流程其它设置，2，流程人员规则设置
  components: {},
  data: function data() {
    return {
      visible: false,
      dialogVisible: false,
      data: [],
      defaultProps: {
        children: 'children',
        label: 'desc'
      },
      thisDefId: ''
    };
  },
  methods: {
    handleNodeClick: function handleNodeClick(selection, node, nodeCompent) {
      if (selection && selection.children && selection.children.length > 0) {
        return;
      }

      this.visible = false;
      this.handleValue(node, selection);
      this.$emit('node-click', selection, node);
    },
    handleValue: function handleValue(node, selection) {
      var keyStr = node.data.name;
      var parentNode = node.parent;
      var boDefAlias = parentNode.data.boDefAlias;
      var typeMoth = node.data.dataType == 'number' ? '.getInt()' : '.getString';

      if (node.data.nodeType != 'var') {
        while (parentNode && !boDefAlias) {
          var pParentNode = parentNode.parent;

          if (!pParentNode) {
            break;
          }

          boDefAlias = pParentNode.data.boDefAlias;
        }
      } // 子表情况做提示


      if (node.data.nodeType == 'sub') {
        keyStr = boDefAlias + ".getSubByKey('" + node.data.name + "') /* 获取子表,return List<BoData> */";
      } // 主表bo
      else if (parentNode.data.nodeType == 'main') {
        if (this.type == '1') {
          keyStr = boDefAlias + '.' + node.data.name;
        } else if (this.type == '2') {
          keyStr = boDefAlias + '.' + node.data.name;
        } else {
          keyStr = boDefAlias + typeMoth + '("' + node.data.name + '") /*数据类型：' + node.data.dataType + '*/';
        }
      } else if (parentNode.nodeType == 'sub') {
        var mainTableName = boDefAlias;
        keyStr = mainTableName + '.getSubByKey("' + parentNode.name + '") /*获取子表数据 ，返回数据：return List<BoData> 。子表字段：' + node.name + ', 请根据实际情况处理子表数据的获取*/';
      } else if (node.data.nodeType == 'var') {
        keyStr = node.data.name;
      }

      if (this.type == '1') {
        keyStr = '{' + node.data.desc + ':' + keyStr + '}';
      }

      node.data.pathValue = keyStr;
      selection.pathValue = keyStr;
      this.$emit('input', keyStr);
    }
  },
  created: function created() {
    var this_ = this;
    this.thisDefId = this.defId; // if (!this.thisDefId && this.defConfigData && this.defConfigData.initData) {
    //   this.thisDefId = this.defConfigData.initData.bpmDefinition.defId;
    // }

    this.$request.post('/assp-portal-eureka/flow/node/v1/varTree', {
      defId: this.thisDefId,
      nodeId: this.nodeId,
      includeBpmConstants: true,
      removeSub: true
    }).then(function (response) {
      if (this_.type == '1') {
        var _iterator = Object(createForOfIteratorHelper["a" /* default */])(response.data),
            _step;

        try {
          for (_iterator.s(); !(_step = _iterator.n()).done;) {
            var d = _step.value;

            if (d.desc == '流程变量' && d.nodeType == 'root') {
              d.children.push({
                desc: '流程标题',
                name: 'title',
                nodeType: 'var'
              });
              d.children.push({
                desc: '发起时间',
                name: 'startDate',
                nodeType: 'var'
              });
            }
          }
        } catch (err) {
          _iterator.e(err);
        } finally {
          _iterator.f();
        }
      }

      this_.data = response.data;
    });
  }
});
// CONCATENATED MODULE: ./src/components/staff/selector/FlowVarSelector.vue?vue&type=script&lang=js&
 /* harmony default export */ var selector_FlowVarSelectorvue_type_script_lang_js_ = (FlowVarSelectorvue_type_script_lang_js_); 
// EXTERNAL MODULE: ./src/components/staff/selector/FlowVarSelector.vue?vue&type=style&index=0&id=df2de54e&scoped=true&lang=css&
var FlowVarSelectorvue_type_style_index_0_id_df2de54e_scoped_true_lang_css_ = __webpack_require__("d67c");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/runtime/componentNormalizer.js
var componentNormalizer = __webpack_require__("2be6");

// CONCATENATED MODULE: ./src/components/staff/selector/FlowVarSelector.vue






/* normalize component */

var component = Object(componentNormalizer["a" /* default */])(
  selector_FlowVarSelectorvue_type_script_lang_js_,
  render,
  staticRenderFns,
  false,
  null,
  "df2de54e",
  null
  
)

/* harmony default export */ var FlowVarSelector = __webpack_exports__["default"] = (component.exports);

/***/ }),

/***/ "d67c":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowVarSelector_vue_vue_type_style_index_0_id_df2de54e_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("e782");
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowVarSelector_vue_vue_type_style_index_0_id_df2de54e_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowVarSelector_vue_vue_type_style_index_0_id_df2de54e_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__);
/* unused harmony reexport * */


/***/ }),

/***/ "e782":
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin

/***/ })

}]);