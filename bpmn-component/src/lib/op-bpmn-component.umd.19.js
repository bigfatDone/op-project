((typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] = (typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] || []).push([[19,30],{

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

/***/ "9c71":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowNodeUserRuleSelector_vue_vue_type_style_index_0_id_41d3d794_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("a89e");
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowNodeUserRuleSelector_vue_vue_type_style_index_0_id_41d3d794_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowNodeUserRuleSelector_vue_vue_type_style_index_0_id_41d3d794_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0__);
/* unused harmony reexport * */


/***/ }),

/***/ "a89e":
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin

/***/ }),

/***/ "d67c":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowVarSelector_vue_vue_type_style_index_0_id_df2de54e_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("e782");
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowVarSelector_vue_vue_type_style_index_0_id_df2de54e_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowVarSelector_vue_vue_type_style_index_0_id_df2de54e_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__);
/* unused harmony reexport * */


/***/ }),

/***/ "e1f6":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js?{"cacheDirectory":"node_modules/.cache/vue-loader","cacheIdentifier":"51edeb7e-vue-loader-template"}!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/staff/selector/FlowNodeUserRuleSelector.vue?vue&type=template&id=41d3d794&scoped=true&
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return (_vm.dialogVisible)?_c('el-dialog',{attrs:{"width":"70%","title":"人员规则设置","visible":_vm.dialogVisible,"close-on-click-modal":false,"top":"8vh","append-to-body":""},on:{"update:visible":function($event){_vm.dialogVisible=$event}}},[_c('div',{staticStyle:{"width":"100%","height":"500px"}},[_c('div',{staticStyle:{"width":"310px","float":"left","height":"100%"}},[_c('FlowVarSelector',{staticStyle:{"height":"500px"},attrs:{"defId":_vm.curNode.defId,"type":"2"},on:{"node-click":_vm.nodeClick},model:{value:(_vm.data.executorVar.name),callback:function ($$v) {_vm.$set(_vm.data.executorVar, "name", $$v)},expression:"data.executorVar.name"}})],1),_c('div',{staticStyle:{"width":"60%","float":"left"}},[_c('div',[_c('table',{staticClass:"table table-bordered",staticStyle:{"width":"100%"}},[_c('tr',[_c('th',{staticStyle:{"width":"25%"}},[_vm._v("值类型")]),_c('td',{staticStyle:{"width":"75%"}},[_c('el-select',{staticStyle:{"width":"105px"},attrs:{"clearable":"","options":[
                  { key: 'user', value: '用户' },
                  { key: 'fixed', value: '固定值' }
                ]},on:{"change":function($event){_vm.data.executorVar.value = '';
                  _vm.data.executorVar.valueText = '';}},model:{value:(_vm.data.executorVar.executorType),callback:function ($$v) {_vm.$set(_vm.data.executorVar, "executorType", $$v)},expression:"data.executorVar.executorType"}}),_c('el-select',{directives:[{name:"show",rawName:"v-show",value:(_vm.data.executorVar.executorType == 'user'),expression:"data.executorVar.executorType == 'user'"}],staticStyle:{"width":"105px"},attrs:{"clearable":"","options":[
                  { key: 'userId', value: 'userId' },
                  { key: 'account', value: 'account' }
                ]},on:{"change":function($event){_vm.data.executorVar.value = '';
                  _vm.data.executorVar.valueText = '';}},model:{value:(_vm.data.executorVar.userValType),callback:function ($$v) {_vm.$set(_vm.data.executorVar, "userValType", $$v)},expression:"data.executorVar.userValType"}})],1)]),_c('tr',[_c('th',[_vm._v("匹配值")]),_c('td',[_c('el-input',{attrs:{"disabled":_vm.data.executorVar.executorType != 'fixed',"placeholder":"请输入匹配值"},model:{value:(_vm.data.executorVar.value),callback:function ($$v) {_vm.$set(_vm.data.executorVar, "value", $$v)},expression:"data.executorVar.value"}}),_c('el-button',{directives:[{name:"show",rawName:"v-show",value:(_vm.data.executorVar.executorType != 'fixed'),expression:"data.executorVar.executorType != 'fixed'"}],attrs:{"type":"primary"},on:{"click":function($event){return _vm.selectUser('eipUserDialog')}}},[_vm._v("选择")])],1)]),_c('tr',[_c('th',[_vm._v("变量目标")]),_c('td',[_c('el-input',{attrs:{"disabled":true},model:{value:(_vm.data.executorVar.name),callback:function ($$v) {_vm.$set(_vm.data.executorVar, "name", $$v)},expression:"data.executorVar.name"}})],1)]),_c('tr',[_c('th',[_vm._v("表达式")]),_c('td',[_c('el-radio',{attrs:{"label":"equals"},model:{value:(_vm.data.expression),callback:function ($$v) {_vm.$set(_vm.data, "expression", $$v)},expression:"data.expression"}},[_vm._v("相等")]),_c('el-radio',{attrs:{"label":"notEquals"},model:{value:(_vm.data.expression),callback:function ($$v) {_vm.$set(_vm.data, "expression", $$v)},expression:"data.expression"}},[_vm._v("不等")]),_c('el-radio',{attrs:{"label":"contains"},model:{value:(_vm.data.expression),callback:function ($$v) {_vm.$set(_vm.data, "expression", $$v)},expression:"data.expression"}},[_vm._v("包含")]),_c('el-radio',{attrs:{"label":"notContains"},model:{value:(_vm.data.expression),callback:function ($$v) {_vm.$set(_vm.data, "expression", $$v)},expression:"data.expression"}},[_vm._v("不包含")]),_c('el-radio',{directives:[{name:"show",rawName:"v-show",value:(_vm.data.dataType == 'number' || _vm.data.dataType == 'date'),expression:"data.dataType == 'number' || data.dataType == 'date'"}],attrs:{"label":">"},model:{value:(_vm.data.expression),callback:function ($$v) {_vm.$set(_vm.data, "expression", $$v)},expression:"data.expression"}},[_vm._v("大于")]),_c('el-radio',{directives:[{name:"show",rawName:"v-show",value:(_vm.data.dataType == 'number' || _vm.data.dataType == 'date'),expression:"data.dataType == 'number' || data.dataType == 'date'"}],attrs:{"label":"<"},model:{value:(_vm.data.expression),callback:function ($$v) {_vm.$set(_vm.data, "expression", $$v)},expression:"data.expression"}},[_vm._v("小于")]),_c('el-radio',{directives:[{name:"show",rawName:"v-show",value:(_vm.data.dataType == 'number' || _vm.data.dataType == 'date'),expression:"data.dataType == 'number' || data.dataType == 'date'"}],attrs:{"label":">="},model:{value:(_vm.data.expression),callback:function ($$v) {_vm.$set(_vm.data, "expression", $$v)},expression:"data.expression"}},[_vm._v("大于等于")]),_c('el-radio',{directives:[{name:"show",rawName:"v-show",value:(_vm.data.dataType == 'number' || _vm.data.dataType == 'date'),expression:"data.dataType == 'number' || data.dataType == 'date'"}],attrs:{"label":"<="},model:{value:(_vm.data.expression),callback:function ($$v) {_vm.$set(_vm.data, "expression", $$v)},expression:"data.expression"}},[_vm._v("小于等于")])],1)]),_c('tr',[_c('th',[_vm._v("条件预览")]),_c('td',[_c('span',{attrs:{"id":"conDesc"}},[_vm._v("["+_vm._s(_vm.data.executorVar.name)+"] "+_vm._s(_vm.data.expression)+" ["+_vm._s(_vm.data.executorVar.valueText ? _vm.data.executorVar.valueText : _vm.data.executorVar.value)+" ]")])])])])])])]),_c('span',{staticClass:"dialog-footer",attrs:{"slot":"footer"},slot:"footer"},[_c('el-button',{attrs:{"type":"primary","size":"medium"},on:{"click":_vm.handleClose}},[_vm._v("确 定")]),_c('el-button',{attrs:{"size":"medium"},on:{"click":function($event){_vm.dialogVisible = false}}},[_vm._v("取 消")])],1),_c('eip-user-dialog',{ref:"eipUserDialog",attrs:{"name":"eipUserDialog","single":true,"append-to-body":""},on:{"onConfirm":_vm.dialogOnConfirm}})],1):_vm._e()}
var staticRenderFns = []


// CONCATENATED MODULE: ./src/components/staff/selector/FlowNodeUserRuleSelector.vue?vue&type=template&id=41d3d794&scoped=true&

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

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vuex/dist/vuex.esm.js
var vuex_esm = __webpack_require__("9ce4");

// EXTERNAL MODULE: ./src/components/staff/selector/FlowVarSelector.vue + 4 modules
var FlowVarSelector = __webpack_require__("537e");

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--13-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/thread-loader/dist/cjs.js!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/babel-loader/lib!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/staff/selector/FlowNodeUserRuleSelector.vue?vue&type=script&lang=js&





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


var eipUserDialog = function eipUserDialog() {
  return Promise.all(/* import() */[__webpack_require__.e(1), __webpack_require__.e(0), __webpack_require__.e(2), __webpack_require__.e(26)]).then(__webpack_require__.bind(null, "49e4"));
};


/* harmony default export */ var FlowNodeUserRuleSelectorvue_type_script_lang_js_ = ({
  name: 'hsScript',
  components: {
    FlowVarSelector: FlowVarSelector["default"],
    eipUserDialog: eipUserDialog
  },
  data: function data() {
    return {
      dialogVisible: false,
      //是否显示设置节点按钮侧边栏
      curScript: '',
      defaultProps: {
        children: 'children',
        label: 'name'
      },
      data: {
        executorVar: {
          executorType: 'fixed',
          value: '',
          userValType: 'userId'
        },
        expression: 'equals'
      }
    };
  },
  computed: Object(vuex_esm["a" /* mapState */])({
    curNode: function curNode(state) {
      return state.flow.defConfigData.curEditNode;
    }
  }),
  methods: {
    dialogOnConfirm: function dialogOnConfirm(users) {
      if (users) {
        if (this.data.executorVar.userValType == 'userId') {
          this.data.executorVar.value = users[0].id;
        } else {
          this.data.executorVar.value = users[0].account;
        }

        this.data.executorVar.valueText = users[0].fullname;
      }
    },
    selectUser: function selectUser(ref) {
      this.$refs[ref].showDialog({});
    },
    nodeClick: function nodeClick(node) {
      this.data.dataType = node.dataType;
    },
    showDialog: function showDialog(param) {
      if (param.conDesc) {
        this.data = param;
      } else {
        this.data = {
          executorVar: {
            executorType: 'fixed',
            value: '',
            userValType: 'userId'
          },
          expression: 'equals'
        };
      }

      this.dialogVisible = true;
    },
    handleClose: function handleClose() {
      //组装对象
      this.data.conDesc = document.getElementById('conDesc').innerText; // TODO:增加了其他变量就要修改

      this.data.executorVar.source = 'BO';

      if (this.data.executorVar.executorType != 'user') {
        delete this.data.executorVar.userValType;
      }

      this.$emit('customRuleSelectorConfirm', this.data);
      this.dialogVisible = false;
    }
  },
  mounted: function mounted() {},
  create: function create() {}
});
// CONCATENATED MODULE: ./src/components/staff/selector/FlowNodeUserRuleSelector.vue?vue&type=script&lang=js&
 /* harmony default export */ var selector_FlowNodeUserRuleSelectorvue_type_script_lang_js_ = (FlowNodeUserRuleSelectorvue_type_script_lang_js_); 
// EXTERNAL MODULE: ./src/components/staff/selector/FlowNodeUserRuleSelector.vue?vue&type=style&index=0&id=41d3d794&lang=scss&scoped=true&
var FlowNodeUserRuleSelectorvue_type_style_index_0_id_41d3d794_lang_scss_scoped_true_ = __webpack_require__("9c71");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/runtime/componentNormalizer.js
var componentNormalizer = __webpack_require__("2be6");

// CONCATENATED MODULE: ./src/components/staff/selector/FlowNodeUserRuleSelector.vue






/* normalize component */

var component = Object(componentNormalizer["a" /* default */])(
  selector_FlowNodeUserRuleSelectorvue_type_script_lang_js_,
  render,
  staticRenderFns,
  false,
  null,
  "41d3d794",
  null
  
)

/* harmony default export */ var FlowNodeUserRuleSelector = __webpack_exports__["default"] = (component.exports);

/***/ }),

/***/ "e782":
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin

/***/ })

}]);