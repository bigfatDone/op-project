((typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] = (typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] || []).push([[21],{

/***/ "11ed":
/***/ (function(module, exports, __webpack_require__) {

"use strict";

var $ = __webpack_require__("6b1d");
var global = __webpack_require__("f498");
var toAbsoluteIndex = __webpack_require__("9a0f");
var toIntegerOrInfinity = __webpack_require__("9616");
var lengthOfArrayLike = __webpack_require__("0481");
var toObject = __webpack_require__("37d1");
var arraySpeciesCreate = __webpack_require__("6a86");
var createProperty = __webpack_require__("dac6");
var arrayMethodHasSpeciesSupport = __webpack_require__("189b");

var HAS_SPECIES_SUPPORT = arrayMethodHasSpeciesSupport('splice');

var TypeError = global.TypeError;
var max = Math.max;
var min = Math.min;
var MAX_SAFE_INTEGER = 0x1FFFFFFFFFFFFF;
var MAXIMUM_ALLOWED_LENGTH_EXCEEDED = 'Maximum allowed length exceeded';

// `Array.prototype.splice` method
// https://tc39.es/ecma262/#sec-array.prototype.splice
// with adding support of @@species
$({ target: 'Array', proto: true, forced: !HAS_SPECIES_SUPPORT }, {
  splice: function splice(start, deleteCount /* , ...items */) {
    var O = toObject(this);
    var len = lengthOfArrayLike(O);
    var actualStart = toAbsoluteIndex(start, len);
    var argumentsLength = arguments.length;
    var insertCount, actualDeleteCount, A, k, from, to;
    if (argumentsLength === 0) {
      insertCount = actualDeleteCount = 0;
    } else if (argumentsLength === 1) {
      insertCount = 0;
      actualDeleteCount = len - actualStart;
    } else {
      insertCount = argumentsLength - 2;
      actualDeleteCount = min(max(toIntegerOrInfinity(deleteCount), 0), len - actualStart);
    }
    if (len + insertCount - actualDeleteCount > MAX_SAFE_INTEGER) {
      throw TypeError(MAXIMUM_ALLOWED_LENGTH_EXCEEDED);
    }
    A = arraySpeciesCreate(O, actualDeleteCount);
    for (k = 0; k < actualDeleteCount; k++) {
      from = actualStart + k;
      if (from in O) createProperty(A, k, O[from]);
    }
    A.length = actualDeleteCount;
    if (insertCount < actualDeleteCount) {
      for (k = actualStart; k < len - actualDeleteCount; k++) {
        from = k + actualDeleteCount;
        to = k + insertCount;
        if (from in O) O[to] = O[from];
        else delete O[to];
      }
      for (k = len; k > len - actualDeleteCount + insertCount; k--) delete O[k - 1];
    } else if (insertCount > actualDeleteCount) {
      for (k = len - actualDeleteCount; k > actualStart; k--) {
        from = k + actualDeleteCount - 1;
        to = k + insertCount - 1;
        if (from in O) O[to] = O[from];
        else delete O[to];
      }
    }
    for (k = 0; k < insertCount; k++) {
      O[k + actualStart] = arguments[k + 2];
    }
    O.length = len - actualDeleteCount + insertCount;
    return A;
  }
});


/***/ }),

/***/ "872f":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js?{"cacheDirectory":"node_modules/.cache/vue-loader","cacheIdentifier":"51edeb7e-vue-loader-template"}!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/staff/FlowNodeUserConfig.vue?vue&type=template&id=401ff012&scoped=true&
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('div',{staticStyle:{"margin":"-8px 30px 10px"}},[_c('label',{staticClass:"el-form-item__label",staticStyle:{"float":"none"}},[_vm._v(_vm._s(_vm.title)+" "),_c('el-button',{staticStyle:{"padding":"6px 8px"},attrs:{"icon":"el-icon-plus"},on:{"click":function($event){return _vm.setNodeUser()}}})],1),(!_vm.nodeUsers || _vm.nodeUsers.length === 0)?_c('div',{staticClass:"alert-danger alert",staticStyle:{"padding":"0 10px","margin-top":"10px"}},[_vm._v(" 尚未配置节点人员，请添加人员设置 ")]):_vm._e(),_vm._l((_vm.nodeUsers),function(nodeCondition,$index){return _c('div',{key:$index,staticClass:"alert"},[_c('div',{staticStyle:{"float":"left","margin-left":"10px","font-size":"13px"}},[_vm._v(" "+_vm._s(nodeCondition.description)+" ")]),_c('div',{staticStyle:{"float":"right!important"}},[_c('el-button',{attrs:{"icon":"el-icon-edit"},on:{"click":function($event){return _vm.setNodeUser($index)}}}),_c('el-button',{attrs:{"icon":"el-icon-arrow-up"},on:{"click":function($event){return _vm.ArrayTool(_vm.nodeUsers, $index, 'up')}}}),_c('el-button',{attrs:{"icon":"el-icon-arrow-down"},on:{"click":function($event){return _vm.ArrayTool(_vm.nodeUsers, $index)}}}),_c('el-button',{attrs:{"icon":"el-icon-delete"},on:{"click":function($event){return _vm.nodeUsers.remove(_vm.nodeUsers[$index])}}})],1)])}),_c('FlowNodeUserCondition',{ref:"flowNodeUserCondition",on:{"nodeUserConditionConfirm":_vm.nodeUserConditionConfirm}})],2)}
var staticRenderFns = []


// CONCATENATED MODULE: ./src/components/staff/FlowNodeUserConfig.vue?vue&type=template&id=401ff012&scoped=true&

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/@babel/runtime/helpers/esm/defineProperty.js
var defineProperty = __webpack_require__("ce37");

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

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.array.join.js
var es_array_join = __webpack_require__("ef14");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.array.splice.js
var es_array_splice = __webpack_require__("11ed");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/web.dom-collections.for-each.js
var web_dom_collections_for_each = __webpack_require__("fa8c");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.json.stringify.js
var es_json_stringify = __webpack_require__("d331b");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/lodash/merge.js
var merge = __webpack_require__("1fcb");
var merge_default = /*#__PURE__*/__webpack_require__.n(merge);

// EXTERNAL MODULE: ./src/helper/eventBus.js
var eventBus = __webpack_require__("6e6e");

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--13-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/thread-loader/dist/cjs.js!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/babel-loader/lib!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/staff/FlowNodeUserConfig.vue?vue&type=script&lang=js&










//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//


var FlowNodeUserCondition = function FlowNodeUserCondition() {
  return __webpack_require__.e(/* import() */ 9).then(__webpack_require__.bind(null, "ba35"));
};


/* harmony default export */ var FlowNodeUserConfigvue_type_script_lang_js_ = ({
  props: ['defId', 'title', 'bpmnId', 'id', 'type'],
  components: {
    FlowNodeUserCondition: FlowNodeUserCondition
  },
  data: function data() {
    return {
      nodeUsers: [],
      curSetIndex: '-1',
      configData: null,
      elementId: '',
      defaultTaskForm: {
        assignee: '',
        candidateUsers: [],
        candidateGroups: [],
        dueDate: '',
        followUpDate: '',
        priority: ''
      }
    };
  },
  watch: {
    nodeUsers: {
      handler: function handler(newValue, oldValue) {
        var path = 'nodeSetData.nodeUserMap.' + this.bpmnId;
        var obj = {};
        obj[path] = newValue;
        newValue && this.updateElementTask('assignee', newValue);
      },
      deep: true
    },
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
  methods: {
    resetTaskForm: function resetTaskForm() {
      this.defConfigData = window.bpmnInstances.configData.defConfigData || {};
      this.configData = window.bpmnInstances.configData || null;

      if (!this.defConfigData || !this.defConfigData[this.elementId] || !this.defConfigData[this.elementId].user) {
        this.nodeUsers = [];
      } else {
        this.nodeUsers = this.defConfigData[this.elementId].user && this.defConfigData[this.elementId].user.assignee || [];
      }

      this.$forceUpdate();
    },
    updateElementTask: function updateElementTask(key, value) {
      var taskAttr = Object.create(null);

      if (value && value.length) {
        if (key === 'candidateUsers' || key === 'candidateGroups') {
          taskAttr[key] = value.length ? value.join() : null;
        } else {
          // TODO 填充到模型
          taskAttr[key] = value[0]['calcs'][0]['account'] || value[0]['calcs'][0]['pluginType'];
        }
      }

      var defConfigData = this.configData.defConfigData;
      defConfigData[this.elementId] = merge_default()(defConfigData[this.elementId] || {}, {
        user: Object(defineProperty["a" /* default */])({}, key, value)
      });
      var configData = merge_default()(this.configData, {
        defConfigData: defConfigData
      });
      window.bpmnInstances.modeling && window.bpmnInstances.modeling.updateProperties(this.bpmnElement, taskAttr);
      eventBus["a" /* EventBus */].$emit('on:config-update', configData);
    },
    dialogCancel: function dialogCancel() {},
    nodeUserConditionConfirm: function nodeUserConditionConfirm(res) {
      if (res.calcs) {
        if (this.curSetIndex !== '-1') {
          this.nodeUsers.splice(this.curSetIndex, 1, res);
        } else {
          this.nodeUsers.push(res);
        }

        this.updateElementTask('assignee', this.nodeUsers);
      }
    },
    ArrayTool: function ArrayTool(ary, idx, direct) {
      direct = direct || 'down';
      var part = ary[idx];

      if (!part || part.constructor !== Object && part.constructor !== Array) {
        return ary;
      }

      if (part.constructor === Object) {
        part = [part];
      }

      if (direct == 'up') {
        part.forEach(function (m) {
          var index = ary.indexOf(m, 1);

          if (index > 0) {
            var t = ary[index - 1];
            ary.splice(index - 1, 1, ary[index]);
            ary.splice(index, 1, t);
          }
        });
      } else if (direct == 'down') {
        for (var i = part.length - 1, m; m = part[i--];) {
          var index = ary.indexOf(m, 0);

          if (index > -1 && index < ary.length - 1) {
            var t = ary[index + 1];
            ary.splice(index + 1, 1, ary[index]);
            ary.splice(index, 1, t);
          }
        }
      }
    },
    setNodeUser: function setNodeUser(index) {
      var conf = {
        nodeId: this.elementId
      };

      if (index || index === 0) {
        this.curSetIndex = index;
        conf.userRule = JSON.parse(JSON.stringify(this.nodeUsers[index]));
      }

      this.$refs.flowNodeUserCondition.showDialog(conf);
    }
  }
});
// CONCATENATED MODULE: ./src/components/staff/FlowNodeUserConfig.vue?vue&type=script&lang=js&
 /* harmony default export */ var staff_FlowNodeUserConfigvue_type_script_lang_js_ = (FlowNodeUserConfigvue_type_script_lang_js_); 
// EXTERNAL MODULE: ./src/components/staff/FlowNodeUserConfig.vue?vue&type=style&index=0&id=401ff012&scoped=true&lang=css&
var FlowNodeUserConfigvue_type_style_index_0_id_401ff012_scoped_true_lang_css_ = __webpack_require__("e320");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/runtime/componentNormalizer.js
var componentNormalizer = __webpack_require__("2be6");

// CONCATENATED MODULE: ./src/components/staff/FlowNodeUserConfig.vue






/* normalize component */

var component = Object(componentNormalizer["a" /* default */])(
  staff_FlowNodeUserConfigvue_type_script_lang_js_,
  render,
  staticRenderFns,
  false,
  null,
  "401ff012",
  null
  
)

/* harmony default export */ var FlowNodeUserConfig = __webpack_exports__["default"] = (component.exports);

/***/ }),

/***/ "b933":
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin

/***/ }),

/***/ "e320":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowNodeUserConfig_vue_vue_type_style_index_0_id_401ff012_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("b933");
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowNodeUserConfig_vue_vue_type_style_index_0_id_401ff012_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowNodeUserConfig_vue_vue_type_style_index_0_id_401ff012_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__);
/* unused harmony reexport * */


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