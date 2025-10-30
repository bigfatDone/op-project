((typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] = (typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] || []).push([[29],{

/***/ "0154":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowNodeCusersSelector_vue_vue_type_style_index_0_id_697db90a_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("21d4");
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowNodeCusersSelector_vue_vue_type_style_index_0_id_697db90a_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowNodeCusersSelector_vue_vue_type_style_index_0_id_697db90a_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__);
/* unused harmony reexport * */


/***/ }),

/***/ "21d4":
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin

/***/ }),

/***/ "c686":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js?{"cacheDirectory":"node_modules/.cache/vue-loader","cacheIdentifier":"51edeb7e-vue-loader-template"}!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/staff/selector/FlowNodeCusersSelector.vue?vue&type=template&id=697db90a&scoped=true&
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('div',[(_vm.dialogVisible)?_c('el-dialog',{attrs:{"title":"用户选择","visible":_vm.dialogVisible,"width":"56%","top":"24vh","appendToBody":"","close-on-click-modal":false},on:{"update:visible":function($event){_vm.dialogVisible=$event}}},[_c('form',{directives:[{name:"form",rawName:"v-form"}]},[_c('el-container',{staticStyle:{"height":"300px"}},[_c('table',{staticClass:"table table-bordered",staticStyle:{"border-spacing":"0","width":"100%"}},[_c('tbody',[_c('tr',[_c('th',{staticStyle:{"width":"15%"}},[_vm._v("用户")]),_c('td',[_c('el-radio',{attrs:{"label":"currentUser"},model:{value:(_vm.data.source),callback:function ($$v) {_vm.$set(_vm.data, "source", $$v)},expression:"data.source"}},[_vm._v("当前登录用户")]),_c('el-radio',{attrs:{"label":"start"},model:{value:(_vm.data.source),callback:function ($$v) {_vm.$set(_vm.data, "source", $$v)},expression:"data.source"}},[_vm._v("发起人")]),_c('el-radio',{attrs:{"label":"prev"},model:{value:(_vm.data.source),callback:function ($$v) {_vm.$set(_vm.data, "source", $$v)},expression:"data.source"}},[_vm._v("上一步执行人")]),_c('el-radio',{attrs:{"label":"var"},model:{value:(_vm.data.source),callback:function ($$v) {_vm.$set(_vm.data, "source", $$v)},expression:"data.source"}},[_vm._v("变量")]),_c('el-radio',{attrs:{"label":"spec"},model:{value:(_vm.data.source),callback:function ($$v) {_vm.$set(_vm.data, "source", $$v)},expression:"data.source"}},[_vm._v("指定用户人")])],1)]),(_vm.data.source == 'var')?_c('tr',[_c('th',[_vm._v("变量选择")]),_c('td',[_c('FlowVarSelector',{attrs:{"defId":_vm.parentParam.defId},on:{"node-click":_vm.varTreeOnConfirm}}),_c('span',[_vm._v("注意这里需要绑定用户的id")]),_c('el-input',{attrs:{"type":"textarea","rows":4,"disabled":true},model:{value:(_vm.data.var.name),callback:function ($$v) {_vm.$set(_vm.data.var, "name", $$v)},expression:"data.var.name"}})],1)]):_vm._e(),_c('tr',{directives:[{name:"show",rawName:"v-show",value:(_vm.data.source == 'spec'),expression:"data.source == 'spec'"}]},[_c('th',[_vm._v("指定用户")]),_c('td',[_c('eip-user-selector',{attrs:{"appendToBody":true,"config":{ id: 'user.id', account: 'user.account' }},model:{value:(_vm.user.name),callback:function ($$v) {_vm.$set(_vm.user, "name", $$v)},expression:"user.name"}})],1)])])])])],1),_c('span',{staticClass:"dialog-footer",attrs:{"slot":"footer"},slot:"footer"},[_c('el-button',{attrs:{"type":"primary","size":"medium"},on:{"click":_vm.handleClose}},[_vm._v("确 定")]),_c('el-button',{attrs:{"size":"medium"},on:{"click":function($event){_vm.dialogVisible = false}}},[_vm._v("取 消")])],1)]):_vm._e()],1)}
var staticRenderFns = []


// CONCATENATED MODULE: ./src/components/staff/selector/FlowNodeCusersSelector.vue?vue&type=template&id=697db90a&scoped=true&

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

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.map.js
var es_map = __webpack_require__("9bd2");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.json.stringify.js
var es_json_stringify = __webpack_require__("d331b");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.function.name.js
var es_function_name = __webpack_require__("868d");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.regexp.exec.js
var es_regexp_exec = __webpack_require__("2aa5");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.string.split.js
var es_string_split = __webpack_require__("62c8");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.symbol.js
var es_symbol = __webpack_require__("d6de");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.symbol.description.js
var es_symbol_description = __webpack_require__("8d0f");

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--13-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/thread-loader/dist/cjs.js!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/babel-loader/lib!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/staff/selector/FlowNodeCusersSelector.vue?vue&type=script&lang=js&













//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
var eipUserSelector = function eipUserSelector() {
  return Promise.all(/* import() */[__webpack_require__.e(1), __webpack_require__.e(0), __webpack_require__.e(2), __webpack_require__.e(27)]).then(__webpack_require__.bind(null, "2caa"));
};

var FlowVarSelector = function FlowVarSelector() {
  return __webpack_require__.e(/* import() */ 30).then(__webpack_require__.bind(null, "537e"));
};

/* harmony default export */ var FlowNodeCusersSelectorvue_type_script_lang_js_ = ({
  components: {
    eipUserSelector: eipUserSelector,
    FlowVarSelector: FlowVarSelector
  },
  directives: {
    // 表单指令，会在表单的vue实例上添加一个map，用以存放数学运算的表达式
    form: {
      bind: function bind(el, binding, vnode) {
        var inst = vnode.context; // eslint-disable-next-line no-prototype-builtins

        if (inst && !inst.hasOwnProperty('watchMap')) {
          inst['watchMap'] = new Map();
        }
      }
    }
  },
  data: function data() {
    return {
      userConditionTab: 'first',
      dialogVisible: false,
      data: {},
      user: {
        list: []
      },
      parentParam: {}
    };
  },
  watch: {
    'data.source': function dataSource(newVal, oldVal) {
      if (newVal == 'var' && !this.data.var) {
        this.data.var = {};
      }
    }
  },
  methods: {
    showDialog: function showDialog(param) {
      this.dialogVisible = true;
      this.parentParam = param;

      if (param.calc) {
        this.data = JSON.parse(JSON.stringify(param.calc));
      } // 指定人员


      if (this.data.source == 'spec' && this.data.userName != '') {
        this.user.name = this.data.userName;
        this.user.account = this.data.account;

        if (this.user.name) {
          var arrName = this.user.name.split(',');
          var arrAccount = this.user.account.split(',');

          for (var i = 0; i < arrName.length; i++) {
            var item = {
              fullname: arrName[i],
              account: arrAccount[i]
            };
            this.user.list.push(item);
          }
        }
      } else {
        this.user = {
          list: []
        };
      }
    },
    handleClose: function handleClose() {
      //指定人员
      if (this.data.source == 'spec') {
        this.data.userName = this.user.name; // this.data.account = this.user.account;
        // assp 项目所有账号改为userId

        this.data.account = this.user.id;
      } //处理描述


      if (this.data.source == 'currentUser') {
        this.data.description = '当前登录用户';
      } else if (this.data.source == 'start') {
        this.data.description = '发起人';
      } else if (this.data.source == 'prev') {
        this.data.description = '上一步执行人';
      } else if (this.data.source == 'var') {
        this.data.description = this.data['var'] ? '[变量]' + this.data['var'].name : '[变量]';
      } else if (this.data.source == 'spec') {
        if (this.user.name) {
          this.data.description = '[指定用户]' + this.user.name;
        } else {
          this.data.description = '';
        }
      }

      this.$emit('cuserSelectorConfirm', this.data);
      this.dialogVisible = false;
    },
    varTreeOnConfirm: function varTreeOnConfirm(node) {
      var keyStr = node.name;
      var source = 'BO'; // 子表情况做提示

      if (node.nodeType == 'sub' || node.path && node.path.indexOf('.sub_') != -1) {
        keyStr = ''; // eslint-disable-next-line no-undef

        baseService.warn('提示信息', '不支持子表');
      } // 主表bo
      else if (node.nodeType == 'var') {
        keyStr = node.name;
        source = 'flowVar';
      } else {
        keyStr = node.path + '.' + node.name;
      }

      var json = {
        source: source,
        name: keyStr,
        executorType: 'user',
        userValType: 'account'
      };
      this.data.vars = JSON.stringify(json);
      this.data['var'] = json;
      this.$forceUpdate();
    }
  }
});
// CONCATENATED MODULE: ./src/components/staff/selector/FlowNodeCusersSelector.vue?vue&type=script&lang=js&
 /* harmony default export */ var selector_FlowNodeCusersSelectorvue_type_script_lang_js_ = (FlowNodeCusersSelectorvue_type_script_lang_js_); 
// EXTERNAL MODULE: ./src/components/staff/selector/FlowNodeCusersSelector.vue?vue&type=style&index=0&id=697db90a&scoped=true&lang=css&
var FlowNodeCusersSelectorvue_type_style_index_0_id_697db90a_scoped_true_lang_css_ = __webpack_require__("0154");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/runtime/componentNormalizer.js
var componentNormalizer = __webpack_require__("2be6");

// CONCATENATED MODULE: ./src/components/staff/selector/FlowNodeCusersSelector.vue






/* normalize component */

var component = Object(componentNormalizer["a" /* default */])(
  selector_FlowNodeCusersSelectorvue_type_script_lang_js_,
  render,
  staticRenderFns,
  false,
  null,
  "697db90a",
  null
  
)

/* harmony default export */ var FlowNodeCusersSelector = __webpack_exports__["default"] = (component.exports);

/***/ })

}]);