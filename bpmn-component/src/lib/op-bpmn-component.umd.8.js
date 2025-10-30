((typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] = (typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] || []).push([[8,31],{

/***/ "07ee":
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin

/***/ }),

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

/***/ "2ea2":
/***/ (function(module, exports, __webpack_require__) {

"use strict";

var collection = __webpack_require__("8aef");
var collectionStrong = __webpack_require__("3ad5");

// `Set` constructor
// https://tc39.es/ecma262/#sec-set-objects
collection('Set', function (init) {
  return function Set() { return init(this, arguments.length ? arguments[0] : undefined); };
}, collectionStrong);


/***/ }),

/***/ "4243":
/***/ (function(module, exports, __webpack_require__) {

var global = __webpack_require__("f498");
var fails = __webpack_require__("72df");
var uncurryThis = __webpack_require__("70b7");
var toString = __webpack_require__("2a3e");
var trim = __webpack_require__("61ad").trim;
var whitespaces = __webpack_require__("fbf7");

var $parseInt = global.parseInt;
var Symbol = global.Symbol;
var ITERATOR = Symbol && Symbol.iterator;
var hex = /^[+-]?0x/i;
var exec = uncurryThis(hex.exec);
var FORCED = $parseInt(whitespaces + '08') !== 8 || $parseInt(whitespaces + '0x16') !== 22
  // MS Edge 18- broken with boxed symbols
  || (ITERATOR && !fails(function () { $parseInt(Object(ITERATOR)); }));

// `parseInt` method
// https://tc39.es/ecma262/#sec-parseint-string-radix
module.exports = FORCED ? function parseInt(string, radix) {
  var S = trim(toString(string));
  return $parseInt(S, (radix >>> 0) || (exec(hex, S) ? 16 : 10));
} : $parseInt;


/***/ }),

/***/ "56a2":
/***/ (function(module, exports, __webpack_require__) {

var $ = __webpack_require__("6b1d");
var isIntegralNumber = __webpack_require__("616a");

// `Number.isInteger` method
// https://tc39.es/ecma262/#sec-number.isinteger
$({ target: 'Number', stat: true }, {
  isInteger: isIntegralNumber
});


/***/ }),

/***/ "58d3":
/***/ (function(module, exports, __webpack_require__) {

"use strict";

var call = __webpack_require__("b546");
var fixRegExpWellKnownSymbolLogic = __webpack_require__("95b2");
var anObject = __webpack_require__("157c");
var toLength = __webpack_require__("b495");
var toString = __webpack_require__("2a3e");
var requireObjectCoercible = __webpack_require__("730c");
var getMethod = __webpack_require__("60de");
var advanceStringIndex = __webpack_require__("e3f6");
var regExpExec = __webpack_require__("df8c");

// @@match logic
fixRegExpWellKnownSymbolLogic('match', function (MATCH, nativeMatch, maybeCallNative) {
  return [
    // `String.prototype.match` method
    // https://tc39.es/ecma262/#sec-string.prototype.match
    function match(regexp) {
      var O = requireObjectCoercible(this);
      var matcher = regexp == undefined ? undefined : getMethod(regexp, MATCH);
      return matcher ? call(matcher, regexp, O) : new RegExp(regexp)[MATCH](toString(O));
    },
    // `RegExp.prototype[@@match]` method
    // https://tc39.es/ecma262/#sec-regexp.prototype-@@match
    function (string) {
      var rx = anObject(this);
      var S = toString(string);
      var res = maybeCallNative(nativeMatch, rx, S);

      if (res.done) return res.value;

      if (!rx.global) return regExpExec(rx, S);

      var fullUnicode = rx.unicode;
      rx.lastIndex = 0;
      var A = [];
      var n = 0;
      var result;
      while ((result = regExpExec(rx, S)) !== null) {
        var matchStr = toString(result[0]);
        A[n] = matchStr;
        if (matchStr === '') rx.lastIndex = advanceStringIndex(S, toLength(rx.lastIndex), fullUnicode);
        n++;
      }
      return n === 0 ? null : A;
    }
  ];
});


/***/ }),

/***/ "6009":
/***/ (function(module, exports, __webpack_require__) {

var DESCRIPTORS = __webpack_require__("d4cb");
var uncurryThis = __webpack_require__("70b7");
var objectKeys = __webpack_require__("0c47");
var toIndexedObject = __webpack_require__("378c");
var $propertyIsEnumerable = __webpack_require__("e129").f;

var propertyIsEnumerable = uncurryThis($propertyIsEnumerable);
var push = uncurryThis([].push);

// `Object.{ entries, values }` methods implementation
var createMethod = function (TO_ENTRIES) {
  return function (it) {
    var O = toIndexedObject(it);
    var keys = objectKeys(O);
    var length = keys.length;
    var i = 0;
    var result = [];
    var key;
    while (length > i) {
      key = keys[i++];
      if (!DESCRIPTORS || propertyIsEnumerable(O, key)) {
        push(result, TO_ENTRIES ? [key, O[key]] : O[key]);
      }
    }
    return result;
  };
};

module.exports = {
  // `Object.entries` method
  // https://tc39.es/ecma262/#sec-object.entries
  entries: createMethod(true),
  // `Object.values` method
  // https://tc39.es/ecma262/#sec-object.values
  values: createMethod(false)
};


/***/ }),

/***/ "616a":
/***/ (function(module, exports, __webpack_require__) {

var isObject = __webpack_require__("7526");

var floor = Math.floor;

// `IsIntegralNumber` abstract operation
// https://tc39.es/ecma262/#sec-isintegralnumber
// eslint-disable-next-line es/no-number-isinteger -- safe
module.exports = Number.isInteger || function isInteger(it) {
  return !isObject(it) && isFinite(it) && floor(it) === it;
};


/***/ }),

/***/ "6945":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony import */ var _Volumes_Work_SC_work_space_bpmn_process_designer_node_modules_babel_runtime_helpers_esm_objectSpread2_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("0b38");
/* harmony import */ var core_js_modules_es_array_iterator_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("9531");
/* harmony import */ var core_js_modules_es_array_iterator_js__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_array_iterator_js__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var core_js_modules_es_map_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__("9bd2");
/* harmony import */ var core_js_modules_es_map_js__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_map_js__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var core_js_modules_es_object_to_string_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__("ef1f");
/* harmony import */ var core_js_modules_es_object_to_string_js__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_object_to_string_js__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var core_js_modules_es_string_iterator_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__("f3b8");
/* harmony import */ var core_js_modules_es_string_iterator_js__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_string_iterator_js__WEBPACK_IMPORTED_MODULE_4__);
/* harmony import */ var core_js_modules_web_dom_collections_iterator_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__("918c");
/* harmony import */ var core_js_modules_web_dom_collections_iterator_js__WEBPACK_IMPORTED_MODULE_5___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_web_dom_collections_iterator_js__WEBPACK_IMPORTED_MODULE_5__);
/* harmony import */ var core_js_modules_es_regexp_exec_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__("2aa5");
/* harmony import */ var core_js_modules_es_regexp_exec_js__WEBPACK_IMPORTED_MODULE_6___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_regexp_exec_js__WEBPACK_IMPORTED_MODULE_6__);
/* harmony import */ var core_js_modules_es_string_split_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__("62c8");
/* harmony import */ var core_js_modules_es_string_split_js__WEBPACK_IMPORTED_MODULE_7___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_string_split_js__WEBPACK_IMPORTED_MODULE_7__);
/* harmony import */ var core_js_modules_es_json_stringify_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__("d331b");
/* harmony import */ var core_js_modules_es_json_stringify_js__WEBPACK_IMPORTED_MODULE_8___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_json_stringify_js__WEBPACK_IMPORTED_MODULE_8__);
/* harmony import */ var core_js_modules_es_array_splice_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__("11ed");
/* harmony import */ var core_js_modules_es_array_splice_js__WEBPACK_IMPORTED_MODULE_9___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_array_splice_js__WEBPACK_IMPORTED_MODULE_9__);
/* harmony import */ var core_js_modules_es_symbol_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__("d6de");
/* harmony import */ var core_js_modules_es_symbol_js__WEBPACK_IMPORTED_MODULE_10___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_symbol_js__WEBPACK_IMPORTED_MODULE_10__);
/* harmony import */ var core_js_modules_es_symbol_description_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__("8d0f");
/* harmony import */ var core_js_modules_es_symbol_description_js__WEBPACK_IMPORTED_MODULE_11___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_symbol_description_js__WEBPACK_IMPORTED_MODULE_11__);
/* harmony import */ var core_js_modules_es_function_name_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__("868d");
/* harmony import */ var core_js_modules_es_function_name_js__WEBPACK_IMPORTED_MODULE_12___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_function_name_js__WEBPACK_IMPORTED_MODULE_12__);
/* harmony import */ var core_js_modules_es_promise_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__("26d3");
/* harmony import */ var core_js_modules_es_promise_js__WEBPACK_IMPORTED_MODULE_13___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_promise_js__WEBPACK_IMPORTED_MODULE_13__);
/* harmony import */ var core_js_modules_es_promise_finally_js__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__("41ab");
/* harmony import */ var core_js_modules_es_promise_finally_js__WEBPACK_IMPORTED_MODULE_14___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_promise_finally_js__WEBPACK_IMPORTED_MODULE_14__);
/* harmony import */ var _helper_utils__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__("89df");















//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//


/* harmony default export */ __webpack_exports__["a"] = ({
  components: {},
  props: ['value'],
  // props: ['defId', 'value'],
  directives: {
    // 表单指令，会在表单的vue实例上添加一个map，用以存放数学运算的表达式
    form: {
      bind: function bind(el, binding, vnode) {
        var inst = vnode.context; // eslint-disable-next-line no-prototype-builtins

        if (inst && !inst.hasOwnProperty('watchMap')) {
          inst['watchMap'] = new Map();
        }
      }
    }
  },
  data: function data() {
    return {
      userConditionTab: 'first',
      dialogVisible: false,
      title: '人员脚本选择器',
      conditionList: [],
      conditionObj: {},
      conditionName: '',
      pathList: [],
      data: {},
      branchList: [],
      tabList: [],
      Tree: [],
      svgHeight: '400px',
      defaultCondition: {
        property: '',
        operator: '1',
        dataType: '',
        value: '',
        compType: '1'
      },
      Mleft: 50,
      //初始左边距50
      Mtop: 20,
      //初始上边距40
      XIncase: 100,
      //x轴递增数值70
      YIncase: 50,
      //y轴递增数据50
      svgHtml: '',
      varTree: [],
      filedsObj: {},
      scriptStr: '',
      bindForm: true
    };
  },
  methods: {
    //根据条件数组构建条件分支界面
    buildConditionTree: function buildConditionTree(data) {
      var pathArr = [];
      var tableArr = [];
      var branchArr = [];
      this.buildData(data, pathArr, tableArr, branchArr);
      this.pathList = pathArr;
      this.branchList = branchArr;
      this.tabList = tableArr; //取路径最后一条数据，因为该条数据的高度距离顶部最大

      var lastPath = pathArr[pathArr.length - 1];
      var lastIndexArr = [];
      if (lastPath) lastIndexArr = lastPath.split(','); //取最后一个坐标点。终点纵坐标为整个svg中最大的纵坐标

      var lastYIndex = lastIndexArr[lastIndexArr.length - 1]; //设置svg的高度为最大纵坐标+100，从而实现svg页面高度自适应

      if (lastYIndex) {
        this.svgHeight = parseInt(lastYIndex) + 50 + 'px';
      }

      this.createSvgHtml(pathArr);
    },
    //构建svg图形页面
    createSvgHtml: function createSvgHtml(pathArr) {
      this.svgHtml = '';
      var html = '<svg height="' + this.svgHeight + '" version="1.1" width="692" xmlns="http://www.w3.org/2000/svg" style="overflow: hidden; position: relative;">';

      for (var i = 0; i < pathArr.length; i++) {
        html += '<path fill="none" stroke="#787878"' + 'd="' + this.pathList[i] + '" style="-webkit-tap-highlight-color: rgba(0, 0, 0, 0);"></path>';
      }

      html += '</svg>';
      this.svgHtml = html;
    },
    changecondition: function changecondition(index) {
      var _this = this;

      var oldVal = this.branchList[index].oldjunction;
      var newVal = this.branchList[index].newjunction;

      if (newVal == '3' || newVal == '4' || newVal == '5') {
        this.branchList[index].newjunction = this.branchList[index].oldjunction;
        var indexStr = this.branchList[index].indexStr;

        if (newVal == '3') {
          this.addCondition(indexStr);
        } else if (newVal == '4') {
          this.addUnionCondition(indexStr);
        } else {
          this.$confirm('确定要删除此联合条件及其下属的所有子条件吗？', '提示', {
            cancelButtonText: '取消',
            confirmButtonText: '确定',
            type: 'warning',
            closeOnClickModal: false
          }).then(function () {
            _this.removeCondition(indexStr);
          });
        }
      } else {
        this.branchList[index].oldjunction = this.branchList[index].newjunction;
        var _indexStr = this.branchList[index].indexStr;

        var indexArr = _indexStr.split(',');

        if (_indexStr == 'root') {
          this.conditionObj.junction = newVal;
        } else if (indexArr.length == 1) {
          this.conditionObj.condition[_indexStr].junction = newVal;
        } else if (indexArr.length == 2) {
          this.conditionObj.condition[indexArr[0]].condition[indexArr[1]].junction = newVal;
        }
      }
    },
    //添加一个联合
    addCondition: function addCondition(indexStr) {
      var data = this.conditionObj.condition;

      if (indexStr == 'root') {
        data.push(JSON.parse(JSON.stringify(this.defaultCondition)));
      } else {
        var indexArr = [];
        if (indexStr) indexArr = indexStr.split(',');

        for (var i = 0; i < data.length; i++) {
          if (indexArr.length > 0 && i == indexArr[0]) {
            if (indexArr.length > 1) {
              for (var j = 0; j < data[i].condition.length; j++) {
                if (j == indexArr[1]) {
                  data[i].condition[j].condition.push(JSON.parse(JSON.stringify(this.defaultCondition)));
                  break;
                }
              }
            } else {
              data[i].condition.push(JSON.parse(JSON.stringify(this.defaultCondition)));
            }

            break;
          }
        }
      }

      this.conditionObj.condition = data;
      this.buildConditionTree(this.conditionObj);
    },
    removeCondition: function removeCondition(indexStr) {
      var indexArr = [];
      if (indexStr) indexArr = indexStr.split(',');

      if (indexArr.length > 0) {
        var data = this.conditionObj.condition;

        for (var i = 0; i < data.length; i++) {
          if (i == indexArr[0]) {
            if (indexArr.length > 1) {
              for (var j = 0; j < data[i].condition.length; j++) {
                if (j == indexArr[1]) {
                  if (indexArr.length > 2) {
                    for (var z = 0; z < data[i].condition[j].condition.length; z++) {
                      if (z == indexArr[2]) {
                        data[i].condition[j].condition.splice(z, 1);
                        break;
                      }
                    }
                  } else {
                    data[i].condition.splice(j, 1);
                  }

                  break;
                }
              }
            } else {
              data.splice(i, 1);
            }

            break;
          }
        }

        this.conditionObj.condition = data;
        this.buildConditionTree(this.conditionObj);
      }
    },
    //添加一个联合条件条件
    addUnionCondition: function addUnionCondition(indexStr) {
      var data = this.conditionObj.condition;

      if (indexStr == 'root') {
        data.push({
          junction: 'or',
          condition: []
        });
      } else {
        var indexArr = [];
        if (indexStr) indexArr = indexStr.split(',');

        for (var i = 0; i < data.length; i++) {
          if (indexArr.length > 0 && i == indexArr[0]) {
            if (indexArr.length > 1) {
              for (var j = 0; j < data[i].condition.length; j++) {
                if (j == indexArr[1]) {
                  data[i].condition[j].condition.push({
                    junction: 'or',
                    condition: []
                  });
                  break;
                }
              }
            } else {
              data[i].condition.push({
                junction: 'or',
                condition: []
              });
            }

            break;
          }
        }
      }

      this.conditionObj.condition = data;
      this.buildConditionTree(this.conditionObj);
    },
    buildData: function buildData(conditionData, pathArr, tableArr, branchArr) {
      var curYIndex = 0;
      var data = conditionData.condition; //算三级节点总共分支个数

      var yIncaseNum = this.getyIncaseNum(conditionData.condition) > 1 ? this.getyIncaseNum(conditionData.condition) : 1; //第一个节点 this.Mtop 最后一个节点Mtop+this.YIncase*（yIncaseNum-1）

      var startY1 = (this.Mtop * 2 + this.YIncase * (yIncaseNum - 1)) / 2;
      branchArr.push({
        newjunction: conditionData.junction,
        oldjunction: conditionData.junction,
        style: 'left:' + (this.Mleft - 35) + 'px; top:' + (startY1 - 15) + 'px',
        indexStr: 'root',
        condition: 'noDel'
      });

      for (var i = 0; i < data.length; i++) {
        if (data[i].condition) {
          var curchildNum = this.getyIncaseNum(data[i].condition); //如果该节点，没有分支条件，则保留节点

          var isEmpty0 = false;

          if (curchildNum < 1) {
            curchildNum = 1;
            isEmpty0 = true;
          } //计算一级节点和该节点的连线


          var startY2 = (this.Mtop * 2 + this.YIncase * (2 * curYIndex + curchildNum - 1)) / 2;
          var path = 'M' + this.Mleft + ',' + startY1 + 'C' + this.Mleft + ',' + startY2 + ',' + this.Mleft + ',' + startY2 + ',' + (this.Mleft + this.XIncase) + ',' + startY2;
          pathArr.push(path);
          branchArr.push({
            newjunction: data[i].junction,
            oldjunction: data[i].junction,
            style: 'left:' + (this.Mleft + this.XIncase - 35) + 'px; top:' + (startY2 - 15) + 'px',
            indexStr: '' + i
          });
          if (isEmpty0) curYIndex++;

          for (var j = 0; j < data[i].condition.length; j++) {
            //如果第三级节点有分支，则计算分支
            if (data[i].condition[j].condition) {
              //计算改节点分支个数
              var curchildNum2 = this.getyIncaseNum(data[i].condition[j].condition); //如果该节点，没有分支条件，则保留节点,默认其占一行

              var isEmpty = false;

              if (curchildNum2 < 1) {
                curchildNum2 = 1;
                isEmpty = true;
              } // 改分支第一个节点纵坐标= this.Mtop+this.YIncase*curYIndex  上一个节点纵坐标加上递增值
              // 改分支最后节点纵坐标=改分支第一个节点纵坐标 +计算改节点分支个数*y递增值 this.Mtop+this.YIncase*curYIndex+this.YIncase*(curchildNum2-1)
              // 计算改节点的纵坐标。（改分支第一个节点纵坐标+该分支的最后一个纵坐标）/2
              // 该节点起始点纵坐标=  this.Mtop+this.YIncase*curYIndex+ this.Mtop+this.YIncase*curYIndex+this.YIncase*(curchildNum2-1)


              var startY3 = (this.Mtop * 2 + this.YIncase * (2 * curYIndex + curchildNum2 - 1)) / 2; //改分支指引线的终点的纵坐标等于startY2

              var _path = 'M' + (this.Mleft + this.XIncase) + ',' + startY2 + 'C' + (this.Mleft + this.XIncase) + ',' + startY3 + ',' + (this.Mleft + this.XIncase) + ',' + startY3 + ',' + (this.Mleft + this.XIncase * 2) + ',' + startY3;

              pathArr.push(_path);
              branchArr.push({
                newjunction: data[i].condition[j].junction,
                oldjunction: data[i].condition[j].junction,
                style: 'left:' + (this.Mleft + this.XIncase * 2 - 35) + 'px; top:' + (startY3 - 15) + 'px',
                indexStr: i + ',' + j,
                condition: 'noAdd'
              });

              if (isEmpty) {
                curYIndex++;
              }

              for (var z = 0; z < data[i].condition[j].condition.length; z++) {
                var obj = data[i].condition[j].condition[z];
                obj.style = 'left:' + (this.Mleft + this.XIncase * 3) + 'px; top:' + (this.Mtop + this.YIncase * curYIndex - 19) + 'px';
                obj.indexStr = i + ',' + j + ',' + z;
                tableArr.push(obj); //改分支下所有节点的起始纵坐标为startY3，终点纵坐标根据该节点位置决定

                var _path2 = 'M' + (this.Mleft + this.XIncase * 2) + ',' + startY3 + 'C' + (this.Mleft + this.XIncase * 2) + ',' + (this.Mtop + this.YIncase * curYIndex) + ',' + (this.Mleft + this.XIncase * 2) + ',' + (this.Mtop + this.YIncase * curYIndex) + ',' + (this.Mleft + this.XIncase * 3) + ',' + (this.Mtop + this.YIncase * curYIndex);

                pathArr.push(_path2);
                curYIndex++;
              }
            } else {
              //第二级节点没有分支
              var _obj = data[i].condition[j];
              _obj.style = 'left:' + (this.Mleft + this.XIncase * 2) + 'px; top:' + (this.Mtop + this.YIncase * curYIndex - 19) + 'px';
              _obj.indexStr = i + ',' + j;
              tableArr.push(_obj); //计算改分支的路径。因为是第二节点。startY2

              var _path3 = 'M' + (this.Mleft + this.XIncase) + ',' + startY2 + 'C' + (this.Mleft + this.XIncase) + ',' + (this.Mtop + this.YIncase * curYIndex) + ',' + (this.Mleft + this.XIncase) + ',' + (this.Mtop + this.YIncase * curYIndex) + ',' + (this.Mleft + this.XIncase * 2) + ',' + (this.Mtop + this.YIncase * curYIndex);

              pathArr.push(_path3);
              curYIndex++;
            }
          }
        } else {
          var _obj2 = data[i];
          _obj2.style = 'left:' + (this.Mleft + this.XIncase) + 'px; top:' + (this.Mtop + this.YIncase * curYIndex - 19) + 'px';
          _obj2.indexStr = '' + i;
          tableArr.push(_obj2);

          var _path4 = 'M' + this.Mleft + ',' + startY1 + 'C' + this.Mleft + ',' + (this.Mtop + this.YIncase * curYIndex) + ',' + this.Mleft + ',' + (this.Mtop + this.YIncase * curYIndex) + ',' + (this.Mleft + this.XIncase) + ',' + (this.Mtop + this.YIncase * curYIndex);

          pathArr.push(_path4);
          curYIndex++;
        }
      }
    },
    //获取条件总数
    getyIncaseNum: function getyIncaseNum(data) {
      var sum = 0;

      for (var i = 0; i < data.length; i++) {
        if (data[i].condition && data[i].condition.length > 0) {
          for (var j = 0; j < data[i].condition.length; j++) {
            if (data[i].condition[j].condition && data[i].condition[j].condition.length > 0) {
              for (var z = 0; z < data[i].condition[j].condition.length; z++) {
                sum++;
              }
            } else {
              sum++;
            }
          }
        } else {
          sum++;
        }
      }

      return sum;
    },
    calcTypeChange: function calcTypeChange(calc) {
      calc.description = '';

      if (calc.pluginType == 'approver') {
        //流程实例审批人，在此处设置description
        calc.description = '流程实例审批人';
      } else if (calc.pluginType == 'depHead') {
        //部门负责人审批人，在此处设置description
        calc.description = '部门负责人';
      }
    },
    addCalc: function addCalc() {
      this.userRule.calcs.push({
        pluginType: 'cusers',
        extract: 'no',
        logicCal: 'or',
        source: 'start',
        vars: '',
        description: '发起人',
        nodeType: this.userRule.nodeType,
        parentParam: {},
        curEditIndex: ''
      });
    },
    selector: function selector(index) {
      this.curEditIndex = index;
      var calc = this.userRule.calcs[index];
      var type = calc.pluginType;

      if (type != 'cusers' && type != 'hrScript') {
        this.$message.error('没有其他类型的选择器，暂时只能选用户');
        return;
      }

      eval('this.' + calc.pluginType + 'Selector(calc);');
    },
    cusersSelector: function cusersSelector(calc) {
      var param = Object(_Volumes_Work_SC_work_space_bpmn_process_designer_node_modules_babel_runtime_helpers_esm_objectSpread2_js__WEBPACK_IMPORTED_MODULE_0__[/* default */ "a"])(Object(_Volumes_Work_SC_work_space_bpmn_process_designer_node_modules_babel_runtime_helpers_esm_objectSpread2_js__WEBPACK_IMPORTED_MODULE_0__[/* default */ "a"])({}, this.parentParam), {}, {
        calc: calc
      });

      this.$refs.flowNodeCusersSelector.showDialog(param);
    },
    hrScriptSelector: function hrScriptSelector(calc) {
      var param = Object(_Volumes_Work_SC_work_space_bpmn_process_designer_node_modules_babel_runtime_helpers_esm_objectSpread2_js__WEBPACK_IMPORTED_MODULE_0__[/* default */ "a"])(Object(_Volumes_Work_SC_work_space_bpmn_process_designer_node_modules_babel_runtime_helpers_esm_objectSpread2_js__WEBPACK_IMPORTED_MODULE_0__[/* default */ "a"])({}, this.parentParam), {}, {
        calc: calc
      });

      this.$refs.flowHrScriptSelector.showDilaog(param);
    },
    showDialog: function showDialog(param) {
      var this_ = this;
      this.svgHtml = '';
      this.scriptStr = '';
      this.$request().post('/assp-portal-eureka/flow/node/v1/varTree', {
        defId: 6,
        removeSub: true
      }).then(function (respose) {
        var treeData = respose.data;

        if (treeData && treeData.constructor == Array && treeData.length > 0) {
          this_.conditionObj = {
            junction: 'and',
            condition: []
          };
          this_.buildConditionTree(this_.conditionObj);
          this_.buildVarTree(treeData);
        } else if (treeData && treeData.constructor == Array) {
          this_.$message.error('请先绑定业表单');
          this_.bindForm = false;
        } else {
          this_.$message.error('请求错误');
        }

        this_.dialogVisible = true;
      });
    },
    buildVarTree: function buildVarTree(treeData) {
      var treeArr = [];

      for (var i = 0, t; t = treeData[i++];) {
        //处理表单变量
        if (t && t.name == '表单变量') {
          if (t.children) {
            for (var j = 0, tChild; tChild = t.children[j++];) {
              if (tChild.children) {
                for (var z = 0, cAttr; cAttr = tChild.children[z++];) {
                  var typeMoth = cAttr.dataType == 'number' ? '.getInt' : '.getString';
                  cAttr.pathStr = tChild.path + typeMoth + '("' + cAttr.name + '")';
                  this.filedsObj[cAttr.pathStr] = cAttr;
                }

                treeArr.push(tChild);
              }
            }
          }
        } else if (t && t.name === 'url表单变量') {
          if (t.children) {
            for (var _j = 0, _tChild; _tChild = t.children[_j++];) {
              if (_tChild.attrs) {
                for (var _z = 0, _cAttr; _cAttr = _tChild.attrs[_z++];) {
                  _cAttr.path = _tChild.formKey;

                  if (_cAttr.dataType === 'number') {
                    _cAttr.pathStr = _cAttr.path + '.getIntValue("' + _cAttr.name + '")';
                  } else {
                    _cAttr.pathStr = _cAttr.path + '.getString("' + _cAttr.name + '")';
                  }

                  this.filedsObj[_cAttr.pathStr] = _cAttr;
                }

                _tChild.children = _tChild.attrs;
                _tChild.desc = _tChild.name;
                delete _tChild.attrs;
                treeArr.push(_tChild);
              }
            }
          }
        }
      }

      if (treeArr.length > 0) {
        this.varTree = treeArr;
      } else {
        // eslint-disable-next-line no-undef
        dialogService.fail('请先绑定业表单'); // eslint-disable-next-line no-undef

        this_.bindForm = false;
      }
    },
    setFieldOtherInfo: function setFieldOtherInfo(ele, tab, type) {
      var selectFiled = this.filedsObj[tab.property];

      if (type == 1) {
        tab.dataType = selectFiled.dataType;
        tab.format = selectFiled.format;
        tab.chooseDesc = selectFiled.desc;
        tab.value = '';
      } else {
        tab.changeDesc = selectFiled.desc;
      }
    },
    IsShowfiled: function IsShowfiled(m, tab) {
      if (!tab) return false;

      if (m.pathStr == tab.property) {
        return false;
      } else if (m.dataType != tab.dataType) {
        return false;
      }

      return true;
    },
    previewCondition: function previewCondition(isConfirm) {
      var _this2 = this;

      _helper_utils__WEBPACK_IMPORTED_MODULE_15__[/* default */ "a"].validateForm(this, 'form1').then(function (r) {
        if (!_this2.conditionObj) return;

        var data = _this2.getConditionStr(_this2.conditionObj);

        data.conditionObj = JSON.stringify(_this2.conditionObj);
        _this2.scriptStr = data.conditionString;

        if (isConfirm) {
          _this2.$emit('input', _this2.scriptStr);

          _this2.$emit('onConfirm', _this2.scriptStr);

          _this2.dialogVisible = false;
        }
      }).catch(function (items) {
        _this2.$message.error("\u8FD8\u6709\u5185\u5BB9\u672A\u586B\u5199\uFF0C\u65E0\u6CD5\u751F\u6210\u8868\u8868\u8FBE\u5F0F\u3002");
      }).finally(function () {
        _this2.loading = false;
      });
    },
    getConditionStr: function getConditionStr(obj) {
      if (!obj || !obj.condition) return;
      var returnData = {};
      var data = obj.condition;
      var res = '';
      var desString = '';

      for (var i = 0; i < data.length; i++) {
        //第一节点的表达式
        var curcondStr1 = '';
        var curcondDes1 = ''; //如果第一节点有分支则计算

        if (data[i].condition && data[i].condition.length > 0) {
          curcondStr1 += '(';
          curcondDes1 += '(';

          for (var j = 0; j < data[i].condition.length; j++) {
            //第二节点的表达式
            var curcondStr2 = '';
            var curcondDes2 = ''; //如果第三级节点有分支，则计算分支

            if (data[i].condition[j].condition && data[i].condition[j].condition.length > 0) {
              curcondStr2 += '(';
              curcondDes2 += '(';
              var curcondStr3 = '';
              var curcondDes3 = '';

              for (var z = 0; z < data[i].condition[j].condition.length; z++) {
                curcondStr3 = this.getConditionStrByObj(data[i].condition[j].condition[z]);
                curcondDes3 = this.getConditionStrByObj(data[i].condition[j].condition[z], 'des');

                if (curcondStr3 != '') {
                  //循环拼接第三节点的条件
                  if (z == 0) {
                    //第一个不拼接运算符
                    curcondStr2 += curcondStr3;
                    curcondDes2 += curcondDes3;
                  } else {
                    curcondStr2 += this.getjunction(data[i].condition[j].junction) + curcondStr3;
                    curcondDes2 += this.getjunction(data[i].condition[j].junction) + curcondDes3;
                  }
                }
              }

              curcondStr2 += ')';
              curcondDes2 += ')';
            } else if (data[i].condition[j].property) {
              //第二节点没有分只
              curcondStr2 = this.getConditionStrByObj(data[i].condition[j]);
              curcondDes2 = this.getConditionStrByObj(data[i].condition[j], 'des');
            }

            if (curcondStr2 != '') {
              //循环拼接第二节点的条件
              if (j == 0) {
                //第一个不拼接运算符
                curcondStr1 += curcondStr2;
                curcondDes1 += curcondDes2;
              } else {
                curcondStr1 += this.getjunction(data[i].junction) + curcondStr2;
                curcondDes1 += this.getjunction(data[i].junction) + curcondDes2;
              }
            }
          }

          curcondStr1 += ')';
          curcondDes1 += ')';
        } else if (data[i].property) {
          //第一节点没有分只
          curcondStr1 = this.getConditionStrByObj(data[i]);
          curcondDes1 = this.getConditionStrByObj(data[i], 'des');
        }

        if (curcondStr1 != '') {
          //循环拼接第一节点的条件
          if (i == 0) {
            //第一个不拼接运算符
            res += curcondStr1;
            desString += curcondDes1;
          } else {
            res += this.getjunction(obj.junction) + curcondStr1;
            desString += this.getjunction(obj.junction) + curcondDes1;
          }
        }
      }

      returnData.conditionString = res;
      returnData.conditionDes = desString;
      return returnData;
    },
    getjunction: function getjunction(str) {
      var res = '';

      switch (str) {
        case 'and':
          res = ' && ';
          break;

        case 'or':
          res = ' || ';
          break;
      }

      return res;
    },
    getConditionStrByObj: function getConditionStrByObj(obj, type) {
      var res = '';

      switch (obj.dataType) {
        case 'varchar':
          res = this.buildStringCondition(obj, type);
          break;

        case 'date':
          res = this.buildDateCondition(obj, type);
          break;

        case 'number':
          res = this.buildIntCondition(obj, type);
          break;
      }

      return res;
    },
    buildDateCondition: function buildDateCondition(obj, type) {
      var value = obj.value;
      var valueDes = '';
      var property = obj.property;
      var res = '';

      if (obj.compType == 1) {
        value = '"' + obj.value + '"';
        valueDes = value;
      } else {
        valueDes = obj.changeDesc;
      }

      if (type == 'des') {
        property = obj.chooseDesc;
        value = valueDes;

        switch (obj.operator) {
          case '1':
            res = property + '==' + value;
            break;

          case '2':
            res = property + '!=' + value;
            break;

          case '3':
            res = property + '>' + value;
            break;

          case '4':
            res = property + '<' + value;
            break;
        }
      } else {
        switch (obj.operator) {
          case '1':
            res = 'scriptImpl.isDateEquals(' + property + ',' + value + ')';
            break;

          case '2':
            res = '!scriptImpl.isDateEquals(' + property + ',' + value + ')';
            break;

          case '3':
            res = 'scriptImpl.isDateLarge(' + property + ',' + value + ')';
            break;

          case '4':
            res = 'scriptImpl.isDateLittle(' + property + ',' + value + ')';
            break;
        }
      }

      return res;
    },
    buildStringCondition: function buildStringCondition(obj, type) {
      var value = obj.value;
      var valueDes = '';
      var property = obj.property;
      var res = '';

      if (obj.compType == 1) {
        value = '"' + obj.value + '"';
        valueDes = value;
      } else {
        valueDes = obj.changeDesc;
      }

      if (type == 'des') {
        property = obj.chooseDesc;
        value = valueDes;

        switch (obj.operator) {
          case '1':
            res = property + '==' + value;
            break;

          case '2':
            res = property + '!=' + value;
            break;

          case '3':
            res = property + '>' + value;
            break;

          case '4':
            res = property + '<' + value;
            break;

          case '5':
            res = property + 'contains' + value;
            break;

          case '6':
            res = property + '! contains' + value;
            break;
        }
      } else {
        switch (obj.operator) {
          case '1':
            res = 'scriptImpl.equals(' + property + ',' + value + ')';
            break;

          case '2':
            res = '!scriptImpl.equals(' + property + ',' + value + ')';
            break;

          case '3':
            res = 'scriptImpl.LargeThen(' + property + ',' + value + ')';
            break;

          case '4':
            res = 'scriptImpl.littleThen(' + property + ',' + value + ')';
            break;

          case '5':
            res = 'scriptImpl.contains(' + property + ',' + value + ')';
            break;

          case '6':
            res = '!scriptImpl.contains(' + property + ',' + value + ')';
            break;
        }
      }

      return res;
    },
    buildIntCondition: function buildIntCondition(obj, type) {
      var value = obj.value;
      var valueDes = '';
      var property = obj.property;

      if (obj.compType == 1) {
        value = obj.value;
        valueDes = value;
      } else {
        valueDes = obj.changeDesc;
      }

      if (type == 'des') {
        property = obj.chooseDesc;
        value = valueDes;
      }

      var res = '';

      switch (obj.operator) {
        case '1':
          res = property + '==' + value;
          break;

        case '2':
          res = property + '!=' + value;
          break;

        case '3':
          res = property + '>' + value;
          break;

        case '4':
          res = property + '<' + value;
          break;
      }

      return res;
    },
    handleClose: function handleClose() {
      var _this3 = this;

      _helper_utils__WEBPACK_IMPORTED_MODULE_15__[/* default */ "a"].validateForm(this, 'form1').then(function (r) {
        _this3.$message.success(JSON.stringify(_this3.data));
      }).catch(function (items) {
        _this3.$message.error("\u8FD8\u6709\u5185\u5BB9\u672A\u586B\u5199\uFF0C\u65E0\u6CD5\u751F\u6210\u8868\u8868\u8FBE\u5F0F\u3002");
      }).finally(function () {
        _this3.loading = false;
      });
    },
    cuserSelectorConfirm: function cuserSelectorConfirm(selection) {
      this.userRule.calcs.splice(this.curEditIndex, 1, selection);
    },
    scriptSelectorConfirm: function scriptSelectorConfirm(selection) {
      var calcs = Object(_Volumes_Work_SC_work_space_bpmn_process_designer_node_modules_babel_runtime_helpers_esm_objectSpread2_js__WEBPACK_IMPORTED_MODULE_0__[/* default */ "a"])(Object(_Volumes_Work_SC_work_space_bpmn_process_designer_node_modules_babel_runtime_helpers_esm_objectSpread2_js__WEBPACK_IMPORTED_MODULE_0__[/* default */ "a"])({}, this.userRule.calcs[this.curEditIndex]), selection);

      calcs.description = '[人员脚本]' + selection.desc;
      calcs.scriptId = selection.scriptId;
      this.userRule.calcs.splice(this.curEditIndex, 1, calcs);
    },
    validateData: function validateData(calcs) {
      var isTrue = true;

      for (var i = 0; i < calcs.length; i++) {
        switch (calcs[i].pluginType) {
          case 'script':
          case 'hrScript':
            if (!calcs[i].script) isTrue = false;
            break;

          case 'sameNode':
            if (!calcs[i].nodeId) isTrue = false;
            break;

          case 'cusers':
            if (!calcs[i].description) isTrue = false;
            break;
        }
      }

      return isTrue;
    },
    editCondition: function editCondition(tab) {
      this.$message.error('研发中，敬请期待！');
      return; // var pageParam = $scope.$parent.pageParam.passConf;
      // if (tab.ruleType == 2) {
      //   pageParam.script = tab.script;
      //   dialogService
      //     .page("flow-customScript", {
      //       area: ["800px", "480px"],
      //       pageParam: pageParam
      //     })
      //     .then(function(result) {
      //       tab.script = result;
      //       tab.conDesc = result;
      //     });
      // } else {
      //   pageParam.data = angular.copy(tab);
      //   dialogService
      //     .page("flow-varDailog", {
      //       area: ["800px", "480px"],
      //       pageParam: pageParam
      //     })
      //     .then(function(result) {
      //       tab.conDesc = result.conDesc;
      //       tab.executorVar = result.executorVar;
      //       tab.expression = result.expression;
      //       tab.dataType = result.dataType;
      //     });
      // }
    }
  },
  created: function created() {
    this.$validator = this.$root.$validator;
  }
});

/***/ }),

/***/ "74b7":
/***/ (function(module, exports, __webpack_require__) {

var $ = __webpack_require__("6b1d");
var parseInt = __webpack_require__("4243");

// `Number.parseInt` method
// https://tc39.es/ecma262/#sec-number.parseint
// eslint-disable-next-line es/no-number-parseint -- required for testing
$({ target: 'Number', stat: true, forced: Number.parseInt != parseInt }, {
  parseInt: parseInt
});


/***/ }),

/***/ "7bf8":
/***/ (function(module, exports, __webpack_require__) {

var global = __webpack_require__("f498");
var DESCRIPTORS = __webpack_require__("d4cb");
var UNSUPPORTED_Y = __webpack_require__("2f6a").UNSUPPORTED_Y;
var classof = __webpack_require__("6a61");
var defineProperty = __webpack_require__("abdf").f;
var getInternalState = __webpack_require__("cdcd").get;

var RegExpPrototype = RegExp.prototype;
var TypeError = global.TypeError;

// `RegExp.prototype.sticky` getter
// https://tc39.es/ecma262/#sec-get-regexp.prototype.sticky
if (DESCRIPTORS && UNSUPPORTED_Y) {
  defineProperty(RegExpPrototype, 'sticky', {
    configurable: true,
    get: function () {
      if (this === RegExpPrototype) return undefined;
      // We can't use InternalStateModule.getterFor because
      // we don't add metadata for regexps created by a literal.
      if (classof(this) === 'RegExp') {
        return !!getInternalState(this).sticky;
      }
      throw TypeError('Incompatible receiver, RegExp required');
    }
  });
}


/***/ }),

/***/ "7c6c":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";

// EXPORTS
__webpack_require__.d(__webpack_exports__, "a", function() { return /* binding */ _toConsumableArray; });

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/@babel/runtime/helpers/esm/arrayLikeToArray.js
var arrayLikeToArray = __webpack_require__("9446");

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/@babel/runtime/helpers/esm/arrayWithoutHoles.js

function _arrayWithoutHoles(arr) {
  if (Array.isArray(arr)) return Object(arrayLikeToArray["a" /* default */])(arr);
}
// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.symbol.js
var es_symbol = __webpack_require__("d6de");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.symbol.description.js
var es_symbol_description = __webpack_require__("8d0f");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.object.to-string.js
var es_object_to_string = __webpack_require__("ef1f");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.symbol.iterator.js
var es_symbol_iterator = __webpack_require__("68b8");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.array.iterator.js
var es_array_iterator = __webpack_require__("9531");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.string.iterator.js
var es_string_iterator = __webpack_require__("f3b8");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/web.dom-collections.iterator.js
var web_dom_collections_iterator = __webpack_require__("918c");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.array.from.js
var es_array_from = __webpack_require__("8423");

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/@babel/runtime/helpers/esm/iterableToArray.js








function _iterableToArray(iter) {
  if (typeof Symbol !== "undefined" && iter[Symbol.iterator] != null || iter["@@iterator"] != null) return Array.from(iter);
}
// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/@babel/runtime/helpers/esm/unsupportedIterableToArray.js
var unsupportedIterableToArray = __webpack_require__("1cef");

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/@babel/runtime/helpers/esm/nonIterableSpread.js
function _nonIterableSpread() {
  throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/@babel/runtime/helpers/esm/toConsumableArray.js




function _toConsumableArray(arr) {
  return _arrayWithoutHoles(arr) || _iterableToArray(arr) || Object(unsupportedIterableToArray["a" /* default */])(arr) || _nonIterableSpread();
}

/***/ }),

/***/ "88a1":
/***/ (function(module, exports, __webpack_require__) {

var DESCRIPTORS = __webpack_require__("d4cb");
var global = __webpack_require__("f498");
var uncurryThis = __webpack_require__("70b7");
var isForced = __webpack_require__("ebac");
var inheritIfRequired = __webpack_require__("8fa9");
var createNonEnumerableProperty = __webpack_require__("5b12");
var defineProperty = __webpack_require__("abdf").f;
var getOwnPropertyNames = __webpack_require__("65d0").f;
var isPrototypeOf = __webpack_require__("fb9b");
var isRegExp = __webpack_require__("8e5d");
var toString = __webpack_require__("2a3e");
var regExpFlags = __webpack_require__("abfd");
var stickyHelpers = __webpack_require__("2f6a");
var redefine = __webpack_require__("b8ba");
var fails = __webpack_require__("72df");
var hasOwn = __webpack_require__("7a25");
var enforceInternalState = __webpack_require__("cdcd").enforce;
var setSpecies = __webpack_require__("0a1e");
var wellKnownSymbol = __webpack_require__("7d53");
var UNSUPPORTED_DOT_ALL = __webpack_require__("7d08");
var UNSUPPORTED_NCG = __webpack_require__("1543");

var MATCH = wellKnownSymbol('match');
var NativeRegExp = global.RegExp;
var RegExpPrototype = NativeRegExp.prototype;
var SyntaxError = global.SyntaxError;
var getFlags = uncurryThis(regExpFlags);
var exec = uncurryThis(RegExpPrototype.exec);
var charAt = uncurryThis(''.charAt);
var replace = uncurryThis(''.replace);
var stringIndexOf = uncurryThis(''.indexOf);
var stringSlice = uncurryThis(''.slice);
// TODO: Use only propper RegExpIdentifierName
var IS_NCG = /^\?<[^\s\d!#%&*+<=>@^][^\s!#%&*+<=>@^]*>/;
var re1 = /a/g;
var re2 = /a/g;

// "new" should create a new object, old webkit bug
var CORRECT_NEW = new NativeRegExp(re1) !== re1;

var UNSUPPORTED_Y = stickyHelpers.UNSUPPORTED_Y;

var BASE_FORCED = DESCRIPTORS &&
  (!CORRECT_NEW || UNSUPPORTED_Y || UNSUPPORTED_DOT_ALL || UNSUPPORTED_NCG || fails(function () {
    re2[MATCH] = false;
    // RegExp constructor can alter flags and IsRegExp works correct with @@match
    return NativeRegExp(re1) != re1 || NativeRegExp(re2) == re2 || NativeRegExp(re1, 'i') != '/a/i';
  }));

var handleDotAll = function (string) {
  var length = string.length;
  var index = 0;
  var result = '';
  var brackets = false;
  var chr;
  for (; index <= length; index++) {
    chr = charAt(string, index);
    if (chr === '\\') {
      result += chr + charAt(string, ++index);
      continue;
    }
    if (!brackets && chr === '.') {
      result += '[\\s\\S]';
    } else {
      if (chr === '[') {
        brackets = true;
      } else if (chr === ']') {
        brackets = false;
      } result += chr;
    }
  } return result;
};

var handleNCG = function (string) {
  var length = string.length;
  var index = 0;
  var result = '';
  var named = [];
  var names = {};
  var brackets = false;
  var ncg = false;
  var groupid = 0;
  var groupname = '';
  var chr;
  for (; index <= length; index++) {
    chr = charAt(string, index);
    if (chr === '\\') {
      chr = chr + charAt(string, ++index);
    } else if (chr === ']') {
      brackets = false;
    } else if (!brackets) switch (true) {
      case chr === '[':
        brackets = true;
        break;
      case chr === '(':
        if (exec(IS_NCG, stringSlice(string, index + 1))) {
          index += 2;
          ncg = true;
        }
        result += chr;
        groupid++;
        continue;
      case chr === '>' && ncg:
        if (groupname === '' || hasOwn(names, groupname)) {
          throw new SyntaxError('Invalid capture group name');
        }
        names[groupname] = true;
        named[named.length] = [groupname, groupid];
        ncg = false;
        groupname = '';
        continue;
    }
    if (ncg) groupname += chr;
    else result += chr;
  } return [result, named];
};

// `RegExp` constructor
// https://tc39.es/ecma262/#sec-regexp-constructor
if (isForced('RegExp', BASE_FORCED)) {
  var RegExpWrapper = function RegExp(pattern, flags) {
    var thisIsRegExp = isPrototypeOf(RegExpPrototype, this);
    var patternIsRegExp = isRegExp(pattern);
    var flagsAreUndefined = flags === undefined;
    var groups = [];
    var rawPattern = pattern;
    var rawFlags, dotAll, sticky, handled, result, state;

    if (!thisIsRegExp && patternIsRegExp && flagsAreUndefined && pattern.constructor === RegExpWrapper) {
      return pattern;
    }

    if (patternIsRegExp || isPrototypeOf(RegExpPrototype, pattern)) {
      pattern = pattern.source;
      if (flagsAreUndefined) flags = 'flags' in rawPattern ? rawPattern.flags : getFlags(rawPattern);
    }

    pattern = pattern === undefined ? '' : toString(pattern);
    flags = flags === undefined ? '' : toString(flags);
    rawPattern = pattern;

    if (UNSUPPORTED_DOT_ALL && 'dotAll' in re1) {
      dotAll = !!flags && stringIndexOf(flags, 's') > -1;
      if (dotAll) flags = replace(flags, /s/g, '');
    }

    rawFlags = flags;

    if (UNSUPPORTED_Y && 'sticky' in re1) {
      sticky = !!flags && stringIndexOf(flags, 'y') > -1;
      if (sticky) flags = replace(flags, /y/g, '');
    }

    if (UNSUPPORTED_NCG) {
      handled = handleNCG(pattern);
      pattern = handled[0];
      groups = handled[1];
    }

    result = inheritIfRequired(NativeRegExp(pattern, flags), thisIsRegExp ? this : RegExpPrototype, RegExpWrapper);

    if (dotAll || sticky || groups.length) {
      state = enforceInternalState(result);
      if (dotAll) {
        state.dotAll = true;
        state.raw = RegExpWrapper(handleDotAll(pattern), rawFlags);
      }
      if (sticky) state.sticky = true;
      if (groups.length) state.groups = groups;
    }

    if (pattern !== rawPattern) try {
      // fails in old engines, but we have no alternatives for unsupported regex syntax
      createNonEnumerableProperty(result, 'source', rawPattern === '' ? '(?:)' : rawPattern);
    } catch (error) { /* empty */ }

    return result;
  };

  var proxy = function (key) {
    key in RegExpWrapper || defineProperty(RegExpWrapper, key, {
      configurable: true,
      get: function () { return NativeRegExp[key]; },
      set: function (it) { NativeRegExp[key] = it; }
    });
  };

  for (var keys = getOwnPropertyNames(NativeRegExp), index = 0; keys.length > index;) {
    proxy(keys[index++]);
  }

  RegExpPrototype.constructor = RegExpWrapper;
  RegExpWrapper.prototype = RegExpPrototype;
  redefine(global, 'RegExp', RegExpWrapper);
}

// https://tc39.es/ecma262/#sec-get-regexp-@@species
setSpecies('RegExp');


/***/ }),

/***/ "9951":
/***/ (function(module, exports, __webpack_require__) {

var PROPER_FUNCTION_NAME = __webpack_require__("d331").PROPER;
var fails = __webpack_require__("72df");
var whitespaces = __webpack_require__("fbf7");

var non = '\u200B\u0085\u180E';

// check that a method works with the correct list
// of whitespaces and has a correct name
module.exports = function (METHOD_NAME) {
  return fails(function () {
    return !!whitespaces[METHOD_NAME]()
      || non[METHOD_NAME]() !== non
      || (PROPER_FUNCTION_NAME && whitespaces[METHOD_NAME].name !== METHOD_NAME);
  });
};


/***/ }),

/***/ "b55a":
/***/ (function(module, exports, __webpack_require__) {

"use strict";

var $ = __webpack_require__("6b1d");
var $trim = __webpack_require__("61ad").trim;
var forcedStringTrimMethod = __webpack_require__("9951");

// `String.prototype.trim` method
// https://tc39.es/ecma262/#sec-string.prototype.trim
$({ target: 'String', proto: true, forced: forcedStringTrimMethod('trim') }, {
  trim: function trim() {
    return $trim(this);
  }
});


/***/ }),

/***/ "bdf7":
/***/ (function(module, exports, __webpack_require__) {

"use strict";

var $ = __webpack_require__("6b1d");
var $findIndex = __webpack_require__("d054").findIndex;
var addToUnscopables = __webpack_require__("ed2b");

var FIND_INDEX = 'findIndex';
var SKIPS_HOLES = true;

// Shouldn't skip holes
if (FIND_INDEX in []) Array(1)[FIND_INDEX](function () { SKIPS_HOLES = false; });

// `Array.prototype.findIndex` method
// https://tc39.es/ecma262/#sec-array.prototype.findindex
$({ target: 'Array', proto: true, forced: SKIPS_HOLES }, {
  findIndex: function findIndex(callbackfn /* , that = undefined */) {
    return $findIndex(this, callbackfn, arguments.length > 1 ? arguments[1] : undefined);
  }
});

// https://tc39.es/ecma262/#sec-array.prototype-@@unscopables
addToUnscopables(FIND_INDEX);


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

/***/ "d48b":
/***/ (function(module, exports, __webpack_require__) {

var $ = __webpack_require__("6b1d");
var $values = __webpack_require__("6009").values;

// `Object.values` method
// https://tc39.es/ecma262/#sec-object.values
$({ target: 'Object', stat: true }, {
  values: function values(O) {
    return $values(O);
  }
});


/***/ }),

/***/ "d4b5":
/***/ (function(module, exports, __webpack_require__) {

var global = __webpack_require__("f498");
var DESCRIPTORS = __webpack_require__("d4cb");
var UNSUPPORTED_DOT_ALL = __webpack_require__("7d08");
var classof = __webpack_require__("6a61");
var defineProperty = __webpack_require__("abdf").f;
var getInternalState = __webpack_require__("cdcd").get;

var RegExpPrototype = RegExp.prototype;
var TypeError = global.TypeError;

// `RegExp.prototype.dotAll` getter
// https://tc39.es/ecma262/#sec-get-regexp.prototype.dotall
if (DESCRIPTORS && UNSUPPORTED_DOT_ALL) {
  defineProperty(RegExpPrototype, 'dotAll', {
    configurable: true,
    get: function () {
      if (this === RegExpPrototype) return undefined;
      // We can't use InternalStateModule.getterFor because
      // we don't add metadata for regexps created by a literal.
      if (classof(this) === 'RegExp') {
        return !!getInternalState(this).dotAll;
      }
      throw TypeError('Incompatible receiver, RegExp required');
    }
  });
}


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

/***/ "e300":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony export (binding) */ __webpack_require__.d(__webpack_exports__, "a", function() { return _typeof; });
/* harmony import */ var core_js_modules_es_symbol_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("d6de");
/* harmony import */ var core_js_modules_es_symbol_js__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_symbol_js__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var core_js_modules_es_symbol_description_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("8d0f");
/* harmony import */ var core_js_modules_es_symbol_description_js__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_symbol_description_js__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var core_js_modules_es_object_to_string_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__("ef1f");
/* harmony import */ var core_js_modules_es_object_to_string_js__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_object_to_string_js__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var core_js_modules_es_symbol_iterator_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__("68b8");
/* harmony import */ var core_js_modules_es_symbol_iterator_js__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_symbol_iterator_js__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var core_js_modules_es_array_iterator_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__("9531");
/* harmony import */ var core_js_modules_es_array_iterator_js__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_array_iterator_js__WEBPACK_IMPORTED_MODULE_4__);
/* harmony import */ var core_js_modules_es_string_iterator_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__("f3b8");
/* harmony import */ var core_js_modules_es_string_iterator_js__WEBPACK_IMPORTED_MODULE_5___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_string_iterator_js__WEBPACK_IMPORTED_MODULE_5__);
/* harmony import */ var core_js_modules_web_dom_collections_iterator_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__("918c");
/* harmony import */ var core_js_modules_web_dom_collections_iterator_js__WEBPACK_IMPORTED_MODULE_6___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_web_dom_collections_iterator_js__WEBPACK_IMPORTED_MODULE_6__);







function _typeof(obj) {
  "@babel/helpers - typeof";

  if (typeof Symbol === "function" && typeof Symbol.iterator === "symbol") {
    _typeof = function _typeof(obj) {
      return typeof obj;
    };
  } else {
    _typeof = function _typeof(obj) {
      return obj && typeof Symbol === "function" && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj;
    };
  }

  return _typeof(obj);
}

/***/ }),

/***/ "e55f":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js?{"cacheDirectory":"node_modules/.cache/vue-loader","cacheIdentifier":"51edeb7e-vue-loader-template"}!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/staff/selector/FlowConditionBuildDialog.vue?vue&type=template&id=f13d8dde&scoped=true&
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('div',[(_vm.dialogVisible)?_c('el-dialog',{attrs:{"title":_vm.title,"visible":_vm.dialogVisible,"width":"80%","appendToBody":"","close-on-click-modal":false,"top":"8vh"},on:{"update:visible":function($event){_vm.dialogVisible=$event}}},[_c('div',{staticStyle:{"position":"relative","height":"450px","overflow":"auto"}},[_c('div',{staticStyle:{"position":"absolute","z-index":"2"}},[_c('form',{directives:[{name:"form",rawName:"v-form"}],attrs:{"data-vv-scope":"form1"}},[(!_vm.bindForm)?_c('el-container',[_c('div',{staticClass:"form-empty"},[_vm._v("请先绑定业表单")])]):_vm._e(),_vm._l((_vm.tabList),function(tab){return _c('table',{key:tab.indexStr,staticClass:"table-list custom_condition_tab table",style:(tab.style)},[_c('tbody',[_c('tr',[_c('td',{staticStyle:{"width":"220px"}},[_c('el-select',{staticStyle:{"width":"200px"},attrs:{"size":"mini"},on:{"change":function($event){return _vm.setFieldOtherInfo(this, tab, 1)}},model:{value:(tab.property),callback:function ($$v) {_vm.$set(tab, "property", $$v)},expression:"tab.property"}},_vm._l((_vm.varTree),function(fields,$index){return _c('el-option-group',{key:$index,attrs:{"label":fields.desc}},_vm._l((fields.children),function(m){return _c('el-option',{key:m.pathStr,attrs:{"value":m.pathStr,"label":m.desc}})}),1)}),1)],1),_c('td',{staticStyle:{"width":"100px"}},[_c('el-select',{staticStyle:{"width":"90px"},attrs:{"size":"mini"},model:{value:(tab.operator),callback:function ($$v) {_vm.$set(tab, "operator", $$v)},expression:"tab.operator"}},[_c('el-option',{attrs:{"label":"等于","value":"1"}}),_c('el-option',{attrs:{"label":"不等于","value":"2"}}),_c('el-option',{attrs:{"label":"大于","value":"3"}}),_c('el-option',{attrs:{"label":"小于","value":"4"}}),(tab.dataType == 'varchar')?_c('el-option',{attrs:{"label":"小于","value":"5"}},[_vm._v("包含")]):_vm._e(),(tab.dataType == 'varchar')?_c('el-option',{attrs:{"label":"小于","value":"6"}},[_vm._v("不包含")]):_vm._e()],1)],1),_c('td',{staticStyle:{"width":"100px"}},[_c('el-select',{staticClass:"selected_search",on:{"change":function($event){tab.value = ''}},model:{value:(tab.compType),callback:function ($$v) {_vm.$set(tab, "compType", $$v)},expression:"tab.compType"}},[_c('el-option',{attrs:{"label":"值","value":"1"}}),_c('el-option',{attrs:{"label":"属性","value":"2"}})],1)],1),_c('td',{directives:[{name:"show",rawName:"v-show",value:(tab.compType == '2'),expression:"tab.compType == '2'"}],staticStyle:{"width":"220px"}},[_c('el-select',{staticStyle:{"width":"200px"},attrs:{"validate":{ required: true },"size":"mini"},on:{"change":function($event){return _vm.setFieldOtherInfo(this, tab, 2)}},model:{value:(tab.value),callback:function ($$v) {_vm.$set(tab, "value", $$v)},expression:"tab.value"}},_vm._l((_vm.varTree),function(fields,$index){return _c('el-option-group',{key:$index,attrs:{"label":fields.desc}},_vm._l((fields.children),function(m){return _c('el-option',{directives:[{name:"show",rawName:"v-show",value:(_vm.IsShowfiled(m, tab)),expression:"IsShowfiled(m, tab)"}],key:m.pathStr,attrs:{"value":m.pathStr,"label":m.desc}})}),1)}),1)],1),(tab.compType != '2' && tab.dataType == 'date')?_c('td',{staticStyle:{"width":"220px"}},[_c('ht-date',{staticStyle:{"width":"215px"},attrs:{"validate":{ required: true },"format":tab.format,"showDate":true,"day":-3},model:{value:(tab.value),callback:function ($$v) {_vm.$set(tab, "value", $$v)},expression:"tab.value"}})],1):_vm._e(),(tab.compType != 2 && tab.dataType != 'date')?_c('td',{staticStyle:{"width":"220px"}},[_c('el-input',{staticStyle:{"width":"203px"},attrs:{"validate":{ required: true }},model:{value:(tab.value),callback:function ($$v) {_vm.$set(tab, "value", $$v)},expression:"tab.value"}})],1):_vm._e(),_c('td',{staticStyle:{"width":"60px"}},[_c('el-button',{attrs:{"size":"mini","icon":"el-icon-delete"},on:{"click":function($event){return _vm.removeCondition(tab.indexStr)}}})],1)])])])})],2),_vm._l((_vm.branchList),function(branch,$index){return _c('div',{key:branch.indexStr,staticClass:"labelrag",style:(branch.style)},[_c('el-select',{staticClass:"selected_search",on:{"change":function($event){return _vm.changecondition($index)}},model:{value:(branch.newjunction),callback:function ($$v) {_vm.$set(branch, "newjunction", $$v)},expression:"branch.newjunction"}},[_c('el-option',{attrs:{"label":"并且","value":"and"}}),_c('el-option',{attrs:{"label":"或者","value":"or"}}),_c('el-option',{attrs:{"label":"添加条件","value":"3"}}),(branch.condition != 'noAdd')?_c('el-option',{attrs:{"label":"添加联合条件","value":"4"}}):_vm._e(),(branch.condition != 'noDel')?_c('el-option',{attrs:{"label":"删除","value":"5"}}):_vm._e()],1)],1)})],2),_c('div',{staticStyle:{"position":"absolute","z-index":"1","width":"500px","height":"100%"},domProps:{"innerHTML":_vm._s(_vm.svgHtml)}})]),_c('span',{staticClass:"dialog-footer",attrs:{"slot":"footer"},slot:"footer"},[(_vm.bindForm)?_c('el-input',{attrs:{"type":"textarea","rows":2,"readonly":""},model:{value:(_vm.scriptStr),callback:function ($$v) {_vm.scriptStr=$$v},expression:"scriptStr"}}):_vm._e(),_c('div',[(_vm.bindForm)?_c('el-button',{attrs:{"type":"primary","size":"medium"},on:{"click":function($event){return _vm.previewCondition(false)}}},[_vm._v("预览表达式")]):_vm._e(),(_vm.bindForm)?_c('el-button',{attrs:{"type":"primary","size":"medium"},on:{"click":function($event){return _vm.previewCondition(true)}}},[_vm._v("确 定")]):_vm._e(),_c('el-button',{attrs:{"size":"medium"},on:{"click":function($event){_vm.dialogVisible = false}}},[_vm._v("取 消")])],1)],1)]):_vm._e()],1)}
var staticRenderFns = []


// CONCATENATED MODULE: ./src/components/staff/selector/FlowConditionBuildDialog.vue?vue&type=template&id=f13d8dde&scoped=true&

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--13-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/thread-loader/dist/cjs.js!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/babel-loader/lib!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/staff/selector/FlowConditionBuildDialog.vue?vue&type=script&lang=js&
var FlowConditionBuildDialogvue_type_script_lang_js_ = __webpack_require__("6945");

// CONCATENATED MODULE: ./src/components/staff/selector/FlowConditionBuildDialog.vue?vue&type=script&lang=js&
 /* harmony default export */ var selector_FlowConditionBuildDialogvue_type_script_lang_js_ = (FlowConditionBuildDialogvue_type_script_lang_js_["a" /* default */]); 
// EXTERNAL MODULE: ./src/components/staff/selector/FlowConditionBuildDialog.vue?vue&type=style&index=0&id=f13d8dde&scoped=true&lang=css&
var FlowConditionBuildDialogvue_type_style_index_0_id_f13d8dde_scoped_true_lang_css_ = __webpack_require__("f137");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/runtime/componentNormalizer.js
var componentNormalizer = __webpack_require__("2be6");

// CONCATENATED MODULE: ./src/components/staff/selector/FlowConditionBuildDialog.vue






/* normalize component */

var component = Object(componentNormalizer["a" /* default */])(
  selector_FlowConditionBuildDialogvue_type_script_lang_js_,
  render,
  staticRenderFns,
  false,
  null,
  "f13d8dde",
  null
  
)

/* harmony default export */ var FlowConditionBuildDialog = __webpack_exports__["default"] = (component.exports);

/***/ }),

/***/ "f137":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowConditionBuildDialog_vue_vue_type_style_index_0_id_f13d8dde_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("07ee");
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowConditionBuildDialog_vue_vue_type_style_index_0_id_f13d8dde_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowConditionBuildDialog_vue_vue_type_style_index_0_id_f13d8dde_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__);
/* unused harmony reexport * */


/***/ })

}]);