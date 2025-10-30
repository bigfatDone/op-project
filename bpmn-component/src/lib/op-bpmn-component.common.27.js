((typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] = (typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] || []).push([[27,31],{

/***/ "0d9f":
/***/ (function(module, exports, __webpack_require__) {

"use strict";

var uncurryThis = __webpack_require__("70b7");
var PROPER_FUNCTION_NAME = __webpack_require__("d331").PROPER;
var redefine = __webpack_require__("b8ba");
var anObject = __webpack_require__("157c");
var isPrototypeOf = __webpack_require__("fb9b");
var $toString = __webpack_require__("2a3e");
var fails = __webpack_require__("72df");
var regExpFlags = __webpack_require__("abfd");

var TO_STRING = 'toString';
var RegExpPrototype = RegExp.prototype;
var n$ToString = RegExpPrototype[TO_STRING];
var getFlags = uncurryThis(regExpFlags);

var NOT_GENERIC = fails(function () { return n$ToString.call({ source: 'a', flags: 'b' }) != '/a/b'; });
// FF44- RegExp#toString has a wrong name
var INCORRECT_NAME = PROPER_FUNCTION_NAME && n$ToString.name != TO_STRING;

// `RegExp.prototype.toString` method
// https://tc39.es/ecma262/#sec-regexp.prototype.tostring
if (NOT_GENERIC || INCORRECT_NAME) {
  redefine(RegExp.prototype, TO_STRING, function toString() {
    var R = anObject(this);
    var p = $toString(R.source);
    var rf = R.flags;
    var f = $toString(rf === undefined && isPrototypeOf(RegExpPrototype, R) && !('flags' in RegExpPrototype) ? getFlags(R) : rf);
    return '/' + p + '/' + f;
  }, { unsafe: true });
}


/***/ }),

/***/ "174d":
/***/ (function(module, exports, __webpack_require__) {

"use strict";

var DESCRIPTORS = __webpack_require__("d4cb");
var uncurryThis = __webpack_require__("70b7");
var call = __webpack_require__("b546");
var fails = __webpack_require__("72df");
var objectKeys = __webpack_require__("0c47");
var getOwnPropertySymbolsModule = __webpack_require__("2402");
var propertyIsEnumerableModule = __webpack_require__("e129");
var toObject = __webpack_require__("37d1");
var IndexedObject = __webpack_require__("83a6");

// eslint-disable-next-line es/no-object-assign -- safe
var $assign = Object.assign;
// eslint-disable-next-line es/no-object-defineproperty -- required for testing
var defineProperty = Object.defineProperty;
var concat = uncurryThis([].concat);

// `Object.assign` method
// https://tc39.es/ecma262/#sec-object.assign
module.exports = !$assign || fails(function () {
  // should have correct order of operations (Edge bug)
  if (DESCRIPTORS && $assign({ b: 1 }, $assign(defineProperty({}, 'a', {
    enumerable: true,
    get: function () {
      defineProperty(this, 'b', {
        value: 3,
        enumerable: false
      });
    }
  }), { b: 2 })).b !== 1) return true;
  // should work with symbols and should have deterministic property order (V8 bug)
  var A = {};
  var B = {};
  // eslint-disable-next-line es/no-symbol -- safe
  var symbol = Symbol();
  var alphabet = 'abcdefghijklmnopqrst';
  A[symbol] = 7;
  alphabet.split('').forEach(function (chr) { B[chr] = chr; });
  return $assign({}, A)[symbol] != 7 || objectKeys($assign({}, B)).join('') != alphabet;
}) ? function assign(target, source) { // eslint-disable-line no-unused-vars -- required for `.length`
  var T = toObject(target);
  var argumentsLength = arguments.length;
  var index = 1;
  var getOwnPropertySymbols = getOwnPropertySymbolsModule.f;
  var propertyIsEnumerable = propertyIsEnumerableModule.f;
  while (argumentsLength > index) {
    var S = IndexedObject(arguments[index++]);
    var keys = getOwnPropertySymbols ? concat(objectKeys(S), getOwnPropertySymbols(S)) : objectKeys(S);
    var length = keys.length;
    var j = 0;
    var key;
    while (length > j) {
      key = keys[j++];
      if (!DESCRIPTORS || call(propertyIsEnumerable, S, key)) T[key] = S[key];
    }
  } return T;
} : $assign;


/***/ }),

/***/ "2007":
/***/ (function(module, exports, __webpack_require__) {

var $ = __webpack_require__("6b1d");
var assign = __webpack_require__("174d");

// `Object.assign` method
// https://tc39.es/ecma262/#sec-object.assign
// eslint-disable-next-line es/no-object-assign -- required for testing
$({ target: 'Object', stat: true, forced: Object.assign !== assign }, {
  assign: assign
});


/***/ }),

/***/ "2caa":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js?{"cacheDirectory":"node_modules/.cache/vue-loader","cacheIdentifier":"51edeb7e-vue-loader-template"}!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/staff/selector/EipUserSelector.vue?vue&type=template&id=35c5496e&
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('UcUserSelector',{attrs:{"validate":_vm.validate,"name":_vm.name,"placeholder":_vm.placeholder,"permission":_vm.permission,"single":_vm.single,"config":_vm.config,"data":_vm.data,"table-columns":_vm.tableColumns,"pagination":_vm.pagination,"orgs":_vm.orgs,"load-org-tree":_vm.loadOrgTree,"append-to-body":_vm.appendToBody,"select-label":"name","quick-search-props":"name,account,email"},on:{"load":_vm.handleLoad,"valueChange":_vm.valueChange,"loadOrgUser":_vm.loadOrgUser},model:{value:(_vm.value),callback:function ($$v) {_vm.value=$$v},expression:"value"}})}
var staticRenderFns = []


// CONCATENATED MODULE: ./src/components/staff/selector/EipUserSelector.vue?vue&type=template&id=35c5496e&

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/@babel/runtime/helpers/esm/asyncToGenerator.js
var asyncToGenerator = __webpack_require__("42c2");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/regenerator-runtime/runtime.js
var runtime = __webpack_require__("df26");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.object.to-string.js
var es_object_to_string = __webpack_require__("ef1f");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.promise.js
var es_promise = __webpack_require__("26d3");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.promise.finally.js
var es_promise_finally = __webpack_require__("41ab");

// EXTERNAL MODULE: ./src/helper/utils.js
var utils = __webpack_require__("89df");

// EXTERNAL MODULE: ./src/components/staff/selector/UcUserSelector.vue + 4 modules
var UcUserSelector = __webpack_require__("d5e7");

// EXTERNAL MODULE: ./src/api/index.js + 9 modules
var api = __webpack_require__("365c");

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--13-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/thread-loader/dist/cjs.js!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/babel-loader/lib!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/staff/selector/EipUserSelector.vue?vue&type=script&lang=js&





//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//



/* harmony default export */ var EipUserSelectorvue_type_script_lang_js_ = ({
  name: 'eip-user-selector',
  components: {
    UcUserSelector: UcUserSelector["a" /* default */]
  },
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
      departmentIdList: [],
      orgs: [],
      tableColumns: [{
        prop: 'name',
        label: '名称',
        width: '120'
      }, {
        prop: 'account',
        label: '账号',
        width: '120'
      }, {
        prop: 'departmentName',
        label: '部门名称',
        width: '260'
      }, {
        prop: 'positionName',
        label: '岗位名称',
        width: '260'
      }],
      pagination: {
        page: 1,
        pageSize: 50,
        total: 0,
        showTotal: true
      }
    };
  },
  mounted: function mounted() {
    this.loadOrgTree();
  },
  methods: {
    getChildrenIds: function getChildrenIds(data) {},
    handleLoad: function handleLoad(param, cb) {
      if (param.treeNode) {
        this.departmentIdList = [param.treeNode.id];
        this.getChildrenIds(param.treeNode);
      }

      this.loadUserData(param, cb);
    },
    loadUserData: function loadUserData(param, cb) {
      var _this = this;

      return Object(asyncToGenerator["a" /* default */])( /*#__PURE__*/regeneratorRuntime.mark(function _callee() {
        var searchStr, _params, _yield$_this$$request, status, data;

        return regeneratorRuntime.wrap(function _callee$(_context) {
          while (1) {
            switch (_context.prev = _context.next) {
              case 0:
                searchStr = '';

                if (param.querys && param.querys.length > 0) {
                  searchStr = param.querys[0].value;
                }

                if (param.pageBean) {
                  _this.pagination.page = param.pageBean.page;
                  _this.pagination.pageSize = param.pageBean.pageSize;
                }

                if (searchStr) {
                  _this.pagination.page = 1;
                } else {
                  _this.pagination.page++;
                }

                _params = {
                  searchStr: searchStr,
                  orgId: '1',
                  pageNo: _this.pagination.page,
                  pageSize: _this.pagination.pageSize
                };

                if (_this.departmentIdList.length > 0 && _this.departmentIdList[0] !== '-1') {
                  _params.regexpDepartmentId = _this.departmentIdList[0];
                }

                _context.next = 8;
                return _this.$request().post(api["e" /* Uc */].getUserPageListByConToPost, _params).finally(function () {
                  cb();
                });

              case 8:
                _yield$_this$$request = _context.sent;
                status = _yield$_this$$request.status;
                data = _yield$_this$$request.data;

                if (status) {
                  _this.data = data.records;
                  _this.pagination.page = data.current;
                  _this.pagination.pageSize = data.size;
                  _this.pagination.total = data.total;
                }

              case 12:
              case "end":
                return _context.stop();
            }
          }
        }, _callee);
      }))();
    },
    valueChange: function valueChange(value) {
      this.$emit('input', value);
    },
    loadOrgTree: function loadOrgTree() {
      var _this2 = this;

      return Object(asyncToGenerator["a" /* default */])( /*#__PURE__*/regeneratorRuntime.mark(function _callee2() {
        var _yield$_this2$$reques, status, data, departmentList;

        return regeneratorRuntime.wrap(function _callee2$(_context2) {
          while (1) {
            switch (_context2.prev = _context2.next) {
              case 0:
                _this2.loading = true;
                _context2.next = 3;
                return _this2.$request().post(api["e" /* Uc */].getOrganizationalStructureList, {
                  orgType: 'OPPEIN',
                  type: 'department'
                }).catch(function (error) {}).finally(function () {
                  return _this2.loading = false;
                });

              case 3:
                _yield$_this2$$reques = _context2.sent;
                status = _yield$_this2$$reques.status;
                data = _yield$_this2$$reques.data;

                if (status) {
                  departmentList = utils["a" /* default */].tile2nest(data.departmentList, 'id', 'superiorId', 'children');
                  _this2.orgs = [{
                    name: '欧派家居集团',
                    id: '-1',
                    superiorId: '-1',
                    children: departmentList
                  }];
                }

              case 7:
              case "end":
                return _context2.stop();
            }
          }
        }, _callee2);
      }))();
    },
    loadOrgUser: function loadOrgUser(org) {
      // 根据组织获取用户
      this.handleLoad({
        treeNode: org
      }, function () {});
    }
  }
});
// CONCATENATED MODULE: ./src/components/staff/selector/EipUserSelector.vue?vue&type=script&lang=js&
 /* harmony default export */ var selector_EipUserSelectorvue_type_script_lang_js_ = (EipUserSelectorvue_type_script_lang_js_); 
// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/runtime/componentNormalizer.js
var componentNormalizer = __webpack_require__("2be6");

// CONCATENATED MODULE: ./src/components/staff/selector/EipUserSelector.vue





/* normalize component */

var component = Object(componentNormalizer["a" /* default */])(
  selector_EipUserSelectorvue_type_script_lang_js_,
  render,
  staticRenderFns,
  false,
  null,
  null,
  null
  
)

/* harmony default export */ var EipUserSelector = __webpack_exports__["default"] = (component.exports);

/***/ })

}]);