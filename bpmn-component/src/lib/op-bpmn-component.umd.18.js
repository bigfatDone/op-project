((typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] = (typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] || []).push([[18],{

/***/ "22e9":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js?{"cacheDirectory":"node_modules/.cache/vue-loader","cacheIdentifier":"51edeb7e-vue-loader-template"}!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/form/FlowFormExtraPropSet.vue?vue&type=template&id=3b0df970&scoped=true&
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('div',[_c('el-dialog',{attrs:{"title":"映射字段配置","visible":_vm.dialogVisible,"width":"60%","appendToBody":"","close-on-click-modal":false,"top":"10vh"},on:{"update:visible":function($event){_vm.dialogVisible=$event}}},[_c('el-container',[_c('el-main',{staticStyle:{"padding":"10px","height":"380px"}},[_c('table',{staticClass:"table",staticStyle:{"border-spacing":"0","width":"100%","max-height":"400px","overflow":"initial","text-align":"center"},attrs:{"cellspacing":"0"}},[_c('thead',[_c('th',{staticStyle:{"width":"20%"}},[_vm._v("流程扩展字段")]),_c('th',{staticStyle:{"width":"50%"}},[_vm._v("表单字段")]),(_vm.hasSubTable)?_c('th',{staticStyle:{"width":"30%"}},[_vm._v("子表取值下标")]):_vm._e()]),_c('tbody',_vm._l((_vm.propList),function(pro){return _c('tr',{key:pro.name},[_c('td',[_vm._v(" "+_vm._s(pro.name)+" ")]),_c('td',[_c('el-select',{attrs:{"desc":"属性名称"},on:{"change":function($event){return _vm.chooseField(pro)}},model:{value:(_vm.propConf[pro.name].field),callback:function ($$v) {_vm.$set(_vm.propConf[pro.name], "field", $$v)},expression:"propConf[pro.name].field"}},[_c('el-option',{attrs:{"value":""}},[_vm._v("请选择")]),_vm._l((_vm.boDefJson),function(fields){return _c('el-option-group',{key:fields.desc,attrs:{"label":fields.desc}},_vm._l((fields.children),function(m){return _c('el-option',{directives:[{name:"show",rawName:"v-show",value:(!m.sub),expression:"!m.sub"}],key:m.id,attrs:{"value":m.path + '.' + m.name,"label":m.desc}})}),1)})],2)],1),(_vm.hasSubTable)?_c('td',[(_vm.propConf[pro.name].sub)?_c('el-input-number',{staticStyle:{"width":"150px"},attrs:{"min":1,"controls-position":"right","placeholder":"默认取第一条"},model:{value:(_vm.propConf[pro.name].subIndex),callback:function ($$v) {_vm.$set(_vm.propConf[pro.name], "subIndex", $$v)},expression:"propConf[pro.name].subIndex"}}):_vm._e()],1):_vm._e()])}),0)])])],1),_c('span',{staticClass:"dialog-footer",attrs:{"slot":"footer"},slot:"footer"},[_c('el-button',{attrs:{"type":"primary","size":"medium"},on:{"click":_vm.handleClose}},[_vm._v("确 定")]),_c('el-button',{attrs:{"size":"medium"},on:{"click":function($event){_vm.dialogVisible = false}}},[_vm._v("取 消")])],1)],1)],1)}
var staticRenderFns = []


// CONCATENATED MODULE: ./src/components/form/FlowFormExtraPropSet.vue?vue&type=template&id=3b0df970&scoped=true&

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.string.sub.js
var es_string_sub = __webpack_require__("ab7f");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.array.join.js
var es_array_join = __webpack_require__("ef14");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.function.name.js
var es_function_name = __webpack_require__("868d");

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--13-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/thread-loader/dist/cjs.js!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/babel-loader/lib!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/form/FlowFormExtraPropSet.vue?vue&type=script&lang=js&



//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
/* harmony default export */ var FlowFormExtraPropSetvue_type_script_lang_js_ = ({
  data: function data() {
    return {
      dialogVisible: false,
      propList: [{
        name: 'prop1'
      }, {
        name: 'prop2'
      }, {
        name: 'prop3'
      }, {
        name: 'prop4'
      }, {
        name: 'prop5'
      }, {
        name: 'prop6'
      }],
      propConf: {
        prop1: {},
        prop2: {},
        prop3: {},
        prop4: {},
        prop5: {},
        prop6: {}
      },
      boDefJson: [],
      hasSubTable: false
    };
  },
  methods: {
    showDialog: function showDialog(param) {
      if (param.propConf) {
        var initConf = JSON.parse(param.propConf);

        for (var key in this.propConf) {
          if (initConf[key]) {
            this.propConf[key] = initConf[key];
          }
        }
      }

      var this_ = this;
      this.$request.get('/form/form/v1/getBoJsonByFormKey?formkey=' + param.formkey).then(function (response) {
        var data = response.data;

        if (data) {
          var list = [];

          for (var index = 0, pf; pf = data[index++];) {
            list.push(pf);

            for (var s = 0, f; f = pf.children[s++];) {
              //子表
              if (f.children) {
                this_.hasSubTable = true;
                f.sub = true;
                list.push(f);
              }
            }
          }

          this_.boDefJson = list;
        }
      });
      this.dialogVisible = true;
    },
    handleClose: function handleClose() {
      var pathArr = [];
      var repeatArr = [];
      var handelConf = {};

      for (var key in this.propConf) {
        if (this.propConf[key].field && pathArr.indexOf(this.propConf[key].field) > -1) {
          repeatArr.push(key);
        } else if (this.propConf[key].field) {
          handelConf[key] = this.propConf[key];
          pathArr.push(this.propConf[key].field);
        }
      }

      if (repeatArr.length > 0) {
        this.$message.error('流程扩展字段' + repeatArr.join(',') + '映射的属性重复');
      } else {
        this.$emit('formPropSetConfirm', handelConf);
        this.dialogVisible = false;
      }
    },
    chooseField: function chooseField(prop) {
      if (this.propConf[prop.name].field && this.propConf[prop.name].field.indexOf('sub_') > -1) {
        this.propConf[prop.name].sub = true;
      } else {
        this.propConf[prop.name].sub = false;
      }
    }
  }
});
// CONCATENATED MODULE: ./src/components/form/FlowFormExtraPropSet.vue?vue&type=script&lang=js&
 /* harmony default export */ var form_FlowFormExtraPropSetvue_type_script_lang_js_ = (FlowFormExtraPropSetvue_type_script_lang_js_); 
// EXTERNAL MODULE: ./src/components/form/FlowFormExtraPropSet.vue?vue&type=style&index=0&id=3b0df970&scoped=true&lang=css&
var FlowFormExtraPropSetvue_type_style_index_0_id_3b0df970_scoped_true_lang_css_ = __webpack_require__("7d18");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/runtime/componentNormalizer.js
var componentNormalizer = __webpack_require__("2be6");

// CONCATENATED MODULE: ./src/components/form/FlowFormExtraPropSet.vue






/* normalize component */

var component = Object(componentNormalizer["a" /* default */])(
  form_FlowFormExtraPropSetvue_type_script_lang_js_,
  render,
  staticRenderFns,
  false,
  null,
  "3b0df970",
  null
  
)

/* harmony default export */ var FlowFormExtraPropSet = __webpack_exports__["default"] = (component.exports);

/***/ }),

/***/ "7d18":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowFormExtraPropSet_vue_vue_type_style_index_0_id_3b0df970_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("dbba");
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowFormExtraPropSet_vue_vue_type_style_index_0_id_3b0df970_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowFormExtraPropSet_vue_vue_type_style_index_0_id_3b0df970_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__);
/* unused harmony reexport * */


/***/ }),

/***/ "8081":
/***/ (function(module, exports, __webpack_require__) {

var uncurryThis = __webpack_require__("70b7");
var requireObjectCoercible = __webpack_require__("730c");
var toString = __webpack_require__("2a3e");

var quot = /"/g;
var replace = uncurryThis(''.replace);

// `CreateHTML` abstract operation
// https://tc39.es/ecma262/#sec-createhtml
module.exports = function (string, tag, attribute, value) {
  var S = toString(requireObjectCoercible(string));
  var p1 = '<' + tag;
  if (attribute !== '') p1 += ' ' + attribute + '="' + replace(toString(value), quot, '&quot;') + '"';
  return p1 + '>' + S + '</' + tag + '>';
};


/***/ }),

/***/ "ab7f":
/***/ (function(module, exports, __webpack_require__) {

"use strict";

var $ = __webpack_require__("6b1d");
var createHTML = __webpack_require__("8081");
var forcedStringHTMLMethod = __webpack_require__("b07c");

// `String.prototype.sub` method
// https://tc39.es/ecma262/#sec-string.prototype.sub
$({ target: 'String', proto: true, forced: forcedStringHTMLMethod('sub') }, {
  sub: function sub() {
    return createHTML(this, 'sub', '', '');
  }
});


/***/ }),

/***/ "b07c":
/***/ (function(module, exports, __webpack_require__) {

var fails = __webpack_require__("72df");

// check the existence of a method, lowercase
// of a tag and escaping quotes in arguments
module.exports = function (METHOD_NAME) {
  return fails(function () {
    var test = ''[METHOD_NAME]('"');
    return test !== test.toLowerCase() || test.split('"').length > 3;
  });
};


/***/ }),

/***/ "dbba":
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin

/***/ }),

/***/ "ef14":
/***/ (function(module, exports, __webpack_require__) {

"use strict";

var $ = __webpack_require__("6b1d");
var uncurryThis = __webpack_require__("70b7");
var IndexedObject = __webpack_require__("83a6");
var toIndexedObject = __webpack_require__("378c");
var arrayMethodIsStrict = __webpack_require__("7f8a");

var un$Join = uncurryThis([].join);

var ES3_STRINGS = IndexedObject != Object;
var STRICT_METHOD = arrayMethodIsStrict('join', ',');

// `Array.prototype.join` method
// https://tc39.es/ecma262/#sec-array.prototype.join
$({ target: 'Array', proto: true, forced: ES3_STRINGS || !STRICT_METHOD }, {
  join: function join(separator) {
    return un$Join(toIndexedObject(this), separator === undefined ? ',' : separator);
  }
});


/***/ })

}]);