((typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] = (typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] || []).push([[11,23],{

/***/ "07d9":
/***/ (function(module, exports, __webpack_require__) {

exports.nextTick = function nextTick(fn) {
    var args = Array.prototype.slice.call(arguments);
    args.shift();
    setTimeout(function () {
        fn.apply(null, args);
    }, 0);
};

exports.platform = exports.arch = 
exports.execPath = exports.title = 'browser';
exports.pid = 1;
exports.browser = true;
exports.env = {};
exports.argv = [];

exports.binding = function (name) {
	throw new Error('No such module. (Possibly not yet loaded)')
};

(function () {
    var cwd = '/';
    var path;
    exports.cwd = function () { return cwd };
    exports.chdir = function (dir) {
        if (!path) path = __webpack_require__("a0d5");
        cwd = path.resolve(dir, cwd);
    };
})();

exports.exit = exports.kill = 
exports.umask = exports.dlopen = 
exports.uptime = exports.memoryUsage = 
exports.uvCounters = function() {};
exports.features = {};


/***/ }),

/***/ "2d51":
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin

/***/ }),

/***/ "2e26":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js?{"cacheDirectory":"node_modules/.cache/vue-loader","cacheIdentifier":"51edeb7e-vue-loader-template"}!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/common/Selector.vue?vue&type=template&id=282b726a&scoped=true&
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('el-container',{staticStyle:{"background":"#fff","width":"100%","border":"1px solid #eee"}},[_c('el-container',[_c('el-header',{staticClass:"middle-header"},[_c('div',{staticStyle:{"padding":"10px 0","display":"flex","justify-content":"flex-start"}},[_c('el-input',{staticStyle:{"max-width":"236px"},attrs:{"size":"small","clearable":"","placeholder":_vm.searchPlaceholder,"prefix-icon":"el-icon-search"},on:{"clear":_vm.clear},nativeOn:{"keyup":function($event){if(!$event.type.indexOf('key')&&_vm._k($event.keyCode,"enter",13,$event.key,"Enter")){ return null; }return _vm.search.apply(null, arguments)}},model:{value:(_vm.searchWord),callback:function ($$v) {_vm.searchWord=$$v},expression:"searchWord"}}),_c('el-button',{staticStyle:{"margin-left":"20px"},attrs:{"size":"small","type":"primary","icon":"el-icon-search","disabled":_vm.loading},on:{"click":_vm.search}},[_vm._v("查询")]),_c('el-button',{attrs:{"size":"small","disabled":_vm.loading,"icon":"el-icon-refresh"},on:{"click":_vm.reset}},[_vm._v("重置")])],1)]),_c('el-main',{staticStyle:{"padding":"0"}},[_c('el-table',{directives:[{name:"loading",rawName:"v-loading",value:(_vm.loading),expression:"loading"}],ref:"selectorTable",staticClass:"selector-table",attrs:{"data":_vm.data,"stripe":"","border":"","height":"490","highlight-current-row":_vm.single,"size":"small"},on:{"row-click":_vm.handleRowClick,"select":_vm.handleTableSelect,"select-all":_vm.handleTableSelect}},[(!this.single)?_c('el-table-column',{attrs:{"type":"selection","align":"center","width":"45"}}):_vm._e(),(this.single)?_c('el-table-column',{attrs:{"align":"center","width":"60"},scopedSlots:_vm._u([{key:"default",fn:function(scope){return [_c('el-radio',{attrs:{"label":scope.row.id},model:{value:(_vm.selectedId),callback:function ($$v) {_vm.selectedId=$$v},expression:"selectedId"}})]}}],null,false,2510255007)}):_vm._e(),_c('el-table-column',{attrs:{"type":"index","width":"60","align":"center","label":"序号"}}),_vm._l((_vm.tableColumns),function(column,index){return _c('el-table-column',{key:index,attrs:{"prop":column.prop,"label":column.label,"width":column.width},scopedSlots:_vm._u([{key:"default",fn:function(scope){return [(column.type == 'timestamp')?_c('div',{staticClass:"cell"},[_vm._v(" "+_vm._s(_vm._f("dateformat")(scope.row[column.prop],'YYYY-MM-DD HH:mm:ss'))+" ")]):_c('div',{staticClass:"cell"},[_vm._v(_vm._s(scope.row[column.prop]))])]}}],null,true)})})],2)],1),_c('el-footer',{attrs:{"height":"50px"}},[_c('el-row',{staticStyle:{"height":"50px","align-items":"center"},attrs:{"type":"flex","justify":"end"}},[_c('el-pagination',{attrs:{"small":"","disabled":_vm.loading,"current-page":_vm.pagination.page,"page-sizes":[10, 50, 100, 200, 300],"page-size":_vm.pagination.pageSize,"pager-count":5,"layout":"total, sizes, prev, pager, next ,jumper","total":_vm.pagination.total},on:{"size-change":_vm.handleSizeChange,"current-change":_vm.handleCurrentChange}})],1)],1)],1),_c('el-aside',{staticClass:"right-aside",attrs:{"width":"80px"}},[_c('div',{staticClass:"button-group"},[_c('el-button',{attrs:{"size":"small"},on:{"click":function($event){return _vm.move('up')}}},[_vm._v("上移")]),_c('el-button',{attrs:{"size":"small"},on:{"click":function($event){return _vm.move('down')}}},[_vm._v("下移")]),_c('el-button',{attrs:{"size":"small"},on:{"click":_vm.removeSelected}},[_vm._v("删除")]),_c('el-button',{attrs:{"size":"small"},on:{"click":_vm.clearAllSelects}},[_vm._v("清空")])],1)]),_c('el-aside',{staticClass:"select-aside",attrs:{"width":"170px"}},[_c('el-header',{staticClass:"select-header"},[_c('span',{staticStyle:{"font-size":"14px"}},[_vm._v("已选择")])]),_c('div',{staticClass:"select-tree-div"},[_c('el-tree',{ref:"selectTree",attrs:{"small":"","node-key":"id","props":_vm.treeProps,"data":_vm.selects,"show-checkbox":"","check-on-click-node":""}})],1)],1)],1)}
var staticRenderFns = []


// CONCATENATED MODULE: ./src/components/common/Selector.vue?vue&type=template&id=282b726a&scoped=true&

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/@babel/runtime/helpers/esm/toConsumableArray.js + 3 modules
var toConsumableArray = __webpack_require__("7c6c");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/@babel/runtime/helpers/esm/objectSpread2.js
var objectSpread2 = __webpack_require__("0b38");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.object.to-string.js
var es_object_to_string = __webpack_require__("ef1f");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/web.dom-collections.for-each.js
var web_dom_collections_for_each = __webpack_require__("fa8c");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.array.concat.js
var es_array_concat = __webpack_require__("d86f");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.regexp.exec.js
var es_regexp_exec = __webpack_require__("2aa5");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.string.split.js
var es_string_split = __webpack_require__("62c8");

// EXTERNAL MODULE: ./src/helper/utils.js
var utils = __webpack_require__("89df");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/timers-browserify/main.js
var main = __webpack_require__("fd0a");

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--13-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/thread-loader/dist/cjs.js!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/babel-loader/lib!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/common/Selector.vue?vue&type=script&lang=js&







//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//


/* harmony default export */ var Selectorvue_type_script_lang_js_ = ({
  name: 'op-selector',
  props: {
    searchPlaceholder: {
      type: String,
      default: ''
    },
    selectLabel: {
      type: String,
      default: 'name'
    },
    tableColumns: {
      type: Array,
      default: function _default() {
        return [];
      }
    },
    value: {
      type: Array,
      default: function _default() {
        return [];
      }
    },
    data: Array,
    single: {
      type: Boolean,
      default: false
    },
    //服务端分页
    pagination: {
      type: Object,
      default: function _default() {
        return {
          page: 1,
          pageSize: 50,
          total: 31214,
          showTotal: true
        };
      }
    },
    quickSearchProps: {
      type: [String, Array],
      required: true
    }
  },
  data: function data() {
    return {
      loading: false,
      searchWord: null,
      //客户端分页
      paging: {
        page: 1,
        pageSize: 50
      },
      selectedId: null,
      selects: []
    };
  },
  computed: {
    treeProps: function treeProps() {
      return {
        label: this.selectLabel
      };
    }
  },
  watch: {
    data: function data(newVal) {
      if (newVal && newVal.length > 0) {
        this.syncCheckedStatus();
      }
    }
  },
  created: function created() {
    // 组件初始化时，复制一份分页信息
    this.oldPaging = Object(objectSpread2["a" /* default */])({}, this.paging);
  },
  methods: {
    // 同步已选行到已选数据中去
    syncSelection2selects: function syncSelection2selects() {
      // 复制一份当前已选数据
      var tmpSelects = Object(toConsumableArray["a" /* default */])(this.selects); // 先将当前页中的数据从已选数据中移除


      this.data.forEach(function (m) {
        tmpSelects.remove(m);
      }); // 将剩余的已选数据与当前页选中的数据合并

      tmpSelects = [].concat(Object(toConsumableArray["a" /* default */])(tmpSelects), Object(toConsumableArray["a" /* default */])(this.$refs.selectorTable.selection)); // 数组去重

      this.selects = tmpSelects.unique('id');
    },
    // 同步已选数据在Table中的选中状态
    syncCheckedStatus: function syncCheckedStatus() {
      var _this = this;

      this.selectedId = null;

      if (this.single) {
        this.selects.length === 1 && (this.selectedId = this.selects[0].id);
      } else {
        if (!this.$refs.selectorTable || !this.$refs.selectorTable.selection) {
          throw '未获取到数据列表，无法选择数据。';
        }

        this.$refs.selectorTable.clearSelection();
        this.selects.length > 0 && Object(main["setTimeout"])(function () {
          _this.selects.forEach(function (m) {
            if (_this.data.some(function (n) {
              return utils["a" /* default */].objectEquals(m, n);
            })) {
              _this.$refs.selectorTable.toggleRowSelection(m);
            }
          });
        });
      }
    },
    onShow: function onShow(initSelectors) {
      // 每一次显示选择器时，重置当前选中数据为外部的v-model对象
      if (!initSelectors) {
        this.selects = Object(toConsumableArray["a" /* default */])(this.value);
      } else {
        this.selects = initSelectors;
      }

      this.reset();
    },
    onHide: function onHide(sure) {
      // 在隐藏选择器时，如果点击的是确定按钮，则将当前选中数据更新到外部的v-model对象上
      if (sure) {
        this.$emit('input', this.selects);
      }
    },
    getQueryFilter: function getQueryFilter() {
      var _this2 = this;

      var queryFilter = {
        querys: [],
        pageBean: this.paging
      };

      if (this.quickSearchProps && this.quickSearchProps.constructor == String && this.searchWord) {
        //有搜索条件时重置分页
        queryFilter.pageBean.page = 1;
        var props = this.quickSearchProps.split(',');
        props.forEach(function (item) {
          var query = {
            property: item,
            value: _this2.searchWord,
            group: 'main',
            operation: 'LIKE',
            relation: 'OR'
          };
          queryFilter.querys.push(query);
        });
      }

      return queryFilter;
    },
    // 加载数据，根据当前的搜索关键词及分页条件
    load: function load() {
      var _this3 = this;

      this.loading = true;
      this.$emit('load', this.getQueryFilter(), function () {
        _this3.loading = false;
      });
    },
    // 搜索事件
    search: function search() {
      if (this.loading) {
        return;
      }

      this.paging = this.oldPaging;
      this.load();
    },
    // 重置事件
    reset: function reset() {
      this.$emit('reset');
      this.searchWord = null;
      this.paging = this.oldPaging;
      this.load();
    },
    clear: function clear() {
      this.reset();
    },
    handleRowClick: function handleRowClick(row, column, event) {
      var _this4 = this;

      if (this.single) {
        this.selects = [row];
        this.selectedId = row.id;
      } else {
        if (!this.$refs.selectorTable || !this.$refs.selectorTable.selection) {
          throw '未获取到数据列表，无法选择数据。';
        }

        var _tag = true;
        this.$refs.selectorTable.selection.forEach(function (m) {
          if (m === row) {
            // 已选中该行时，取消选中状态
            _this4.$refs.selectorTable.toggleRowSelection(row, false);

            _tag = false;
          }
        }); // 非取消选中情况下，将当前行设置为选中状态

        _tag && this.$refs.selectorTable.toggleRowSelection(row);
        this.syncSelection2selects();
      }
    },
    handleTableSelect: function handleTableSelect() {
      this.syncSelection2selects();
    },
    handleSizeChange: function handleSizeChange(size) {
      this.paging.pageSize = size;
      this.load();
    },
    handleCurrentChange: function handleCurrentChange(currentPage) {
      this.paging.page = currentPage;
      this.load();
    },
    move: function move(direct) {
      var _this5 = this;

      var selectedAry = this.$refs.selectTree.getCheckedNodes(); // 将调整顺序之后的数组赋值给Tree

      this.selects = utils["a" /* default */].arrayMove(this.selects, selectedAry, direct);
      Object(main["setTimeout"])(function () {
        // 调整顺序后恢复勾选状态
        _this5.$refs.selectTree.setCheckedNodes(selectedAry);
      });
    },
    removeSelected: function removeSelected() {
      var _this6 = this;

      var selectedAry = this.$refs.selectTree.getCheckedNodes();
      selectedAry.forEach(function (item) {
        _this6.selects.remove(item);
      });
      this.syncCheckedStatus();
    },
    clearAllSelects: function clearAllSelects() {
      this.selects = [];
      this.syncCheckedStatus();
    }
  }
});
// CONCATENATED MODULE: ./src/components/common/Selector.vue?vue&type=script&lang=js&
 /* harmony default export */ var common_Selectorvue_type_script_lang_js_ = (Selectorvue_type_script_lang_js_); 
// EXTERNAL MODULE: ./src/components/common/Selector.vue?vue&type=style&index=0&id=282b726a&lang=scss&scoped=true&
var Selectorvue_type_style_index_0_id_282b726a_lang_scss_scoped_true_ = __webpack_require__("6307");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/runtime/componentNormalizer.js
var componentNormalizer = __webpack_require__("2be6");

// CONCATENATED MODULE: ./src/components/common/Selector.vue






/* normalize component */

var component = Object(componentNormalizer["a" /* default */])(
  common_Selectorvue_type_script_lang_js_,
  render,
  staticRenderFns,
  false,
  null,
  "282b726a",
  null
  
)

/* harmony default export */ var Selector = __webpack_exports__["default"] = (component.exports);

/***/ }),

/***/ "4869":
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin

/***/ }),

/***/ "4d61":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_UcOrgSelector_vue_vue_type_style_index_0_id_0a384858_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("d22f");
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_UcOrgSelector_vue_vue_type_style_index_0_id_0a384858_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_UcOrgSelector_vue_vue_type_style_index_0_id_0a384858_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0__);
/* unused harmony reexport * */


/***/ }),

/***/ "6307":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_Selector_vue_vue_type_style_index_0_id_282b726a_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("4869");
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_Selector_vue_vue_type_style_index_0_id_282b726a_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_Selector_vue_vue_type_style_index_0_id_282b726a_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0__);
/* unused harmony reexport * */


/***/ }),

/***/ "8082":
/***/ (function(module, exports, __webpack_require__) {

/* WEBPACK VAR INJECTION */(function(global, process) {(function (global, undefined) {
    "use strict";

    if (global.setImmediate) {
        return;
    }

    var nextHandle = 1; // Spec says greater than zero
    var tasksByHandle = {};
    var currentlyRunningATask = false;
    var doc = global.document;
    var registerImmediate;

    function setImmediate(callback) {
      // Callback can either be a function or a string
      if (typeof callback !== "function") {
        callback = new Function("" + callback);
      }
      // Copy function arguments
      var args = new Array(arguments.length - 1);
      for (var i = 0; i < args.length; i++) {
          args[i] = arguments[i + 1];
      }
      // Store and register the task
      var task = { callback: callback, args: args };
      tasksByHandle[nextHandle] = task;
      registerImmediate(nextHandle);
      return nextHandle++;
    }

    function clearImmediate(handle) {
        delete tasksByHandle[handle];
    }

    function run(task) {
        var callback = task.callback;
        var args = task.args;
        switch (args.length) {
        case 0:
            callback();
            break;
        case 1:
            callback(args[0]);
            break;
        case 2:
            callback(args[0], args[1]);
            break;
        case 3:
            callback(args[0], args[1], args[2]);
            break;
        default:
            callback.apply(undefined, args);
            break;
        }
    }

    function runIfPresent(handle) {
        // From the spec: "Wait until any invocations of this algorithm started before this one have completed."
        // So if we're currently running a task, we'll need to delay this invocation.
        if (currentlyRunningATask) {
            // Delay by doing a setTimeout. setImmediate was tried instead, but in Firefox 7 it generated a
            // "too much recursion" error.
            setTimeout(runIfPresent, 0, handle);
        } else {
            var task = tasksByHandle[handle];
            if (task) {
                currentlyRunningATask = true;
                try {
                    run(task);
                } finally {
                    clearImmediate(handle);
                    currentlyRunningATask = false;
                }
            }
        }
    }

    function installNextTickImplementation() {
        registerImmediate = function(handle) {
            process.nextTick(function () { runIfPresent(handle); });
        };
    }

    function canUsePostMessage() {
        // The test against `importScripts` prevents this implementation from being installed inside a web worker,
        // where `global.postMessage` means something completely different and can't be used for this purpose.
        if (global.postMessage && !global.importScripts) {
            var postMessageIsAsynchronous = true;
            var oldOnMessage = global.onmessage;
            global.onmessage = function() {
                postMessageIsAsynchronous = false;
            };
            global.postMessage("", "*");
            global.onmessage = oldOnMessage;
            return postMessageIsAsynchronous;
        }
    }

    function installPostMessageImplementation() {
        // Installs an event handler on `global` for the `message` event: see
        // * https://developer.mozilla.org/en/DOM/window.postMessage
        // * http://www.whatwg.org/specs/web-apps/current-work/multipage/comms.html#crossDocumentMessages

        var messagePrefix = "setImmediate$" + Math.random() + "$";
        var onGlobalMessage = function(event) {
            if (event.source === global &&
                typeof event.data === "string" &&
                event.data.indexOf(messagePrefix) === 0) {
                runIfPresent(+event.data.slice(messagePrefix.length));
            }
        };

        if (global.addEventListener) {
            global.addEventListener("message", onGlobalMessage, false);
        } else {
            global.attachEvent("onmessage", onGlobalMessage);
        }

        registerImmediate = function(handle) {
            global.postMessage(messagePrefix + handle, "*");
        };
    }

    function installMessageChannelImplementation() {
        var channel = new MessageChannel();
        channel.port1.onmessage = function(event) {
            var handle = event.data;
            runIfPresent(handle);
        };

        registerImmediate = function(handle) {
            channel.port2.postMessage(handle);
        };
    }

    function installReadyStateChangeImplementation() {
        var html = doc.documentElement;
        registerImmediate = function(handle) {
            // Create a <script> element; its readystatechange event will be fired asynchronously once it is inserted
            // into the document. Do so, thus queuing up the task. Remember to clean up once it's been called.
            var script = doc.createElement("script");
            script.onreadystatechange = function () {
                runIfPresent(handle);
                script.onreadystatechange = null;
                html.removeChild(script);
                script = null;
            };
            html.appendChild(script);
        };
    }

    function installSetTimeoutImplementation() {
        registerImmediate = function(handle) {
            setTimeout(runIfPresent, 0, handle);
        };
    }

    // If supported, we should attach to the prototype of global, since that is where setTimeout et al. live.
    var attachTo = Object.getPrototypeOf && Object.getPrototypeOf(global);
    attachTo = attachTo && attachTo.setTimeout ? attachTo : global;

    // Don't get fooled by e.g. browserify environments.
    if ({}.toString.call(global.process) === "[object process]") {
        // For Node.js before 0.9
        installNextTickImplementation();

    } else if (canUsePostMessage()) {
        // For non-IE10 modern browsers
        installPostMessageImplementation();

    } else if (global.MessageChannel) {
        // For web workers, where supported
        installMessageChannelImplementation();

    } else if (doc && "onreadystatechange" in doc.createElement("script")) {
        // For IE 6–8
        installReadyStateChangeImplementation();

    } else {
        // For older browsers
        installSetTimeoutImplementation();
    }

    attachTo.setImmediate = setImmediate;
    attachTo.clearImmediate = clearImmediate;
}(typeof self === "undefined" ? typeof global === "undefined" ? this : global : self));

/* WEBPACK VAR INJECTION */}.call(this, __webpack_require__("7d15"), __webpack_require__("07d9")))

/***/ }),

/***/ "a0d5":
/***/ (function(module, exports, __webpack_require__) {

/* WEBPACK VAR INJECTION */(function(process) {// .dirname, .basename, and .extname methods are extracted from Node.js v8.11.1,
// backported and transplited with Babel, with backwards-compat fixes

// Copyright Joyent, Inc. and other Node contributors.
//
// Permission is hereby granted, free of charge, to any person obtaining a
// copy of this software and associated documentation files (the
// "Software"), to deal in the Software without restriction, including
// without limitation the rights to use, copy, modify, merge, publish,
// distribute, sublicense, and/or sell copies of the Software, and to permit
// persons to whom the Software is furnished to do so, subject to the
// following conditions:
//
// The above copyright notice and this permission notice shall be included
// in all copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS
// OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
// MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN
// NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
// DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
// OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE
// USE OR OTHER DEALINGS IN THE SOFTWARE.

// resolves . and .. elements in a path array with directory names there
// must be no slashes, empty elements, or device names (c:\) in the array
// (so also no leading and trailing slashes - it does not distinguish
// relative and absolute paths)
function normalizeArray(parts, allowAboveRoot) {
  // if the path tries to go above the root, `up` ends up > 0
  var up = 0;
  for (var i = parts.length - 1; i >= 0; i--) {
    var last = parts[i];
    if (last === '.') {
      parts.splice(i, 1);
    } else if (last === '..') {
      parts.splice(i, 1);
      up++;
    } else if (up) {
      parts.splice(i, 1);
      up--;
    }
  }

  // if the path is allowed to go above the root, restore leading ..s
  if (allowAboveRoot) {
    for (; up--; up) {
      parts.unshift('..');
    }
  }

  return parts;
}

// path.resolve([from ...], to)
// posix version
exports.resolve = function() {
  var resolvedPath = '',
      resolvedAbsolute = false;

  for (var i = arguments.length - 1; i >= -1 && !resolvedAbsolute; i--) {
    var path = (i >= 0) ? arguments[i] : process.cwd();

    // Skip empty and invalid entries
    if (typeof path !== 'string') {
      throw new TypeError('Arguments to path.resolve must be strings');
    } else if (!path) {
      continue;
    }

    resolvedPath = path + '/' + resolvedPath;
    resolvedAbsolute = path.charAt(0) === '/';
  }

  // At this point the path should be resolved to a full absolute path, but
  // handle relative paths to be safe (might happen when process.cwd() fails)

  // Normalize the path
  resolvedPath = normalizeArray(filter(resolvedPath.split('/'), function(p) {
    return !!p;
  }), !resolvedAbsolute).join('/');

  return ((resolvedAbsolute ? '/' : '') + resolvedPath) || '.';
};

// path.normalize(path)
// posix version
exports.normalize = function(path) {
  var isAbsolute = exports.isAbsolute(path),
      trailingSlash = substr(path, -1) === '/';

  // Normalize the path
  path = normalizeArray(filter(path.split('/'), function(p) {
    return !!p;
  }), !isAbsolute).join('/');

  if (!path && !isAbsolute) {
    path = '.';
  }
  if (path && trailingSlash) {
    path += '/';
  }

  return (isAbsolute ? '/' : '') + path;
};

// posix version
exports.isAbsolute = function(path) {
  return path.charAt(0) === '/';
};

// posix version
exports.join = function() {
  var paths = Array.prototype.slice.call(arguments, 0);
  return exports.normalize(filter(paths, function(p, index) {
    if (typeof p !== 'string') {
      throw new TypeError('Arguments to path.join must be strings');
    }
    return p;
  }).join('/'));
};


// path.relative(from, to)
// posix version
exports.relative = function(from, to) {
  from = exports.resolve(from).substr(1);
  to = exports.resolve(to).substr(1);

  function trim(arr) {
    var start = 0;
    for (; start < arr.length; start++) {
      if (arr[start] !== '') break;
    }

    var end = arr.length - 1;
    for (; end >= 0; end--) {
      if (arr[end] !== '') break;
    }

    if (start > end) return [];
    return arr.slice(start, end - start + 1);
  }

  var fromParts = trim(from.split('/'));
  var toParts = trim(to.split('/'));

  var length = Math.min(fromParts.length, toParts.length);
  var samePartsLength = length;
  for (var i = 0; i < length; i++) {
    if (fromParts[i] !== toParts[i]) {
      samePartsLength = i;
      break;
    }
  }

  var outputParts = [];
  for (var i = samePartsLength; i < fromParts.length; i++) {
    outputParts.push('..');
  }

  outputParts = outputParts.concat(toParts.slice(samePartsLength));

  return outputParts.join('/');
};

exports.sep = '/';
exports.delimiter = ':';

exports.dirname = function (path) {
  if (typeof path !== 'string') path = path + '';
  if (path.length === 0) return '.';
  var code = path.charCodeAt(0);
  var hasRoot = code === 47 /*/*/;
  var end = -1;
  var matchedSlash = true;
  for (var i = path.length - 1; i >= 1; --i) {
    code = path.charCodeAt(i);
    if (code === 47 /*/*/) {
        if (!matchedSlash) {
          end = i;
          break;
        }
      } else {
      // We saw the first non-path separator
      matchedSlash = false;
    }
  }

  if (end === -1) return hasRoot ? '/' : '.';
  if (hasRoot && end === 1) {
    // return '//';
    // Backwards-compat fix:
    return '/';
  }
  return path.slice(0, end);
};

function basename(path) {
  if (typeof path !== 'string') path = path + '';

  var start = 0;
  var end = -1;
  var matchedSlash = true;
  var i;

  for (i = path.length - 1; i >= 0; --i) {
    if (path.charCodeAt(i) === 47 /*/*/) {
        // If we reached a path separator that was not part of a set of path
        // separators at the end of the string, stop now
        if (!matchedSlash) {
          start = i + 1;
          break;
        }
      } else if (end === -1) {
      // We saw the first non-path separator, mark this as the end of our
      // path component
      matchedSlash = false;
      end = i + 1;
    }
  }

  if (end === -1) return '';
  return path.slice(start, end);
}

// Uses a mixed approach for backwards-compatibility, as ext behavior changed
// in new Node.js versions, so only basename() above is backported here
exports.basename = function (path, ext) {
  var f = basename(path);
  if (ext && f.substr(-1 * ext.length) === ext) {
    f = f.substr(0, f.length - ext.length);
  }
  return f;
};

exports.extname = function (path) {
  if (typeof path !== 'string') path = path + '';
  var startDot = -1;
  var startPart = 0;
  var end = -1;
  var matchedSlash = true;
  // Track the state of characters (if any) we see before our first dot and
  // after any path separator we find
  var preDotState = 0;
  for (var i = path.length - 1; i >= 0; --i) {
    var code = path.charCodeAt(i);
    if (code === 47 /*/*/) {
        // If we reached a path separator that was not part of a set of path
        // separators at the end of the string, stop now
        if (!matchedSlash) {
          startPart = i + 1;
          break;
        }
        continue;
      }
    if (end === -1) {
      // We saw the first non-path separator, mark this as the end of our
      // extension
      matchedSlash = false;
      end = i + 1;
    }
    if (code === 46 /*.*/) {
        // If this is our first dot, mark it as the start of our extension
        if (startDot === -1)
          startDot = i;
        else if (preDotState !== 1)
          preDotState = 1;
    } else if (startDot !== -1) {
      // We saw a non-dot and non-path separator before our dot, so we should
      // have a good chance at having a non-empty extension
      preDotState = -1;
    }
  }

  if (startDot === -1 || end === -1 ||
      // We saw a non-dot character immediately before the dot
      preDotState === 0 ||
      // The (right-most) trimmed path component is exactly '..'
      preDotState === 1 && startDot === end - 1 && startDot === startPart + 1) {
    return '';
  }
  return path.slice(startDot, end);
};

function filter (xs, f) {
    if (xs.filter) return xs.filter(f);
    var res = [];
    for (var i = 0; i < xs.length; i++) {
        if (f(xs[i], i, xs)) res.push(xs[i]);
    }
    return res;
}

// String.prototype.substr - negative index don't work in IE8
var substr = 'ab'.substr(-1) === 'b'
    ? function (str, start, len) { return str.substr(start, len) }
    : function (str, start, len) {
        if (start < 0) start = str.length + start;
        return str.substr(start, len);
    }
;

/* WEBPACK VAR INJECTION */}.call(this, __webpack_require__("07d9")))

/***/ }),

/***/ "a3c8":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_OpTree_vue_vue_type_style_index_0_id_b7d1d6bc_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("2d51");
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_OpTree_vue_vue_type_style_index_0_id_b7d1d6bc_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_OpTree_vue_vue_type_style_index_0_id_b7d1d6bc_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__);
/* unused harmony reexport * */


/***/ }),

/***/ "a8bf":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js?{"cacheDirectory":"node_modules/.cache/vue-loader","cacheIdentifier":"51edeb7e-vue-loader-template"}!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/tree/OpTree.vue?vue&type=template&id=b7d1d6bc&scoped=true&
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('div',[(_vm.supportFilter)?_c('div',{staticClass:"tree-header flex"},[_c('el-input',{attrs:{"placeholder":"请输入过滤条件","clearable":""},model:{value:(_vm.filterText),callback:function ($$v) {_vm.filterText=$$v},expression:"filterText"}},[_c('i',{staticClass:"el-input__icon el-icon-search",attrs:{"slot":"prefix"},slot:"prefix"})]),_c('div',{class:_vm.isIeExplorer ? 'tree-button-group is-ie-explorer flex' : 'tree-button-group flex'},[_c('i',{class:{ 'icon-zhankai': !_vm.isExpand, 'icon-shouqi': _vm.isExpand },attrs:{"title":_vm.isExpand ? '收起' : '展开'},on:{"click":_vm.handleExpandCollapse}}),_c('i',{staticClass:"icon-sync",class:{ 'icon-spin': _vm.loading },attrs:{"title":"刷新"},on:{"click":_vm.refresh}})])],1):_vm._e(),_c('el-tree',{ref:"elTree",style:({ background: _vm.supportFilter ? '#fafafa' : '' }),attrs:{"data":_vm.data,"props":_vm.props,"default-expand-all":_vm.defaultExpandAll,"filter-node-method":_vm.filterNode,"load":_vm.load,"lazy":_vm.lazy,"show-checkbox":_vm.showCheckbox,"accordion":_vm.accordion,"node-key":_vm.nodeKey,"default-expanded-keys":_vm.defaultExpandedKeys,"highlight-current":_vm.highlightCurrent,"render-after-expand":_vm.renderAfterExpand,"render-content":_vm.renderContent,"check-on-click-node":_vm.checkOnClickNode,"auto-expand-parent":_vm.autoExpandParent,"check-strictly":_vm.checkStrictly,"current-node-key":_vm.currentNodeKey,"indent":_vm.indent,"icon-class":_vm.iconClass,"draggable":_vm.draggable,"allow-drag":_vm.allowDrag,"allow-drop":_vm.allowDrop,"expand-on-click-node":_vm.expandOnClickNode,"default-checked-keys":_vm.defaultCheckedKeys},on:{"node-click":_vm.handleNodeClick,"node-contextmenu":_vm.nodeContextmenu,"check-change":_vm.checkChange,"check":_vm.check,"current-change":_vm.currentChange,"node-expand":_vm.nodeExpand,"node-collapse":_vm.nodeCollapse,"node-drag-start":_vm.nodeDragStart,"node-drag-enter":_vm.nodeDragEnter,"node-drag-leave":_vm.nodeDragLeave,"node-drag-over":_vm.nodeDragOver,"node-drag-end":_vm.nodeDragEnd,"node-drop":_vm.nodeDrop},scopedSlots:_vm._u([{key:"default",fn:function(ref){
var node = ref.node;
var data = ref.data;
return _vm._t("default",function(){return [_c('span',{staticClass:"custom-tree-node"},[_c('span',{staticClass:"el-tree-node__label show-ellipsis",class:{ 'full-width': !_vm.showMoreButton },attrs:{"title":node.label}},[_vm._v(_vm._s(node.label))]),(_vm.showMoreButton)?_c('i',{staticClass:"icon-more",attrs:{"title":"更多操作"}}):_vm._e()])]},{"node":node,"data":data})}}],null,true)})],1)}
var staticRenderFns = []


// CONCATENATED MODULE: ./src/components/tree/OpTree.vue?vue&type=template&id=b7d1d6bc&scoped=true&

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.number.constructor.js
var es_number_constructor = __webpack_require__("e94e");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.array.filter.js
var es_array_filter = __webpack_require__("2d6d");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.object.to-string.js
var es_object_to_string = __webpack_require__("ef1f");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/timers-browserify/main.js
var main = __webpack_require__("fd0a");

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--13-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/thread-loader/dist/cjs.js!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/babel-loader/lib!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/tree/OpTree.vue?vue&type=script&lang=js&



//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//

/* harmony default export */ var OpTreevue_type_script_lang_js_ = ({
  name: 'op-tree',
  props: {
    data: Array,
    load: {
      type: Function
    },
    lazy: {
      type: Boolean,
      default: false
    },
    accordion: {
      type: Boolean,
      default: false
    },
    showCheckbox: {
      type: Boolean,
      default: false
    },
    defaultExpandAll: {
      type: Boolean,
      default: false
    },
    props: {
      type: Object,
      default: function _default() {
        return {
          children: 'children',
          label: 'label'
        };
      }
    },
    supportFilter: {
      type: Boolean,
      default: false
    },
    showMoreButton: {
      type: Boolean,
      default: false
    },
    iconClass: {
      type: String
    },
    nodeKey: {
      type: String
    },
    defaultExpandedKeys: {
      type: Array
    },
    highlightCurrent: {
      type: Boolean,
      default: false
    },
    renderAfterExpand: {
      type: Boolean,
      default: true
    },
    renderContent: {
      type: Function
    },
    checkOnClickNode: {
      type: Boolean,
      default: false
    },
    autoExpandParent: {
      type: Boolean,
      default: true
    },
    checkStrictly: {
      type: Boolean,
      default: false
    },
    currentNodeKey: {
      type: [String, Number]
    },
    indent: {
      type: Number,
      default: 16
    },
    draggable: {
      type: Boolean,
      default: false
    },
    allowDrag: {
      type: Function
    },
    allowDrop: {
      type: Function
    },
    expandOnClickNode: {
      type: Boolean,
      default: true
    },
    defaultCheckedKeys: {
      type: Array,
      default: function _default() {
        return [];
      }
    }
  },
  watch: {
    filterText: function filterText(val) {
      this.$refs.elTree.filter(val);
    },
    defaultCheckedKeys: function defaultCheckedKeys(val) {
      this.$refs.elTree.setCheckedKeys(val);
    }
  },
  methods: {
    filterNode: function filterNode(value, data) {
      if (!value) return true;
      return data[this.props.label].indexOf(value) !== -1;
    },
    handleNodeClick: function handleNodeClick(data, node, nodeComponent) {
      this.$emit('node-click', data, node, nodeComponent);
    },
    nodeContextmenu: function nodeContextmenu(event, data, node, nodeComponent) {
      this.$emit('node-contextmenu', event, data, node, nodeComponent);
    },
    checkChange: function checkChange(data, isChecked, hasChildChecked) {
      this.$emit('check-change', data, isChecked, hasChildChecked);
    },
    check: function check(data, checkedObj) {
      this.$emit('check', data, checkedObj);
    },
    currentChange: function currentChange(data, node) {
      this.$emit('current-change', data, node);
    },
    nodeExpand: function nodeExpand(data, node, nodeComponent) {
      this.$emit('node-expand', data, node, nodeComponent);
    },
    nodeCollapse: function nodeCollapse(data, node, nodeComponent) {
      this.$emit('node-collapse', data, node, nodeComponent);
    },
    nodeDragStart: function nodeDragStart(node, event) {
      this.$emit('node-drag-start', node, event);
    },
    nodeDragEnter: function nodeDragEnter(dragNode, enterNode, event) {
      this.$emit('node-drag-enter', dragNode, enterNode, event);
    },
    nodeDragLeave: function nodeDragLeave(dragNode, enterNode, event) {
      this.$emit('node-drag-leave', dragNode, enterNode, event);
    },
    nodeDragOver: function nodeDragOver(dragNode, enterNode, event) {
      this.$emit('node-drag-over', dragNode, enterNode, event);
    },
    nodeDragEnd: function nodeDragEnd(dragNode, endNode, position, event) {
      this.$emit('node-drag-end', dragNode, endNode, position, event);
    },
    nodeDrop: function nodeDrop(dragNode, endNode, position, event) {
      this.$emit('node-drop', dragNode, endNode, position, event);
    },
    // 树状菜单的全部展开和收起
    handleExpandCollapse: function handleExpandCollapse() {
      this.isExpand = !this.isExpand;
      var elTree = this.$refs.elTree;

      for (var i = 0; i < elTree.store._getAllNodes().length; i++) {
        elTree.store._getAllNodes()[i].expanded = this.isExpand;
      }
    },
    refresh: function refresh() {
      var _this = this;

      this.loading = true;
      this.$emit('refresh', function () {
        _this.loading = false;
        _this.isExpand = _this.defaultExpandAll;
      });
      Object(main["setTimeout"])(function () {
        _this.loading = false;
        _this.isExpand = _this.defaultExpandAll;
      }, 5000);
    }
  },
  data: function data() {
    return {
      filterText: '',
      isExpand: this.defaultExpandAll,
      isIeExplorer: false,
      loading: false,
      defaultProps: {
        children: 'children',
        label: 'label'
      }
    };
  },
  mounted: function mounted() {
    if (!!window.ActiveXObject || 'ActiveXObject' in window) {
      this.isIeExplorer = true;
    }
  }
});
// CONCATENATED MODULE: ./src/components/tree/OpTree.vue?vue&type=script&lang=js&
 /* harmony default export */ var tree_OpTreevue_type_script_lang_js_ = (OpTreevue_type_script_lang_js_); 
// EXTERNAL MODULE: ./src/components/tree/OpTree.vue?vue&type=style&index=0&id=b7d1d6bc&scoped=true&lang=css&
var OpTreevue_type_style_index_0_id_b7d1d6bc_scoped_true_lang_css_ = __webpack_require__("a3c8");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/runtime/componentNormalizer.js
var componentNormalizer = __webpack_require__("2be6");

// CONCATENATED MODULE: ./src/components/tree/OpTree.vue






/* normalize component */

var component = Object(componentNormalizer["a" /* default */])(
  tree_OpTreevue_type_script_lang_js_,
  render,
  staticRenderFns,
  false,
  null,
  "b7d1d6bc",
  null
  
)

/* harmony default export */ var OpTree = __webpack_exports__["a"] = (component.exports);

/***/ }),

/***/ "bfc9":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js?{"cacheDirectory":"node_modules/.cache/vue-loader","cacheIdentifier":"51edeb7e-vue-loader-template"}!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/common/OpFieldTail.vue?vue&type=template&id=7c1d4c40&scoped=true&
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('span',[(_vm.hasErrors)?_c('small',{staticClass:"el-form-item__error"},[_vm._v(_vm._s(_vm.errorMessage))]):_vm._e(),(_vm.readonly && _vm.tagFormatValue.length == 0)?_c('span',{staticClass:"field-tail"},[_vm._v(" "+_vm._s(_vm.inputValue)+" "),_vm._t("append")],2):_vm._e(),(_vm.readonly && _vm.tagFormatValue.constructor == Array && _vm.tagFormatValue.length > 0)?_c('span',_vm._l((_vm.tagFormatValue),function(label,index){return _c('span',{key:index},[_vm._v(_vm._s(label))])}),0):_vm._e()])}
var staticRenderFns = []


// CONCATENATED MODULE: ./src/components/common/OpFieldTail.vue?vue&type=template&id=7c1d4c40&scoped=true&

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.number.constructor.js
var es_number_constructor = __webpack_require__("e94e");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.array.concat.js
var es_array_concat = __webpack_require__("d86f");

// EXTERNAL MODULE: ./src/helper/utils.js
var utils = __webpack_require__("89df");

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--13-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/thread-loader/dist/cjs.js!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/babel-loader/lib!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/common/OpFieldTail.vue?vue&type=script&lang=js&


//
//
//
//
//
//
//
//
//
//
//
//

/* harmony default export */ var OpFieldTailvue_type_script_lang_js_ = ({
  name: 'op-field-tail',
  props: {
    fieldName: {
      type: String,
      required: true
    },
    readonly: {
      type: Boolean,
      default: false
    },
    inputValue: {
      type: [String, Number, Object, Array, Boolean]
    },
    tagFormatValue: {
      type: [Array],
      default: function _default() {
        return [];
      }
    }
  },
  data: function data() {
    return {
      scopeName: null
    };
  },
  computed: {
    fieldScopePath: function fieldScopePath() {
      var path = this.fieldName;

      if (this.scopeName) {
        path = "".concat(this.scopeName, ".").concat(this.fieldName);
      }

      return path;
    },
    hasErrors: function hasErrors() {
      return this.errors && this.errors.has(this.fieldScopePath);
    },
    errorMessage: function errorMessage() {
      return this.errors.first(this.fieldScopePath);
    }
  },
  mounted: function mounted() {
    this.scopeName = utils["a" /* default */].getSomeAttributeFromParentElement(this.$el.parentElement, 'data-vv-scope');
  },
  created: function created() {
    this.$validator = this.$root.$validator;
  }
});
// CONCATENATED MODULE: ./src/components/common/OpFieldTail.vue?vue&type=script&lang=js&
 /* harmony default export */ var common_OpFieldTailvue_type_script_lang_js_ = (OpFieldTailvue_type_script_lang_js_); 
// EXTERNAL MODULE: ./src/components/common/OpFieldTail.vue?vue&type=style&index=0&id=7c1d4c40&lang=scss&scoped=true&
var OpFieldTailvue_type_style_index_0_id_7c1d4c40_lang_scss_scoped_true_ = __webpack_require__("cb3c");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/runtime/componentNormalizer.js
var componentNormalizer = __webpack_require__("2be6");

// CONCATENATED MODULE: ./src/components/common/OpFieldTail.vue






/* normalize component */

var component = Object(componentNormalizer["a" /* default */])(
  common_OpFieldTailvue_type_script_lang_js_,
  render,
  staticRenderFns,
  false,
  null,
  "7c1d4c40",
  null
  
)

/* harmony default export */ var OpFieldTail = __webpack_exports__["a"] = (component.exports);

/***/ }),

/***/ "cb3c":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_OpFieldTail_vue_vue_type_style_index_0_id_7c1d4c40_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("d38b");
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_OpFieldTail_vue_vue_type_style_index_0_id_7c1d4c40_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_OpFieldTail_vue_vue_type_style_index_0_id_7c1d4c40_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0__);
/* unused harmony reexport * */


/***/ }),

/***/ "d22f":
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin

/***/ }),

/***/ "d38b":
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin

/***/ }),

/***/ "ebd2":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js?{"cacheDirectory":"node_modules/.cache/vue-loader","cacheIdentifier":"51edeb7e-vue-loader-template"}!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/staff/selector/UcOrgSelector.vue?vue&type=template&id=0a384858&scoped=true&
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('div',{staticClass:"inputs"},[(!_vm.isDialog)?_c('div',{staticClass:"el-select",staticStyle:{"width":"100%","min-width":"180px"},on:{"click":_vm.showDialog}},[_c('div',{ref:"tagSpans",class:{
        'el-select__tags_readonly': !_vm.inputWriteable,
        'el-select__tags': _vm.inputWriteable
      },staticStyle:{"width":"calc(100% - 25px)"}},[_c('span',_vm._l((_vm.selectors),function(item,index){return _c('span',{key:index,staticClass:"el-tag el-tag--info el-tag--small",on:{"click":function($event){$event.stopPropagation();}}},[_c('span',{staticClass:"el-select__tags-text"},[_vm._v(_vm._s(item.name))]),(_vm.inputWriteable)?_c('i',{staticClass:"el-tag__close el-icon-close",on:{"click":function($event){return _vm.handleRemove(item)}}}):_vm._e()])}),0)]),(_vm.inputWriteable)?_c('div',{staticClass:"el-input el-input--suffix"},[_c('input',{directives:[{name:"model",rawName:"v-model",value:(_vm.value),expression:"value"}],ref:"inputEl",staticClass:"el-input__inner",style:({ height: _vm.inputSuffixHeight + 'px' }),attrs:{"type":"text","readonly":"readonly","name":_vm.inputName,"autocomplete":"off","placeholder":_vm.placeholder},domProps:{"value":(_vm.value)},on:{"input":function($event){if($event.target.composing){ return; }_vm.value=$event.target.value}}}),_c('span',{staticClass:"el-input__suffix"},[_c('span',{staticClass:"el-input__suffix-inner"},[_c('i',{staticClass:"el-input__icon icon-department",style:({
              fontSize: '17px',
              lineHeight: _vm.inputSuffixHeight + 'px'
            })})])])]):_vm._e()]):_vm._e(),(!_vm.isDialog)?_c('op-field-tail',{attrs:{"fieldName":_vm.inputName,"inputValue":_vm.value}}):_vm._e(),_c('el-dialog',{attrs:{"title":"选择组织","visible":_vm.dialogVisible,"width":"80%","top":"10vh","before-close":_vm.handleClose,"close-on-click-modal":false,"append-to-body":_vm.appendToBody},on:{"update:visible":function($event){_vm.dialogVisible=$event}}},[_c('el-container',[_c('el-aside',{staticClass:"left-aside",attrs:{"width":"240px"}},[_c('el-card',{staticClass:"box-card org-find-card",attrs:{"shadow":"never"}},[_c('el-scrollbar',{staticStyle:{"height":"500px","width":"98%","overflow":"auto"}},[_c('op-tree',{ref:"tree",staticClass:"org-tree",attrs:{"data":_vm.orgs,"default-expand-all":false,"highlight-current":true,"props":{ children: 'children', label: 'name', isLeaf: 'leaf' },"node-key":_vm.nodeKey,"default-expanded-keys":_vm.defaultExpandedKeys,"accordion":""},on:{"node-click":_vm.handleNodeClick}})],1)],1)],1),_c('op-selector',{ref:"selector",attrs:{"data":_vm.data,"pagination":_vm.pagination,"table-columns":_vm.tableColumns,"select-label":_vm.selectLabel,"quick-search-props":_vm.quickSearchProps,"single":_vm.single,"search-placeholder":"名称、编码、路径"},on:{"load":_vm.load},model:{value:(_vm.selectors),callback:function ($$v) {_vm.selectors=$$v},expression:"selectors"}})],1),_c('span',{staticClass:"dialog-footer",attrs:{"slot":"footer"},slot:"footer"},[_c('el-button',{attrs:{"type":"primary","size":"small"},on:{"click":_vm.handleDialogSure}},[_vm._v("确 定")]),_c('el-button',{attrs:{"size":"small"},on:{"click":_vm.handleDialogCancel}},[_vm._v("取 消")])],1)],1)],1)}
var staticRenderFns = []


// CONCATENATED MODULE: ./src/components/staff/selector/UcOrgSelector.vue?vue&type=template&id=0a384858&scoped=true&

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.object.to-string.js
var es_object_to_string = __webpack_require__("ef1f");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/web.dom-collections.for-each.js
var web_dom_collections_for_each = __webpack_require__("fa8c");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.function.name.js
var es_function_name = __webpack_require__("868d");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.array.join.js
var es_array_join = __webpack_require__("ef14");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.string.trim.js
var es_string_trim = __webpack_require__("b55a");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.regexp.exec.js
var es_regexp_exec = __webpack_require__("2aa5");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.string.split.js
var es_string_split = __webpack_require__("62c8");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/timers-browserify/main.js
var main = __webpack_require__("fd0a");

// EXTERNAL MODULE: ./src/helper/utils.js
var utils = __webpack_require__("89df");

// EXTERNAL MODULE: ./src/components/common/Selector.vue + 4 modules
var Selector = __webpack_require__("2e26");

// EXTERNAL MODULE: ./src/components/common/OpFieldTail.vue + 4 modules
var OpFieldTail = __webpack_require__("bfc9");

// EXTERNAL MODULE: ./src/components/tree/OpTree.vue + 4 modules
var OpTree = __webpack_require__("a8bf");

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--13-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/thread-loader/dist/cjs.js!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/babel-loader/lib!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/staff/selector/UcOrgSelector.vue?vue&type=script&lang=js&







//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//





/* harmony default export */ var UcOrgSelectorvue_type_script_lang_js_ = ({
  name: 'uc-org-selector',
  props: {
    orgs: {
      type: Array,
      default: function _default() {
        return [];
      }
    },
    validate: [String, Object],
    value: String,
    name: String,
    placeholder: {
      type: String,
      default: '请输入内容'
    },
    permission: {
      type: String,
      default: 'w',
      validator: function validator(value) {
        return ['b', 'w', 'r', 'n'].indexOf(value) !== -1;
      }
    },
    single: {
      type: Boolean,
      default: false
    },
    isDialog: {
      type: Boolean,
      default: false
    },
    config: Object,
    data: {
      type: Array,
      default: function _default() {
        return [];
      }
    },
    tableColumns: {
      type: Array,
      default: function _default() {
        return [];
      }
    },
    pagination: {
      type: Object,
      default: function _default() {
        return {
          page: 1,
          pageSize: 50,
          total: 0
        };
      }
    },
    selectLabel: {
      type: String,
      default: 'name'
    },
    quickSearchProps: {
      type: String,
      required: true
    },
    nodeKey: {
      type: String,
      default: 'id'
    },
    appendToBody: {
      type: Boolean,
      default: false
    }
  },
  components: {
    OpSelector: Selector["default"],
    OpFieldTail: OpFieldTail["a" /* default */],
    OpTree: OpTree["a" /* default */]
  },
  data: function data() {
    return {
      inputName: null,
      inputSuffixHeight: 30,
      defaultExpandedKeys: ['-1'],
      selectors: [],
      dialogVisible: false
    };
  },
  computed: {
    inputWriteable: function inputWriteable() {
      return utils["a" /* default */].getWriteable(this.permission);
    },
    inputValidate: function inputValidate() {
      return utils["a" /* default */].addRequiredOrNot(this.permission, this.validate, this);
    }
  },
  watch: {
    // 当所选择的数据发生变化时，同步到v-model中
    selectors: function selectors(newVal) {
      var _this = this;

      var ary = [],
          idAry = [],
          codeAry = [],
          nameAry = [];

      if (newVal && newVal.constructor === Array && newVal.length > 0) {
        newVal.forEach(function (m) {
          ary.push(m.name);

          if (utils["a" /* default */].hasOwnPropertyCall(m, 'id')) {
            idAry.push(m.id);
          }

          if (utils["a" /* default */].hasOwnPropertyCall(m, 'code')) {
            codeAry.push(m.code);
          }

          if (utils["a" /* default */].hasOwnPropertyCall(m, 'name')) {
            nameAry.push(m.name);
          }
        });
      }

      if (this.config) {
        // 配置了id的绑定关系，则回填到指定属性上
        if (utils["a" /* default */].hasOwnPropertyCall(this.config, 'id')) {
          utils["a" /* default */].setValueByConfigKey(this, this.config, 'id', idAry.join(','));
        } // 配置了code的绑定关系，则回填到指定的属性上


        if (utils["a" /* default */].hasOwnPropertyCall(this.config, 'code')) {
          utils["a" /* default */].setValueByConfigKey(this, this.config, 'code', codeAry.join(','));
        } // 配置了name的绑定关系，则回填到指定的属性上


        if (utils["a" /* default */].hasOwnPropertyCall(this.config, 'name')) {
          utils["a" /* default */].setValueByConfigKey(this, this.config, 'name', nameAry.join(','));
        }
      } // 通过valueChange事件发布值变更消息


      this.$emit('valueChange', ary.join(','));
      Object(main["setTimeout"])(function () {
        _this.calacInputSuffixHeight();

        if (_this.$refs.inputEl) {
          _this.$refs.inputEl.focus();

          _this.$refs.inputEl.blur();
        }
      }, 10);
    },
    value: function value(newVal) {
      // 父级传递进来的value发生变更时，需要同步到当前所选数据中
      this.valueInit();
    }
  },
  mounted: function mounted() {
    // 组件第一次挂载时，同步value到当前所选数据中
    this.valueInit();
  },
  created: function created() {
    this.inputName = this.name ? this.name : utils["a" /* default */].getName();
    this.$validator = this.$root.$validator;
  },
  methods: {
    // 同步value到当前所选数据中
    valueInit: function valueInit() {
      var tmpAry = [];

      if (this.value) {
        var idAry = [],
            codeAry = [],
            nameAry = [];

        if (this.config) {
          // 配置了id绑定关系，则获取id的值
          if (utils["a" /* default */].hasOwnPropertyCall(this.config, 'id')) {
            var idVal = utils["a" /* default */].getValueByConfigKey(this, this.config, 'id');

            if (idVal) {
              idAry = idVal.split(',').trim();
            }
          } // 配置了name绑定关系，则获取name的值


          if (utils["a" /* default */].hasOwnPropertyCall(this.config, 'name')) {
            var nameVal = utils["a" /* default */].getValueByConfigKey(this, this.config, 'name');

            if (nameVal) {
              nameAry = nameVal.split(',').trim();
            }
          } // 配置了code绑定关系，则获取code的值


          if (utils["a" /* default */].hasOwnPropertyCall(this.config, 'code')) {
            var codeVal = utils["a" /* default */].getValueByConfigKey(this, this.config, 'code');

            if (codeVal) {
              codeAry = codeVal.split(',').trim();
            }
          }
        } // 将name、id、code从逗号分割的字符串解析为json对象格式的数组


        var valAry = this.value.split(',').trim();
        valAry.forEach(function (m, index) {
          var item = {
            name: m
          };

          if (idAry.length > index) {
            item['id'] = idAry[index];
          }

          if (nameAry.length > index) {
            item['name'] = nameAry[index];
          }

          if (codeAry.length > index) {
            item['code'] = codeAry[index];
          }

          tmpAry.push(item);
        });
      } // 对数组做深度对比，如果值不完全相等，则进行赋值操作


      if (!utils["a" /* default */].arrayEquals(tmpAry, this.selectors)) {
        this.selectors = tmpAry;
      }
    },
    showDialog: function showDialog() {
      var _this2 = this;

      if (!this.inputWriteable) {
        return;
      }

      this.dialogVisible = true;
      Object(main["setTimeout"])(function () {
        _this2.$refs.selector.onShow();
      });
    },
    handleClose: function handleClose(done) {
      this.$refs.selector.onHide();
      done && done();
    },
    handleDialogSure: function handleDialogSure() {
      this.dialogVisible = false;
      this.$refs.selector.onHide(true);
      this.$emit('onConfirm', this.selectors);
    },
    handleDialogCancel: function handleDialogCancel() {
      this.dialogVisible = false;
      this.$refs.selector.onHide();
    },
    handleRemove: function handleRemove(item) {
      this.selectors.remove(item);
    },
    // 更新当前输入框的高度来适配已选数据的高度
    calacInputSuffixHeight: function calacInputSuffixHeight() {
      if (!this.$refs.tagSpans) return;

      if (this.$refs.tagSpans.offsetHeight) {
        this.inputSuffixHeight = this.$refs.tagSpans.offsetHeight + 5;
      } else {
        this.inputSuffixHeight = 30;
      }
    },
    load: function load(param, cb) {
      this.$emit('load', param, cb);
    },
    handleNodeClick: function handleNodeClick(data) {
      this.$emit('loadOrgs', data);
    }
  }
});
// CONCATENATED MODULE: ./src/components/staff/selector/UcOrgSelector.vue?vue&type=script&lang=js&
 /* harmony default export */ var selector_UcOrgSelectorvue_type_script_lang_js_ = (UcOrgSelectorvue_type_script_lang_js_); 
// EXTERNAL MODULE: ./src/components/staff/selector/UcOrgSelector.vue?vue&type=style&index=0&id=0a384858&lang=scss&scoped=true&
var UcOrgSelectorvue_type_style_index_0_id_0a384858_lang_scss_scoped_true_ = __webpack_require__("4d61");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/runtime/componentNormalizer.js
var componentNormalizer = __webpack_require__("2be6");

// CONCATENATED MODULE: ./src/components/staff/selector/UcOrgSelector.vue






/* normalize component */

var component = Object(componentNormalizer["a" /* default */])(
  selector_UcOrgSelectorvue_type_script_lang_js_,
  render,
  staticRenderFns,
  false,
  null,
  "0a384858",
  null
  
)

/* harmony default export */ var UcOrgSelector = __webpack_exports__["default"] = (component.exports);

/***/ }),

/***/ "fd0a":
/***/ (function(module, exports, __webpack_require__) {

/* WEBPACK VAR INJECTION */(function(global) {var scope = (typeof global !== "undefined" && global) ||
            (typeof self !== "undefined" && self) ||
            window;
var apply = Function.prototype.apply;

// DOM APIs, for completeness

exports.setTimeout = function() {
  return new Timeout(apply.call(setTimeout, scope, arguments), clearTimeout);
};
exports.setInterval = function() {
  return new Timeout(apply.call(setInterval, scope, arguments), clearInterval);
};
exports.clearTimeout =
exports.clearInterval = function(timeout) {
  if (timeout) {
    timeout.close();
  }
};

function Timeout(id, clearFn) {
  this._id = id;
  this._clearFn = clearFn;
}
Timeout.prototype.unref = Timeout.prototype.ref = function() {};
Timeout.prototype.close = function() {
  this._clearFn.call(scope, this._id);
};

// Does not start the time, just sets up the members needed.
exports.enroll = function(item, msecs) {
  clearTimeout(item._idleTimeoutId);
  item._idleTimeout = msecs;
};

exports.unenroll = function(item) {
  clearTimeout(item._idleTimeoutId);
  item._idleTimeout = -1;
};

exports._unrefActive = exports.active = function(item) {
  clearTimeout(item._idleTimeoutId);

  var msecs = item._idleTimeout;
  if (msecs >= 0) {
    item._idleTimeoutId = setTimeout(function onTimeout() {
      if (item._onTimeout)
        item._onTimeout();
    }, msecs);
  }
};

// setimmediate attaches itself to the global object
__webpack_require__("8082");
// On some exotic environments, it's not clear which object `setimmediate` was
// able to install onto.  Search each possibility in the same order as the
// `setimmediate` library.
exports.setImmediate = (typeof self !== "undefined" && self.setImmediate) ||
                       (typeof global !== "undefined" && global.setImmediate) ||
                       (this && this.setImmediate);
exports.clearImmediate = (typeof self !== "undefined" && self.clearImmediate) ||
                         (typeof global !== "undefined" && global.clearImmediate) ||
                         (this && this.clearImmediate);

/* WEBPACK VAR INJECTION */}.call(this, __webpack_require__("7d15")))

/***/ })

}]);