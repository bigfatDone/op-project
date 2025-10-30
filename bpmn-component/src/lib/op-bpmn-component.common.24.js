((typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] = (typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] || []).push([[24],{

/***/ "1afc":
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin

/***/ }),

/***/ "31db":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js?{"cacheDirectory":"node_modules/.cache/vue-loader","cacheIdentifier":"51edeb7e-vue-loader-template"}!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/form/FlowFormConfig.vue?vue&type=template&id=30db8ce5&scoped=true&
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('div',{staticStyle:{"margin":"10px 0 15px"}},[_c('el-form',{attrs:{"label-position":"right","label-width":_vm.labelWidth,"model":_vm.bpmForm,"size":"mini"}},[_c('el-form-item',{attrs:{"label":_vm.title}},[_c('el-select',{attrs:{"placeholder":"请选择表单类型"},model:{value:(_vm.bpmForm.pc.type),callback:function ($$v) {_vm.$set(_vm.bpmForm.pc, "type", $$v)},expression:"bpmForm.pc.type"}},[_c('el-option',{attrs:{"label":"在线表单","value":"INNER"}}),_c('el-option',{attrs:{"label":"URL表单","value":"FRAME"}})],1)],1),_c('el-form-item',{directives:[{name:"show",rawName:"v-show",value:(_vm.bpmForm.pc.type === 'INNER'),expression:"bpmForm.pc.type === 'INNER'"}],attrs:{"label":"PC端"}},[(_vm.bpmForm.pc.name)?_c('el-tag',[_vm._v(_vm._s(_vm.bpmForm.pc.name))]):_vm._e(),(!_vm.bpmForm.pc.name)?_c('span',{staticClass:"operation_text"},[_vm._v("请选择")]):_vm._e(),_c('el-button',{attrs:{"icon":"el-icon-search"},on:{"click":function($event){return _vm.selectForm(_vm.bpmForm.pc)}}}),(_vm.bpmForm.pc.name)?_c('el-button',{attrs:{"icon":"el-icon-refresh-left"},on:{"click":function($event){return _vm.clearForm(_vm.bpmForm.pc)}}}):_vm._e()],1),_c('el-form-item',{directives:[{name:"show",rawName:"v-show",value:(_vm.bpmForm.pc.type === 'FRAME'),expression:"bpmForm.pc.type === 'FRAME'"}],attrs:{"label":"PC端URL"}},[_c('el-input',{model:{value:(_vm.bpmForm.pc.formValue),callback:function ($$v) {_vm.$set(_vm.bpmForm.pc, "formValue", $$v)},expression:"bpmForm.pc.formValue"}})],1),(_vm.type !== '2' && _vm.bpmForm.pc.name)?_c('el-form-item',{attrs:{"label":"设置"}},[(_vm.bpmForm.pc.name)?_c('el-button',{attrs:{"size":"mini","icon":"icon-permission"},on:{"click":function($event){return _vm.formAuth()}}},[_vm._v("授权")]):_vm._e()],1):_vm._e()],1),_c('EipFormDialog',{ref:"eipFormDialog",attrs:{"single":true,"formType":_vm.curSelectForm.formType,"appendToBody":""},on:{"onConfirm":_vm.dialogConfirm}}),_c('FlowFormAuth',{ref:"flowFormAuth",on:{"on-form-auth":_vm.onFormAuth}}),_c('FlowFormExtraPropSet',{ref:"flowFormExtraPropSet",on:{"formPropSetConfirm":_vm.formPropSetConfirm}})],1)}
var staticRenderFns = []


// CONCATENATED MODULE: ./src/components/form/FlowFormConfig.vue?vue&type=template&id=30db8ce5&scoped=true&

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

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.json.stringify.js
var es_json_stringify = __webpack_require__("d331b");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.function.name.js
var es_function_name = __webpack_require__("868d");

// EXTERNAL MODULE: ./src/helper/eventBus.js
var eventBus = __webpack_require__("6e6e");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/lodash/merge.js
var merge = __webpack_require__("1fcb");
var merge_default = /*#__PURE__*/__webpack_require__.n(merge);

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--13-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/thread-loader/dist/cjs.js!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/babel-loader/lib!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/form/FlowFormConfig.vue?vue&type=script&lang=js&







//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//



var FlowFormAuth = function FlowFormAuth() {
  return __webpack_require__.e(/* import() */ 22).then(__webpack_require__.bind(null, "132a"));
};

var FlowFormExtraPropSet = function FlowFormExtraPropSet() {
  return __webpack_require__.e(/* import() */ 18).then(__webpack_require__.bind(null, "22e9"));
};

var EipFormDialog = function EipFormDialog() {
  return __webpack_require__.e(/* import() */ 20).then(__webpack_require__.bind(null, "725f"));
};

/* harmony default export */ var FlowFormConfigvue_type_script_lang_js_ = ({
  props: {
    labelWidth: {
      type: String,
      default: '100px'
    },
    defId: String,
    bpmnId: String,
    title: String,
    formType: String,
    nodeId: String,
    defkey: String,
    id: String,
    type: String
  },
  components: {
    FlowFormAuth: FlowFormAuth,
    FlowFormExtraPropSet: FlowFormExtraPropSet,
    EipFormDialog: EipFormDialog
  },
  data: function data() {
    return {
      tempSettting: {},
      configData: null,
      bpmForm: {
        pc: {
          type: 'INNER'
        },
        mb: {
          type: 'INNER'
        }
      },
      elementId: '',
      showAuthorizeSubData: false,
      formDialogVisible: false,
      formListData: [],
      tableColumns: [{
        prop: 'formKey',
        label: '表单key'
      }, {
        prop: 'name',
        label: '表单名称',
        width: '300'
      }, {
        prop: 'version',
        label: '版本号'
      }],
      pageResult: {
        page: 1,
        pageSize: 50,
        total: 0
      },
      curSelectForm: {},
      files: []
    };
  },
  watch: {
    bpmForm: {
      handler: function handler(newValue, oldValue) {// this.updateForm();
      },
      deep: true
    },
    id: {
      immediate: true,
      handler: function handler(val) {
        if (val && val.length) {
          this.elementId = val;
          this.resetFormList();
        }
      },
      deep: true
    },
    bpmnId: {
      handler: function handler(val) {
        val && this.resetFormList();
      },
      deep: true
    }
  },
  methods: {
    resetFormList: function resetFormList() {
      var _this = this;

      var defConfigData = window.bpmnInstances.configData.defConfigData;
      this.configData = window.bpmnInstances.configData;

      if (!defConfigData || !defConfigData[this.elementId] || !defConfigData[this.elementId].form) {
        this.bpmForm.pc = {
          type: 'INNER'
        };
        this.$forceUpdate();
      } else {
        setTimeout(function () {
          _this.bpmForm.pc = defConfigData[_this.elementId].form && defConfigData[_this.elementId].form.pc;

          _this.$forceUpdate();
        }, 300);
      }
    },
    updateElementPCFormKey: function updateElementPCFormKey(form, action) {
      var bpmnElement = window.bpmnInstances.bpmnElement;
      window.bpmnInstances.modeling && window.bpmnInstances.modeling.updateProperties(bpmnElement, {
        formKey: form.formValue
      });
      this.configData.defConfigData[this.elementId] = {
        form: {
          pc: form
        }
      };
      eventBus["a" /* EventBus */].$emit('on:config-update', this.configData, action);
    },
    dialogCancel: function dialogCancel() {},
    // 表单权限
    onFormAuth: function onFormAuth(formAuthData) {
      var configData = this.configData || {};
      configData.defConfigData[this.elementId] = merge_default()(configData.defConfigData[this.elementId] || {}, {
        permission: formAuthData.permission
      });
      eventBus["a" /* EventBus */].$emit('on:config-update', configData);
    },
    formPropSetConfirm: function formPropSetConfirm(conf) {
      this.bpmForm.pc.formExtraConf = JSON.stringify(conf);
    },
    setFormExtraConf: function setFormExtraConf() {
      var param = {
        formkey: this.bpmForm.pc.formValue,
        propConf: this.bpmForm.pc.formExtraConf
      };
      this.$refs.flowFormExtraPropSet.showDialog(param);
    },
    dialogConfirm: function dialogConfirm(data) {
      var _this2 = this;

      if (data && data.length > 0) {
        data = data[0];

        if (this.curSelectForm.formValue && this.curSelectForm.formValue !== data.formKey) {
          var this_ = this;
          this.$confirm('更换表单将会清除之前的表单配置，是否确认更换？', '提示', {
            cancelButtonText: '取消',
            confirmButtonText: '确定',
            type: 'warning',
            closeOnClickModal: false
          }).then(function () {
            _this2.clearForm(this_.curSelectForm, function () {
              this_.curSelectForm.formValue = data.formKey;
              this_.curSelectForm.name = data.name;
              this_.formDialogVisible = false;
              this_.updateElementPCFormKey(this_.curSelectForm, 'NEW');
              /**更新提交数据时：表示全新，还是合并数据*/

              this_.$forceUpdate();
            });
          });
        } else {
          this.curSelectForm.formValue = data.formKey;
          this.curSelectForm.name = data.name;
          this.formDialogVisible = false;
          this.updateElementPCFormKey(this.curSelectForm);
          this.$forceUpdate();
        }
      }
    },
    selectForm: function selectForm(form) {
      this.curSelectForm = form;
      this.$refs.eipFormDialog.showDialog();
    },
    formAuth: function formAuth() {
      var param = {
        // flowKey: this.flowModelId,
        formKey: this.bpmForm.pc.formValue,
        elementId: this.elementId,
        parentflowKey: '',
        type: this.formType
      };
      this.$refs.flowFormAuth.showDialog(param);
    },
    clearForm: function clearForm(form, callBack) {
      // TODO 暂时只考虑PC
      // 删除配置数据
      var configData = this.configData || {};

      if (configData.defConfigData && configData.defConfigData[this.elementId]) {
        var element = configData.defConfigData[this.elementId];
        if (element.form) delete configData.defConfigData[this.elementId].form;
        if (element.permission) delete configData.defConfigData[this.elementId].permission;
        window.bpmnInstances.configData = configData;
        this.configData = configData;
      } // 切换


      if (callBack) {
        callBack();
        this.configData.defConfigData[this.elementId]['form'] = {
          pc: this.curSelectForm
        };
      } else {
        // 直接清空
        this.bpmForm.pc = {
          type: 'INNER'
        };
        form.name = '';
        form.formValue = '';
      }

      eventBus["a" /* EventBus */].$emit('on:config-update', configData, '');
    },
    success: function success(response, file, fileList) {
      this.files = [];

      for (var i = 0; i < fileList.length; i++) {
        if (fileList[i].response) {
          var value = JSON.parse(fileList[i].response.value);
          var arrarFile = {};
          arrarFile.id = value.fileId;
          arrarFile.name = value.fileName;
          arrarFile.size = value.size;
          this.files.push(arrarFile);
        }
      }

      this.bpmForm.pc.helpFile = JSON.stringify(this.files);
    },
    handleRemove: function handleRemove(file, fileList) {
      this.bpmForm.pc.helpFile = '';
    }
  }
});
// CONCATENATED MODULE: ./src/components/form/FlowFormConfig.vue?vue&type=script&lang=js&
 /* harmony default export */ var form_FlowFormConfigvue_type_script_lang_js_ = (FlowFormConfigvue_type_script_lang_js_); 
// EXTERNAL MODULE: ./src/components/form/FlowFormConfig.vue?vue&type=style&index=0&id=30db8ce5&scoped=true&lang=css&
var FlowFormConfigvue_type_style_index_0_id_30db8ce5_scoped_true_lang_css_ = __webpack_require__("abb6");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/runtime/componentNormalizer.js
var componentNormalizer = __webpack_require__("2be6");

// CONCATENATED MODULE: ./src/components/form/FlowFormConfig.vue






/* normalize component */

var component = Object(componentNormalizer["a" /* default */])(
  form_FlowFormConfigvue_type_script_lang_js_,
  render,
  staticRenderFns,
  false,
  null,
  "30db8ce5",
  null
  
)

/* harmony default export */ var FlowFormConfig = __webpack_exports__["default"] = (component.exports);

/***/ }),

/***/ "abb6":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowFormConfig_vue_vue_type_style_index_0_id_30db8ce5_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("1afc");
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowFormConfig_vue_vue_type_style_index_0_id_30db8ce5_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowFormConfig_vue_vue_type_style_index_0_id_30db8ce5_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__);
/* unused harmony reexport * */


/***/ })

}]);