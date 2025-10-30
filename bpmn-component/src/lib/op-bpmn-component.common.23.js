((typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] = (typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] || []).push([[23],{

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

/***/ "6307":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_Selector_vue_vue_type_style_index_0_id_282b726a_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("4869");
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_Selector_vue_vue_type_style_index_0_id_282b726a_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_Selector_vue_vue_type_style_index_0_id_282b726a_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0__);
/* unused harmony reexport * */


/***/ })

}]);