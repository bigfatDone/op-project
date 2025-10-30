((typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] = (typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] || []).push([[34],{

/***/ "cd58":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js?{"cacheDirectory":"node_modules/.cache/vue-loader","cacheIdentifier":"51edeb7e-vue-loader-template"}!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/staff/selector/EipRoleSelector.vue?vue&type=template&id=e6ae474c&
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('ht-role-selector',{attrs:{"validate":_vm.validate,"select-label":"name","placeholder":_vm.placeholder,"permission":_vm.permission,"single":_vm.single,"config":_vm.config,"data":_vm.data,"table-columns":_vm.tableColumns,"pagination":_vm.pagination,"append-to-body":_vm.appendToBody,"quick-search-props":"name,code"},on:{"load":_vm.handleLoad,"valueChange":_vm.valueChange},model:{value:(_vm.value),callback:function ($$v) {_vm.value=$$v},expression:"value"}})}
var staticRenderFns = []


// CONCATENATED MODULE: ./src/components/staff/selector/EipRoleSelector.vue?vue&type=template&id=e6ae474c&

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--13-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/thread-loader/dist/cjs.js!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/babel-loader/lib!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/staff/selector/EipRoleSelector.vue?vue&type=script&lang=js&
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
/* harmony default export */ var EipRoleSelectorvue_type_script_lang_js_ = ({
  name: 'eip-role-selector',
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
        label: '名称',
        width: '300'
      }, {
        prop: 'code',
        label: '编码'
      }],
      pagination: {
        page: 1,
        pageSize: 50,
        total: 0,
        showTotal: true
      }
    };
  },
  methods: {
    handleLoad: function handleLoad(queryFilter, cb) {
      var searchStr = '';

      if (queryFilter.querys.length > 0) {
        searchStr = queryFilter.querys[0].value;
      }

      var conQry = {
        rolePlatformType: 'ASSP',
        searchStr: searchStr,
        pageNo: queryFilter.pageBean.page,
        pageSize: queryFilter.pageBean.pageSize
      };

      var _this = this; // TODO UC中心接口前缀


      this.$request.post('/ucenterapi/internal/role/getRolePageListByConToPost', conQry).then(function (response) {
        _this.data = response.data.data.records;
        _this.pagination.page = response.data.data.current;
        _this.pagination.pageSize = response.data.data.size;
        _this.pagination.total = response.data.data.total;
        cb();
      }, function (error) {
        cb();
      });
    },
    valueChange: function valueChange(value) {
      this.$emit('input', value);
    }
  }
});
// CONCATENATED MODULE: ./src/components/staff/selector/EipRoleSelector.vue?vue&type=script&lang=js&
 /* harmony default export */ var selector_EipRoleSelectorvue_type_script_lang_js_ = (EipRoleSelectorvue_type_script_lang_js_); 
// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/runtime/componentNormalizer.js
var componentNormalizer = __webpack_require__("2be6");

// CONCATENATED MODULE: ./src/components/staff/selector/EipRoleSelector.vue





/* normalize component */

var component = Object(componentNormalizer["a" /* default */])(
  selector_EipRoleSelectorvue_type_script_lang_js_,
  render,
  staticRenderFns,
  false,
  null,
  null,
  null
  
)

/* harmony default export */ var EipRoleSelector = __webpack_exports__["default"] = (component.exports);

/***/ })

}]);