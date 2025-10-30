((typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] = (typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] || []).push([[20],{

/***/ "725f":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js?{"cacheDirectory":"node_modules/.cache/vue-loader","cacheIdentifier":"51edeb7e-vue-loader-template"}!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/form/EipFormDialog.vue?vue&type=template&id=1038369d&scoped=true&
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('op-tree-list-dialog',{ref:"htTreeListDialog",attrs:{"single":_vm.single,"data":_vm.data,"table-columns":_vm.tableColumns,"pagination":_vm.pagination,"tree-data":_vm.treeData,"default-expanded-keys":['7'],"dialog-title":"选择表单","quickSearchProps":"name,formKey","search-placeholder":"表单名称、表单key","destroy-on-close":_vm.destroyOnClose,"append-to-body":_vm.appendToBody},on:{"load":_vm.handleLoad,"loadListData":_vm.loadListData,"onConfirm":_vm.onConfirm,"reset":_vm.reset}})}
var staticRenderFns = []


// CONCATENATED MODULE: ./src/components/form/EipFormDialog.vue?vue&type=template&id=1038369d&scoped=true&

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/@babel/runtime/helpers/esm/asyncToGenerator.js
var asyncToGenerator = __webpack_require__("42c2");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/regenerator-runtime/runtime.js
var runtime = __webpack_require__("df26");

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

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.array.map.js
var es_array_map = __webpack_require__("cfce");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.function.name.js
var es_function_name = __webpack_require__("868d");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.array.concat.js
var es_array_concat = __webpack_require__("d86f");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.promise.finally.js
var es_promise_finally = __webpack_require__("41ab");

// EXTERNAL MODULE: ./src/api/index.js + 9 modules
var api = __webpack_require__("365c");

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--13-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/thread-loader/dist/cjs.js!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/babel-loader/lib!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/form/EipFormDialog.vue?vue&type=script&lang=js&











//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//


var OpTreeListDialog = function OpTreeListDialog() {
  return Promise.all(/* import() */[__webpack_require__.e(6), __webpack_require__.e(0), __webpack_require__.e(14)]).then(__webpack_require__.bind(null, "4279"));
};

/* harmony default export */ var EipFormDialogvue_type_script_lang_js_ = ({
  name: 'eip-form-dialog',
  props: {
    value: Array,
    name: String,
    single: Boolean,
    formType: {
      type: String,
      default: 'pc'
    },
    appendToBody: {
      type: Boolean,
      default: false
    },
    destroyOnClose: {
      type: Boolean,
      default: false
    }
  },
  components: {
    OpTreeListDialog: OpTreeListDialog
  },
  data: function data() {
    return {
      data: [],
      treeData: null,
      tableColumns: [{
        prop: 'formKey',
        label: '表单key'
      }, {
        prop: 'name',
        label: '表单名称'
      }, {
        prop: 'version',
        label: '版本号'
      }],
      pagination: {
        page: 1,
        pageSize: 1,
        total: 0
      },
      typeIdQuery: null
    };
  },
  methods: {
    loadTreeData: function loadTreeData() {
      var _this = this;

      return Object(asyncToGenerator["a" /* default */])( /*#__PURE__*/regeneratorRuntime.mark(function _callee() {
        var _yield$_this$$request, status, data;

        return regeneratorRuntime.wrap(function _callee$(_context) {
          while (1) {
            switch (_context.prev = _context.next) {
              case 0:
                _context.next = 2;
                return _this.$request().post(api["d" /* Tag */].listBySystemPlatformQry, {
                  systemPlatform: 'miop-workflow'
                });

              case 2:
                _yield$_this$$request = _context.sent;
                status = _yield$_this$$request.status;
                data = _yield$_this$$request.data;

                if (status) {
                  _this.treeData = data.map(function (item) {
                    item.canAction = false;
                    item.name = "\u3010".concat(item.appCode, "\u3011").concat(item.appName);
                    item.value = item.appCode;
                    item.children = item.children ? item.children.map(function (child) {
                      child.canAction = false;
                      child && child.appCodes && (child.appCode = child.appCodes[0]);
                      return child;
                    }) : [];
                    return item;
                  });
                }

              case 6:
              case "end":
                return _context.stop();
            }
          }
        }, _callee);
      }))();
    },
    showDialog: function showDialog() {
      this.loadTreeData();
      this.$refs.htTreeListDialog.showDialog();
    },
    handleLoad: function handleLoad(param, cb) {
      var _this2 = this;

      return Object(asyncToGenerator["a" /* default */])( /*#__PURE__*/regeneratorRuntime.mark(function _callee2() {
        var _yield$_this2$$reques, status, data, total, size, current, pages;

        return regeneratorRuntime.wrap(function _callee2$(_context2) {
          while (1) {
            switch (_context2.prev = _context2.next) {
              case 0:
                if (_this2.typeIdQuery) {
                  param.querys.push(_this2.typeIdQuery);
                } // 参数说明  url  requestBodyParam  requestParam


                _context2.next = 3;
                return _this2.$request().post(api["b" /* Form */].pageFindByCriteria, {
                  status: 'deploy',
                  formType: _this2.formType,
                  versionType: 'MASTER'
                }).finally(function () {
                  return cb();
                });

              case 3:
                _yield$_this2$$reques = _context2.sent;
                status = _yield$_this2$$reques.status;
                data = _yield$_this2$$reques.data;
                total = _yield$_this2$$reques.total;
                size = _yield$_this2$$reques.size;
                current = _yield$_this2$$reques.current;
                pages = _yield$_this2$$reques.pages;

                if (status) {
                  _this2.data = data.records;
                  _this2.pagination = {
                    page: current,
                    pageSize: size,
                    total: total
                  };
                }

              case 11:
              case "end":
                return _context2.stop();
            }
          }
        }, _callee2);
      }))();
    },
    loadListData: function loadListData(nodedata) {
      console.log(nodedata); // 根据组织获取下级组织
      // 获取当前组织及下级组织

      var queryFilter = {
        pageBean: this.pagination,
        querys: []
      };
      this.typeIdQuery = {
        property: 'typeId',
        value: nodedata.id,
        group: 'categoryGroup',
        operation: 'LIKE',
        relation: 'AND'
      };
      this.handleLoad(queryFilter, function () {});
    },
    onConfirm: function onConfirm(selection) {
      this.$emit('onConfirm', selection, this.name);
      this.$emit('input', selection);
    },
    reset: function reset() {
      /**
       * 点击重置按钮
       * 1. 清空树条件  this.typeIdQuery = "";
       * 2. 清空树选中状态
       * */
      if (this.typeIdQuery) {
        this.$refs.htTreeListDialog.$refs.tree.$refs.elTree.currentNode.node.isCurrent = false;
      }

      this.typeIdQuery = '';
    }
  }
});
// CONCATENATED MODULE: ./src/components/form/EipFormDialog.vue?vue&type=script&lang=js&
 /* harmony default export */ var form_EipFormDialogvue_type_script_lang_js_ = (EipFormDialogvue_type_script_lang_js_); 
// EXTERNAL MODULE: ./src/components/form/EipFormDialog.vue?vue&type=style&index=0&id=1038369d&lang=scss&scoped=true&
var EipFormDialogvue_type_style_index_0_id_1038369d_lang_scss_scoped_true_ = __webpack_require__("fe1b");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/runtime/componentNormalizer.js
var componentNormalizer = __webpack_require__("2be6");

// CONCATENATED MODULE: ./src/components/form/EipFormDialog.vue






/* normalize component */

var component = Object(componentNormalizer["a" /* default */])(
  form_EipFormDialogvue_type_script_lang_js_,
  render,
  staticRenderFns,
  false,
  null,
  "1038369d",
  null
  
)

/* harmony default export */ var EipFormDialog = __webpack_exports__["default"] = (component.exports);

/***/ }),

/***/ "87be":
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin

/***/ }),

/***/ "cfce":
/***/ (function(module, exports, __webpack_require__) {

"use strict";

var $ = __webpack_require__("6b1d");
var $map = __webpack_require__("d054").map;
var arrayMethodHasSpeciesSupport = __webpack_require__("189b");

var HAS_SPECIES_SUPPORT = arrayMethodHasSpeciesSupport('map');

// `Array.prototype.map` method
// https://tc39.es/ecma262/#sec-array.prototype.map
// with adding support of @@species
$({ target: 'Array', proto: true, forced: !HAS_SPECIES_SUPPORT }, {
  map: function map(callbackfn /* , thisArg */) {
    return $map(this, callbackfn, arguments.length > 1 ? arguments[1] : undefined);
  }
});


/***/ }),

/***/ "d86f":
/***/ (function(module, exports, __webpack_require__) {

"use strict";

var $ = __webpack_require__("6b1d");
var global = __webpack_require__("f498");
var fails = __webpack_require__("72df");
var isArray = __webpack_require__("c6de");
var isObject = __webpack_require__("7526");
var toObject = __webpack_require__("37d1");
var lengthOfArrayLike = __webpack_require__("0481");
var createProperty = __webpack_require__("dac6");
var arraySpeciesCreate = __webpack_require__("6a86");
var arrayMethodHasSpeciesSupport = __webpack_require__("189b");
var wellKnownSymbol = __webpack_require__("7d53");
var V8_VERSION = __webpack_require__("4fed");

var IS_CONCAT_SPREADABLE = wellKnownSymbol('isConcatSpreadable');
var MAX_SAFE_INTEGER = 0x1FFFFFFFFFFFFF;
var MAXIMUM_ALLOWED_INDEX_EXCEEDED = 'Maximum allowed index exceeded';
var TypeError = global.TypeError;

// We can't use this feature detection in V8 since it causes
// deoptimization and serious performance degradation
// https://github.com/zloirock/core-js/issues/679
var IS_CONCAT_SPREADABLE_SUPPORT = V8_VERSION >= 51 || !fails(function () {
  var array = [];
  array[IS_CONCAT_SPREADABLE] = false;
  return array.concat()[0] !== array;
});

var SPECIES_SUPPORT = arrayMethodHasSpeciesSupport('concat');

var isConcatSpreadable = function (O) {
  if (!isObject(O)) return false;
  var spreadable = O[IS_CONCAT_SPREADABLE];
  return spreadable !== undefined ? !!spreadable : isArray(O);
};

var FORCED = !IS_CONCAT_SPREADABLE_SUPPORT || !SPECIES_SUPPORT;

// `Array.prototype.concat` method
// https://tc39.es/ecma262/#sec-array.prototype.concat
// with adding support of @@isConcatSpreadable and @@species
$({ target: 'Array', proto: true, forced: FORCED }, {
  // eslint-disable-next-line no-unused-vars -- required for `.length`
  concat: function concat(arg) {
    var O = toObject(this);
    var A = arraySpeciesCreate(O, 0);
    var n = 0;
    var i, k, length, len, E;
    for (i = -1, length = arguments.length; i < length; i++) {
      E = i === -1 ? O : arguments[i];
      if (isConcatSpreadable(E)) {
        len = lengthOfArrayLike(E);
        if (n + len > MAX_SAFE_INTEGER) throw TypeError(MAXIMUM_ALLOWED_INDEX_EXCEEDED);
        for (k = 0; k < len; k++, n++) if (k in E) createProperty(A, n, E[k]);
      } else {
        if (n >= MAX_SAFE_INTEGER) throw TypeError(MAXIMUM_ALLOWED_INDEX_EXCEEDED);
        createProperty(A, n++, E);
      }
    }
    A.length = n;
    return A;
  }
});


/***/ }),

/***/ "fe1b":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_EipFormDialog_vue_vue_type_style_index_0_id_1038369d_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("87be");
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_EipFormDialog_vue_vue_type_style_index_0_id_1038369d_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_mini_css_extract_plugin_dist_loader_js_ref_9_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_9_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_9_oneOf_1_2_node_modules_sass_loader_dist_cjs_js_ref_9_oneOf_1_3_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_EipFormDialog_vue_vue_type_style_index_0_id_1038369d_lang_scss_scoped_true___WEBPACK_IMPORTED_MODULE_0__);
/* unused harmony reexport * */


/***/ })

}]);