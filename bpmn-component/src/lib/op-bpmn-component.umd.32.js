((typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] = (typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] || []).push([[32],{

/***/ "39f1":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js?{"cacheDirectory":"node_modules/.cache/vue-loader","cacheIdentifier":"51edeb7e-vue-loader-template"}!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/preference/base/ElementBaseInfo.vue?vue&type=template&id=4c3096c2&
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('div',{staticClass:"panel-tab__content"},[_c('el-form',{attrs:{"size":"mini","label-width":"90px"},nativeOn:{"submit":function($event){$event.preventDefault();}}},[_c('el-form-item',{attrs:{"label":"节点ID"}},[_c('el-input',{attrs:{"disabled":"","clearable":""},on:{"change":function($event){return _vm.updateBaseInfo('id')}},model:{value:(_vm.elementBaseInfo.id),callback:function ($$v) {_vm.$set(_vm.elementBaseInfo, "id", $$v)},expression:"elementBaseInfo.id"}})],1),_c('el-form-item',{attrs:{"label":"节点名称"}},[_c('el-input',{attrs:{"clearable":""},on:{"change":function($event){return _vm.updateBaseInfo('name')}},model:{value:(_vm.elementBaseInfo.name),callback:function ($$v) {_vm.$set(_vm.elementBaseInfo, "name", $$v)},expression:"elementBaseInfo.name"}})],1),(_vm.elementBaseInfo.$type === 'bpmn:Process')?[_c('el-form-item',{attrs:{"label":"版本标签"}},[_c('el-input',{attrs:{"clearable":""},on:{"change":function($event){return _vm.updateBaseInfo('versionTag')}},model:{value:(_vm.elementBaseInfo.versionTag),callback:function ($$v) {_vm.$set(_vm.elementBaseInfo, "versionTag", $$v)},expression:"elementBaseInfo.versionTag"}})],1),_c('el-form-item',{attrs:{"label":"可执行"}},[_c('el-switch',{attrs:{"active-text":"是","inactive-text":"否"},on:{"change":function($event){return _vm.updateBaseInfo('isExecutable')}},model:{value:(_vm.elementBaseInfo.isExecutable),callback:function ($$v) {_vm.$set(_vm.elementBaseInfo, "isExecutable", $$v)},expression:"elementBaseInfo.isExecutable"}})],1)]:_vm._e()],2)],1)}
var staticRenderFns = []


// CONCATENATED MODULE: ./src/components/preference/base/ElementBaseInfo.vue?vue&type=template&id=4c3096c2&

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.json.stringify.js
var es_json_stringify = __webpack_require__("d331b");

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--13-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/thread-loader/dist/cjs.js!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/babel-loader/lib!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/preference/base/ElementBaseInfo.vue?vue&type=script&lang=js&

//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
/* harmony default export */ var ElementBaseInfovue_type_script_lang_js_ = ({
  name: 'ElementBaseInfo',
  props: {
    businessObject: Object,
    type: String,
    idEditDisabled: {
      type: Boolean,
      default: true
    }
  },
  data: function data() {
    return {
      elementBaseInfo: {}
    };
  },
  watch: {
    businessObject: {
      immediate: false,
      handler: function handler(val) {
        var _this = this;

        if (val) {
          this.$nextTick(function () {
            return _this.resetBaseInfo();
          });
        }
      }
    }
  },
  methods: {
    resetBaseInfo: function resetBaseInfo() {
      var _window, _window$bpmnInstances;

      this.bpmnElement = (_window = window) === null || _window === void 0 ? void 0 : (_window$bpmnInstances = _window.bpmnInstances) === null || _window$bpmnInstances === void 0 ? void 0 : _window$bpmnInstances.bpmnElement;
      this.elementBaseInfo = JSON.parse(JSON.stringify(this.businessObject));
    },
    updateBaseInfo: function updateBaseInfo(key) {
      var attrObj = Object.create(null);
      attrObj[key] = this.elementBaseInfo[key];

      if (key === 'id') {
        window.bpmnInstances.modeling.updateProperties(this.bpmnElement, {
          id: this.elementBaseInfo[key],
          di: {
            id: "".concat(this.elementBaseInfo[key], "_di")
          }
        });
      } else {
        console.log(this.bpmnElement, attrObj);
        window.bpmnInstances.modeling.updateProperties(this.bpmnElement, attrObj);
      }
    }
  },
  beforeDestroy: function beforeDestroy() {
    this.bpmnElement = null;
  }
});
// CONCATENATED MODULE: ./src/components/preference/base/ElementBaseInfo.vue?vue&type=script&lang=js&
 /* harmony default export */ var base_ElementBaseInfovue_type_script_lang_js_ = (ElementBaseInfovue_type_script_lang_js_); 
// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/runtime/componentNormalizer.js
var componentNormalizer = __webpack_require__("2be6");

// CONCATENATED MODULE: ./src/components/preference/base/ElementBaseInfo.vue





/* normalize component */

var component = Object(componentNormalizer["a" /* default */])(
  base_ElementBaseInfovue_type_script_lang_js_,
  render,
  staticRenderFns,
  false,
  null,
  null,
  null
  
)

/* harmony default export */ var ElementBaseInfo = __webpack_exports__["default"] = (component.exports);

/***/ })

}]);