((typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] = (typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] || []).push([[33],{

/***/ "ac2b":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js?{"cacheDirectory":"node_modules/.cache/vue-loader","cacheIdentifier":"51edeb7e-vue-loader-template"}!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/staff/selector/EipJobSelector.vue?vue&type=template&id=24f7f1c8&
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('ht-job-selector',{attrs:{"validate":_vm.validate,"select-label":"name","placeholder":_vm.placeholder,"permission":_vm.permission,"single":_vm.single,"config":_vm.config,"data":_vm.data,"table-columns":_vm.tableColumns,"pagination":_vm.pagination,"quick-search-props":"name,code","append-to-body":_vm.appendToBody},on:{"load":_vm.handleLoad,"valueChange":_vm.valueChange},model:{value:(_vm.value),callback:function ($$v) {_vm.value=$$v},expression:"value"}})}
var staticRenderFns = []


// CONCATENATED MODULE: ./src/components/staff/selector/EipJobSelector.vue?vue&type=template&id=24f7f1c8&

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.object.to-string.js
var es_object_to_string = __webpack_require__("ef1f");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.promise.js
var es_promise = __webpack_require__("26d3");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.promise.finally.js
var es_promise_finally = __webpack_require__("41ab");

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--13-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/thread-loader/dist/cjs.js!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/babel-loader/lib!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/staff/selector/EipJobSelector.vue?vue&type=script&lang=js&



//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
/* harmony default export */ var EipJobSelectorvue_type_script_lang_js_ = ({
  name: 'my-job-selector',
  props: {
    validate: [String, Object],
    value: String,
    name: String,
    placeholder: String,
    permission: String,
    single: Boolean,
    config: Object,
    appendToBody: {
      type: Boolean,
      default: false
    }
  },
  data: function data() {
    return {
      data: [],
      tableColumns: [{
        prop: 'name',
        label: '名称'
      }, {
        prop: 'code',
        label: '编码'
      }],
      pagination: {
        page: 1,
        pageSize: 50,
        total: 0
      }
    };
  },
  methods: {
    handleLoad: function handleLoad(param, cb) {
      var _this = this; // TODO UC中心接口前缀


      this.$request().post('/assp-portal-eureka/api/job/v1/jobs/getJobPage', param).then(function (response) {
        var data = response;
        _this.data = data.rows;
        _this.pagination.page = data.page;
        _this.pagination.pageSize = data.pageSize;
        _this.pagination.total = data.total;
      }).finally(function () {
        cb();
      });
    },
    valueChange: function valueChange(value) {
      this.$emit('input', value);
    }
  }
});
// CONCATENATED MODULE: ./src/components/staff/selector/EipJobSelector.vue?vue&type=script&lang=js&
 /* harmony default export */ var selector_EipJobSelectorvue_type_script_lang_js_ = (EipJobSelectorvue_type_script_lang_js_); 
// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/runtime/componentNormalizer.js
var componentNormalizer = __webpack_require__("2be6");

// CONCATENATED MODULE: ./src/components/staff/selector/EipJobSelector.vue





/* normalize component */

var component = Object(componentNormalizer["a" /* default */])(
  selector_EipJobSelectorvue_type_script_lang_js_,
  render,
  staticRenderFns,
  false,
  null,
  null,
  null
  
)

/* harmony default export */ var EipJobSelector = __webpack_exports__["default"] = (component.exports);

/***/ })

}]);