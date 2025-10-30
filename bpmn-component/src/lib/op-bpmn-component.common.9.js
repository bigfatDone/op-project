((typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] = (typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] || []).push([[9],{

/***/ "1cef":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony export (binding) */ __webpack_require__.d(__webpack_exports__, "a", function() { return _unsupportedIterableToArray; });
/* harmony import */ var core_js_modules_es_array_slice_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("33ef");
/* harmony import */ var core_js_modules_es_array_slice_js__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_array_slice_js__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var core_js_modules_es_object_to_string_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("ef1f");
/* harmony import */ var core_js_modules_es_object_to_string_js__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_object_to_string_js__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var core_js_modules_es_function_name_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__("868d");
/* harmony import */ var core_js_modules_es_function_name_js__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_function_name_js__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var core_js_modules_es_array_from_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__("8423");
/* harmony import */ var core_js_modules_es_array_from_js__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_array_from_js__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var core_js_modules_es_string_iterator_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__("f3b8");
/* harmony import */ var core_js_modules_es_string_iterator_js__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_string_iterator_js__WEBPACK_IMPORTED_MODULE_4__);
/* harmony import */ var core_js_modules_es_regexp_exec_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__("2aa5");
/* harmony import */ var core_js_modules_es_regexp_exec_js__WEBPACK_IMPORTED_MODULE_5___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_regexp_exec_js__WEBPACK_IMPORTED_MODULE_5__);
/* harmony import */ var core_js_modules_es_regexp_test_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__("dee9");
/* harmony import */ var core_js_modules_es_regexp_test_js__WEBPACK_IMPORTED_MODULE_6___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_regexp_test_js__WEBPACK_IMPORTED_MODULE_6__);
/* harmony import */ var _arrayLikeToArray_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__("9446");








function _unsupportedIterableToArray(o, minLen) {
  if (!o) return;
  if (typeof o === "string") return Object(_arrayLikeToArray_js__WEBPACK_IMPORTED_MODULE_7__[/* default */ "a"])(o, minLen);
  var n = Object.prototype.toString.call(o).slice(8, -1);
  if (n === "Object" && o.constructor) n = o.constructor.name;
  if (n === "Map" || n === "Set") return Array.from(o);
  if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return Object(_arrayLikeToArray_js__WEBPACK_IMPORTED_MODULE_7__[/* default */ "a"])(o, minLen);
}

/***/ }),

/***/ "2514":
/***/ (function(module, exports, __webpack_require__) {

var anObject = __webpack_require__("157c");
var iteratorClose = __webpack_require__("aaba");

// call something on iterator step with safe closing on error
module.exports = function (iterator, fn, value, ENTRIES) {
  try {
    return ENTRIES ? fn(anObject(value)[0], value[1]) : fn(value);
  } catch (error) {
    iteratorClose(iterator, 'throw', error);
  }
};


/***/ }),

/***/ "33ef":
/***/ (function(module, exports, __webpack_require__) {

"use strict";

var $ = __webpack_require__("6b1d");
var global = __webpack_require__("f498");
var isArray = __webpack_require__("c6de");
var isConstructor = __webpack_require__("c42f");
var isObject = __webpack_require__("7526");
var toAbsoluteIndex = __webpack_require__("9a0f");
var lengthOfArrayLike = __webpack_require__("0481");
var toIndexedObject = __webpack_require__("378c");
var createProperty = __webpack_require__("dac6");
var wellKnownSymbol = __webpack_require__("7d53");
var arrayMethodHasSpeciesSupport = __webpack_require__("189b");
var un$Slice = __webpack_require__("de02");

var HAS_SPECIES_SUPPORT = arrayMethodHasSpeciesSupport('slice');

var SPECIES = wellKnownSymbol('species');
var Array = global.Array;
var max = Math.max;

// `Array.prototype.slice` method
// https://tc39.es/ecma262/#sec-array.prototype.slice
// fallback for not array-like ES3 strings and DOM objects
$({ target: 'Array', proto: true, forced: !HAS_SPECIES_SUPPORT }, {
  slice: function slice(start, end) {
    var O = toIndexedObject(this);
    var length = lengthOfArrayLike(O);
    var k = toAbsoluteIndex(start, length);
    var fin = toAbsoluteIndex(end === undefined ? length : end, length);
    // inline `ArraySpeciesCreate` for usage native `Array#slice` where it's possible
    var Constructor, result, n;
    if (isArray(O)) {
      Constructor = O.constructor;
      // cross-realm fallback
      if (isConstructor(Constructor) && (Constructor === Array || isArray(Constructor.prototype))) {
        Constructor = undefined;
      } else if (isObject(Constructor)) {
        Constructor = Constructor[SPECIES];
        if (Constructor === null) Constructor = undefined;
      }
      if (Constructor === Array || Constructor === undefined) {
        return un$Slice(O, k, fin);
      }
    }
    result = new (Constructor === undefined ? Array : Constructor)(max(fin - k, 0));
    for (n = 0; k < fin; k++, n++) if (k in O) createProperty(result, n, O[k]);
    result.length = n;
    return result;
  }
});


/***/ }),

/***/ "3ad5":
/***/ (function(module, exports, __webpack_require__) {

"use strict";

var defineProperty = __webpack_require__("abdf").f;
var create = __webpack_require__("82e8");
var redefineAll = __webpack_require__("b203");
var bind = __webpack_require__("2117");
var anInstance = __webpack_require__("4cce");
var iterate = __webpack_require__("b578");
var defineIterator = __webpack_require__("2df4");
var setSpecies = __webpack_require__("0a1e");
var DESCRIPTORS = __webpack_require__("d4cb");
var fastKey = __webpack_require__("e023").fastKey;
var InternalStateModule = __webpack_require__("cdcd");

var setInternalState = InternalStateModule.set;
var internalStateGetterFor = InternalStateModule.getterFor;

module.exports = {
  getConstructor: function (wrapper, CONSTRUCTOR_NAME, IS_MAP, ADDER) {
    var Constructor = wrapper(function (that, iterable) {
      anInstance(that, Prototype);
      setInternalState(that, {
        type: CONSTRUCTOR_NAME,
        index: create(null),
        first: undefined,
        last: undefined,
        size: 0
      });
      if (!DESCRIPTORS) that.size = 0;
      if (iterable != undefined) iterate(iterable, that[ADDER], { that: that, AS_ENTRIES: IS_MAP });
    });

    var Prototype = Constructor.prototype;

    var getInternalState = internalStateGetterFor(CONSTRUCTOR_NAME);

    var define = function (that, key, value) {
      var state = getInternalState(that);
      var entry = getEntry(that, key);
      var previous, index;
      // change existing entry
      if (entry) {
        entry.value = value;
      // create new entry
      } else {
        state.last = entry = {
          index: index = fastKey(key, true),
          key: key,
          value: value,
          previous: previous = state.last,
          next: undefined,
          removed: false
        };
        if (!state.first) state.first = entry;
        if (previous) previous.next = entry;
        if (DESCRIPTORS) state.size++;
        else that.size++;
        // add to index
        if (index !== 'F') state.index[index] = entry;
      } return that;
    };

    var getEntry = function (that, key) {
      var state = getInternalState(that);
      // fast case
      var index = fastKey(key);
      var entry;
      if (index !== 'F') return state.index[index];
      // frozen object case
      for (entry = state.first; entry; entry = entry.next) {
        if (entry.key == key) return entry;
      }
    };

    redefineAll(Prototype, {
      // `{ Map, Set }.prototype.clear()` methods
      // https://tc39.es/ecma262/#sec-map.prototype.clear
      // https://tc39.es/ecma262/#sec-set.prototype.clear
      clear: function clear() {
        var that = this;
        var state = getInternalState(that);
        var data = state.index;
        var entry = state.first;
        while (entry) {
          entry.removed = true;
          if (entry.previous) entry.previous = entry.previous.next = undefined;
          delete data[entry.index];
          entry = entry.next;
        }
        state.first = state.last = undefined;
        if (DESCRIPTORS) state.size = 0;
        else that.size = 0;
      },
      // `{ Map, Set }.prototype.delete(key)` methods
      // https://tc39.es/ecma262/#sec-map.prototype.delete
      // https://tc39.es/ecma262/#sec-set.prototype.delete
      'delete': function (key) {
        var that = this;
        var state = getInternalState(that);
        var entry = getEntry(that, key);
        if (entry) {
          var next = entry.next;
          var prev = entry.previous;
          delete state.index[entry.index];
          entry.removed = true;
          if (prev) prev.next = next;
          if (next) next.previous = prev;
          if (state.first == entry) state.first = next;
          if (state.last == entry) state.last = prev;
          if (DESCRIPTORS) state.size--;
          else that.size--;
        } return !!entry;
      },
      // `{ Map, Set }.prototype.forEach(callbackfn, thisArg = undefined)` methods
      // https://tc39.es/ecma262/#sec-map.prototype.foreach
      // https://tc39.es/ecma262/#sec-set.prototype.foreach
      forEach: function forEach(callbackfn /* , that = undefined */) {
        var state = getInternalState(this);
        var boundFunction = bind(callbackfn, arguments.length > 1 ? arguments[1] : undefined);
        var entry;
        while (entry = entry ? entry.next : state.first) {
          boundFunction(entry.value, entry.key, this);
          // revert to the last existing entry
          while (entry && entry.removed) entry = entry.previous;
        }
      },
      // `{ Map, Set}.prototype.has(key)` methods
      // https://tc39.es/ecma262/#sec-map.prototype.has
      // https://tc39.es/ecma262/#sec-set.prototype.has
      has: function has(key) {
        return !!getEntry(this, key);
      }
    });

    redefineAll(Prototype, IS_MAP ? {
      // `Map.prototype.get(key)` method
      // https://tc39.es/ecma262/#sec-map.prototype.get
      get: function get(key) {
        var entry = getEntry(this, key);
        return entry && entry.value;
      },
      // `Map.prototype.set(key, value)` method
      // https://tc39.es/ecma262/#sec-map.prototype.set
      set: function set(key, value) {
        return define(this, key === 0 ? 0 : key, value);
      }
    } : {
      // `Set.prototype.add(value)` method
      // https://tc39.es/ecma262/#sec-set.prototype.add
      add: function add(value) {
        return define(this, value = value === 0 ? 0 : value, value);
      }
    });
    if (DESCRIPTORS) defineProperty(Prototype, 'size', {
      get: function () {
        return getInternalState(this).size;
      }
    });
    return Constructor;
  },
  setStrong: function (Constructor, CONSTRUCTOR_NAME, IS_MAP) {
    var ITERATOR_NAME = CONSTRUCTOR_NAME + ' Iterator';
    var getInternalCollectionState = internalStateGetterFor(CONSTRUCTOR_NAME);
    var getInternalIteratorState = internalStateGetterFor(ITERATOR_NAME);
    // `{ Map, Set }.prototype.{ keys, values, entries, @@iterator }()` methods
    // https://tc39.es/ecma262/#sec-map.prototype.entries
    // https://tc39.es/ecma262/#sec-map.prototype.keys
    // https://tc39.es/ecma262/#sec-map.prototype.values
    // https://tc39.es/ecma262/#sec-map.prototype-@@iterator
    // https://tc39.es/ecma262/#sec-set.prototype.entries
    // https://tc39.es/ecma262/#sec-set.prototype.keys
    // https://tc39.es/ecma262/#sec-set.prototype.values
    // https://tc39.es/ecma262/#sec-set.prototype-@@iterator
    defineIterator(Constructor, CONSTRUCTOR_NAME, function (iterated, kind) {
      setInternalState(this, {
        type: ITERATOR_NAME,
        target: iterated,
        state: getInternalCollectionState(iterated),
        kind: kind,
        last: undefined
      });
    }, function () {
      var state = getInternalIteratorState(this);
      var kind = state.kind;
      var entry = state.last;
      // revert to the last existing entry
      while (entry && entry.removed) entry = entry.previous;
      // get next entry
      if (!state.target || !(state.last = entry = entry ? entry.next : state.state.first)) {
        // or finish the iteration
        state.target = undefined;
        return { value: undefined, done: true };
      }
      // return step by kind
      if (kind == 'keys') return { value: entry.key, done: false };
      if (kind == 'values') return { value: entry.value, done: false };
      return { value: [entry.key, entry.value], done: false };
    }, IS_MAP ? 'entries' : 'values', !IS_MAP, true);

    // `{ Map, Set }.prototype[@@species]` accessors
    // https://tc39.es/ecma262/#sec-get-map-@@species
    // https://tc39.es/ecma262/#sec-get-set-@@species
    setSpecies(CONSTRUCTOR_NAME);
  }
};


/***/ }),

/***/ "5a6b":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony default export */ __webpack_exports__["a"] = ([{
  bpmPluginDef: {
    pluginName: null,
    source: '',
    account: '',
    userName: '',
    var: null,
    extract: 'EXACT_NOEXACT',
    logicCal: 'OR'
  },
  description: '',
  pluginClass: 'com.hotent.bpm.plugin.usercalc.cusers.runtime.CusersPlugin',
  title: '用户',
  pluginXml: '<cusers xmlns="http://www.jee-soft.cn/bpm/plugins/userCalc/cusers" extract="no" logicCal="or" source=""/>',
  json: '',
  type: 'cusers'
}, {
  bpmPluginDef: {
    pluginName: null,
    posCode: null,
    posName: null,
    extract: 'EXACT_NOEXACT',
    logicCal: 'OR'
  },
  description: null,
  pluginClass: 'com.hotent.bpm.plugin.usercalc.position.runtime.PositionPlugin',
  title: '岗位',
  pluginXml: '<position xmlns="http://www.jee-soft.cn/bpm/plugins/userCalc/position" logicCal="or"  extract="no" posCode="null" posName="null" />',
  json: '',
  type: 'position'
}, {
  bpmPluginDef: {
    pluginName: null,
    orgCode: null,
    orgName: null,
    extract: 'EXACT_NOEXACT',
    logicCal: 'OR'
  },
  description: null,
  pluginClass: 'com.hotent.bpm.plugin.usercalc.org.runtime.OrgPlugin',
  title: '部门',
  pluginXml: '<org xmlns="http://www.jee-soft.cn/bpm/plugins/userCalc/org" logicCal="or"  extract="no" orgCode="null" orgName="null" />',
  json: '',
  type: 'org'
}, {
  bpmPluginDef: {
    pluginName: null,
    script: '',
    description: '',
    scriptId: '',
    params: '',
    extract: 'EXACT_NOEXACT',
    logicCal: 'OR'
  },
  description: '',
  pluginClass: 'com.hotent.bpm.plugin.usercalc.hrScript.runtime.HrScriptPlugin',
  title: '人员脚本',
  pluginXml: '<hrScript xmlns="http://www.jee-soft.cn/bpm/plugins/userCalc/hrScript"   logicCal="or" extract="no"><content><![CDATA[]]></content><description><![CDATA[]]></description><scriptId><![CDATA[]]></scriptId><params><![CDATA[]]></params></hrScript>',
  json: '',
  type: 'hrScript'
}]);

/***/ }),

/***/ "6271":
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin

/***/ }),

/***/ "68b8":
/***/ (function(module, exports, __webpack_require__) {

var defineWellKnownSymbol = __webpack_require__("6a89");

// `Symbol.iterator` well-known symbol
// https://tc39.es/ecma262/#sec-symbol.iterator
defineWellKnownSymbol('iterator');


/***/ }),

/***/ "8423":
/***/ (function(module, exports, __webpack_require__) {

var $ = __webpack_require__("6b1d");
var from = __webpack_require__("ccae");
var checkCorrectnessOfIteration = __webpack_require__("3211");

var INCORRECT_ITERATION = !checkCorrectnessOfIteration(function (iterable) {
  // eslint-disable-next-line es/no-array-from -- required for testing
  Array.from(iterable);
});

// `Array.from` method
// https://tc39.es/ecma262/#sec-array.from
$({ target: 'Array', stat: true, forced: INCORRECT_ITERATION }, {
  from: from
});


/***/ }),

/***/ "8aef":
/***/ (function(module, exports, __webpack_require__) {

"use strict";

var $ = __webpack_require__("6b1d");
var global = __webpack_require__("f498");
var uncurryThis = __webpack_require__("70b7");
var isForced = __webpack_require__("ebac");
var redefine = __webpack_require__("b8ba");
var InternalMetadataModule = __webpack_require__("e023");
var iterate = __webpack_require__("b578");
var anInstance = __webpack_require__("4cce");
var isCallable = __webpack_require__("3ce8");
var isObject = __webpack_require__("7526");
var fails = __webpack_require__("72df");
var checkCorrectnessOfIteration = __webpack_require__("3211");
var setToStringTag = __webpack_require__("fa46");
var inheritIfRequired = __webpack_require__("8fa9");

module.exports = function (CONSTRUCTOR_NAME, wrapper, common) {
  var IS_MAP = CONSTRUCTOR_NAME.indexOf('Map') !== -1;
  var IS_WEAK = CONSTRUCTOR_NAME.indexOf('Weak') !== -1;
  var ADDER = IS_MAP ? 'set' : 'add';
  var NativeConstructor = global[CONSTRUCTOR_NAME];
  var NativePrototype = NativeConstructor && NativeConstructor.prototype;
  var Constructor = NativeConstructor;
  var exported = {};

  var fixMethod = function (KEY) {
    var uncurriedNativeMethod = uncurryThis(NativePrototype[KEY]);
    redefine(NativePrototype, KEY,
      KEY == 'add' ? function add(value) {
        uncurriedNativeMethod(this, value === 0 ? 0 : value);
        return this;
      } : KEY == 'delete' ? function (key) {
        return IS_WEAK && !isObject(key) ? false : uncurriedNativeMethod(this, key === 0 ? 0 : key);
      } : KEY == 'get' ? function get(key) {
        return IS_WEAK && !isObject(key) ? undefined : uncurriedNativeMethod(this, key === 0 ? 0 : key);
      } : KEY == 'has' ? function has(key) {
        return IS_WEAK && !isObject(key) ? false : uncurriedNativeMethod(this, key === 0 ? 0 : key);
      } : function set(key, value) {
        uncurriedNativeMethod(this, key === 0 ? 0 : key, value);
        return this;
      }
    );
  };

  var REPLACE = isForced(
    CONSTRUCTOR_NAME,
    !isCallable(NativeConstructor) || !(IS_WEAK || NativePrototype.forEach && !fails(function () {
      new NativeConstructor().entries().next();
    }))
  );

  if (REPLACE) {
    // create collection constructor
    Constructor = common.getConstructor(wrapper, CONSTRUCTOR_NAME, IS_MAP, ADDER);
    InternalMetadataModule.enable();
  } else if (isForced(CONSTRUCTOR_NAME, true)) {
    var instance = new Constructor();
    // early implementations not supports chaining
    var HASNT_CHAINING = instance[ADDER](IS_WEAK ? {} : -0, 1) != instance;
    // V8 ~ Chromium 40- weak-collections throws on primitives, but should return false
    var THROWS_ON_PRIMITIVES = fails(function () { instance.has(1); });
    // most early implementations doesn't supports iterables, most modern - not close it correctly
    // eslint-disable-next-line no-new -- required for testing
    var ACCEPT_ITERABLES = checkCorrectnessOfIteration(function (iterable) { new NativeConstructor(iterable); });
    // for early implementations -0 and +0 not the same
    var BUGGY_ZERO = !IS_WEAK && fails(function () {
      // V8 ~ Chromium 42- fails only with 5+ elements
      var $instance = new NativeConstructor();
      var index = 5;
      while (index--) $instance[ADDER](index, index);
      return !$instance.has(-0);
    });

    if (!ACCEPT_ITERABLES) {
      Constructor = wrapper(function (dummy, iterable) {
        anInstance(dummy, NativePrototype);
        var that = inheritIfRequired(new NativeConstructor(), dummy, Constructor);
        if (iterable != undefined) iterate(iterable, that[ADDER], { that: that, AS_ENTRIES: IS_MAP });
        return that;
      });
      Constructor.prototype = NativePrototype;
      NativePrototype.constructor = Constructor;
    }

    if (THROWS_ON_PRIMITIVES || BUGGY_ZERO) {
      fixMethod('delete');
      fixMethod('has');
      IS_MAP && fixMethod('get');
    }

    if (BUGGY_ZERO || HASNT_CHAINING) fixMethod(ADDER);

    // weak collections should not contains .clear method
    if (IS_WEAK && NativePrototype.clear) delete NativePrototype.clear;
  }

  exported[CONSTRUCTOR_NAME] = Constructor;
  $({ global: true, forced: Constructor != NativeConstructor }, exported);

  setToStringTag(Constructor, CONSTRUCTOR_NAME);

  if (!IS_WEAK) common.setStrong(Constructor, CONSTRUCTOR_NAME, IS_MAP);

  return Constructor;
};


/***/ }),

/***/ "8d0f":
/***/ (function(module, exports, __webpack_require__) {

"use strict";
// `Symbol.prototype.description` getter
// https://tc39.es/ecma262/#sec-symbol.prototype.description

var $ = __webpack_require__("6b1d");
var DESCRIPTORS = __webpack_require__("d4cb");
var global = __webpack_require__("f498");
var uncurryThis = __webpack_require__("70b7");
var hasOwn = __webpack_require__("7a25");
var isCallable = __webpack_require__("3ce8");
var isPrototypeOf = __webpack_require__("fb9b");
var toString = __webpack_require__("2a3e");
var defineProperty = __webpack_require__("abdf").f;
var copyConstructorProperties = __webpack_require__("b634");

var NativeSymbol = global.Symbol;
var SymbolPrototype = NativeSymbol && NativeSymbol.prototype;

if (DESCRIPTORS && isCallable(NativeSymbol) && (!('description' in SymbolPrototype) ||
  // Safari 12 bug
  NativeSymbol().description !== undefined
)) {
  var EmptyStringDescriptionStore = {};
  // wrap Symbol constructor for correct work with undefined description
  var SymbolWrapper = function Symbol() {
    var description = arguments.length < 1 || arguments[0] === undefined ? undefined : toString(arguments[0]);
    var result = isPrototypeOf(SymbolPrototype, this)
      ? new NativeSymbol(description)
      // in Edge 13, String(Symbol(undefined)) === 'Symbol(undefined)'
      : description === undefined ? NativeSymbol() : NativeSymbol(description);
    if (description === '') EmptyStringDescriptionStore[result] = true;
    return result;
  };

  copyConstructorProperties(SymbolWrapper, NativeSymbol);
  SymbolWrapper.prototype = SymbolPrototype;
  SymbolPrototype.constructor = SymbolWrapper;

  var NATIVE_SYMBOL = String(NativeSymbol('test')) == 'Symbol(test)';
  var symbolToString = uncurryThis(SymbolPrototype.toString);
  var symbolValueOf = uncurryThis(SymbolPrototype.valueOf);
  var regexp = /^Symbol\((.*)\)[^)]+$/;
  var replace = uncurryThis(''.replace);
  var stringSlice = uncurryThis(''.slice);

  defineProperty(SymbolPrototype, 'description', {
    configurable: true,
    get: function description() {
      var symbol = symbolValueOf(this);
      var string = symbolToString(symbol);
      if (hasOwn(EmptyStringDescriptionStore, symbol)) return '';
      var desc = NATIVE_SYMBOL ? stringSlice(string, 7, -1) : replace(string, regexp, '$1');
      return desc === '' ? undefined : desc;
    }
  });

  $({ global: true, forced: true }, {
    Symbol: SymbolWrapper
  });
}


/***/ }),

/***/ "9446":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony export (binding) */ __webpack_require__.d(__webpack_exports__, "a", function() { return _arrayLikeToArray; });
function _arrayLikeToArray(arr, len) {
  if (len == null || len > arr.length) len = arr.length;

  for (var i = 0, arr2 = new Array(len); i < len; i++) {
    arr2[i] = arr[i];
  }

  return arr2;
}

/***/ }),

/***/ "95ad":
/***/ (function(module, exports, __webpack_require__) {

var fails = __webpack_require__("72df");

module.exports = !fails(function () {
  // eslint-disable-next-line es/no-object-isextensible, es/no-object-preventextensions -- required for testing
  return Object.isExtensible(Object.preventExtensions({}));
});


/***/ }),

/***/ "9bd2":
/***/ (function(module, exports, __webpack_require__) {

"use strict";

var collection = __webpack_require__("8aef");
var collectionStrong = __webpack_require__("3ad5");

// `Map` constructor
// https://tc39.es/ecma262/#sec-map-objects
collection('Map', function (init) {
  return function Map() { return init(this, arguments.length ? arguments[0] : undefined); };
}, collectionStrong);


/***/ }),

/***/ "a312":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowNodeUserCondition_vue_vue_type_style_index_0_id_ed8c0116_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("6271");
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowNodeUserCondition_vue_vue_type_style_index_0_id_ed8c0116_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_FlowNodeUserCondition_vue_vue_type_style_index_0_id_ed8c0116_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__);
/* unused harmony reexport * */


/***/ }),

/***/ "ba35":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js?{"cacheDirectory":"node_modules/.cache/vue-loader","cacheIdentifier":"51edeb7e-vue-loader-template"}!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/staff/FlowNodeUserCondition.vue?vue&type=template&id=ed8c0116&scoped=true&
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('div',[(_vm.dialogVisible)?_c('el-dialog',{attrs:{"title":_vm.title,"visible":_vm.dialogVisible,"width":"60%","appendToBody":"","close-on-click-modal":false},on:{"update:visible":function($event){_vm.dialogVisible=$event}}},[_c('el-container',[_c('el-tabs',{staticStyle:{"width":"100%"},attrs:{"type":"card"},model:{value:(_vm.userConditionTab),callback:function ($$v) {_vm.userConditionTab=$$v},expression:"userConditionTab"}},[_c('el-tab-pane',{attrs:{"label":"人员设置","name":"first"}},[_c('form',{directives:[{name:"form",rawName:"v-form"}]},[_c('el-button',{staticClass:"mb-2",attrs:{"icon":"el-icon-plus"},on:{"click":_vm.addCalc}},[_vm._v("添加")]),_c('table',{staticClass:"table table-bordered",staticStyle:{"border-spacing":"0","width":"100%"}},[_c('thead',[_c('tr',[_c('th',{attrs:{"width":"200"}},[_vm._v("用户类型")]),_c('th',[_vm._v("用户来自")]),_c('th',{attrs:{"width":"120"}},[_vm._v("抽取用户")]),_c('th',{attrs:{"width":"100"}},[_vm._v("运算类型")]),_c('th',{attrs:{"width":"120"}},[_vm._v("操作")])])]),_c('tbody',_vm._l((_vm.userRule.calcs),function(calc,$index){return _c('tr',{key:$index},[_c('td',[_c('el-select',{attrs:{"size":"mini","placeholder":"请选择"},on:{"change":function($event){return _vm.calcTypeChange(calc)}},model:{value:(calc.pluginType),callback:function ($$v) {_vm.$set(calc, "pluginType", $$v)},expression:"calc.pluginType"}},_vm._l((_vm.nodeUserPluginList),function(item){return _c('el-option',{key:item.type,attrs:{"label":item.title,"value":item.type}})}),1)],1),_c('td',[(calc.pluginType === 'org')?_c('eipOrgSelector',{attrs:{"single":true,"appendToBody":true,"config":{
                          id: 'userRule.calcs[' + $index + '].orgCode'
                        }},model:{value:(calc.orgName),callback:function ($$v) {_vm.$set(calc, "orgName", $$v)},expression:"calc.orgName"}}):_vm._e(),(calc.pluginType === 'position')?_c('eipPostSelector',{attrs:{"single":true,"appendToBody":true,"config":{
                          id: 'userRule.calcs[' + $index + '].posCode'
                        }},model:{value:(calc.posName),callback:function ($$v) {_vm.$set(calc, "posName", $$v)},expression:"calc.posName"}}):_vm._e(),_c('el-button',{directives:[{name:"show",rawName:"v-show",value:(calc.pluginType === 'hrScript' || calc.pluginType === 'cusers'),expression:"calc.pluginType === 'hrScript' || calc.pluginType === 'cusers'"}],on:{"click":function($event){return _vm.selector($index)}}},[_vm._v("选择")]),_c('span',{directives:[{name:"show",rawName:"v-show",value:(calc.pluginType === 'hrScript' || calc.pluginType === 'cusers'),expression:"calc.pluginType === 'hrScript' || calc.pluginType === 'cusers'"}],staticStyle:{"font-size":"13px"}},[_vm._v(_vm._s(calc.description))]),(calc.pluginType === 'sameNode')?_c('el-select',{attrs:{"size":"mini","placeholder":"请选择"},on:{"change":function($event){return _vm.changeSameNode(calc)}},model:{value:(calc.nodeId),callback:function ($$v) {_vm.$set(calc, "nodeId", $$v)},expression:"calc.nodeId"}},_vm._l((_vm.nodeList),function(item){return _c('el-option',{key:item.nodeId,attrs:{"label":item.name,"value":item.nodeId}})}),1):_vm._e()],1),_c('td',[(_vm.userRule.nodeType === 'userTask')?_c('el-select',{attrs:{"size":"mini"},model:{value:(calc.extract),callback:function ($$v) {_vm.$set(calc, "extract", $$v)},expression:"calc.extract"}},[_c('el-option',{attrs:{"label":"不抽取","value":"no"}}),_c('el-option',{attrs:{"label":"抽取","value":"extract"}})],1):_vm._e(),(_vm.userRule.nodeType === 'signTask')?_c('el-select',{attrs:{"size":"mini"},model:{value:(calc.extract),callback:function ($$v) {_vm.$set(calc, "extract", $$v)},expression:"calc.extract"}},[_c('el-option',{attrs:{"label":"不抽取","value":"no"}}),_c('el-option',{attrs:{"label":"抽取","value":"extract"}}),_c('el-option',{attrs:{"label":"延迟抽取","value":"secondExtract"}}),_c('el-option',{attrs:{"label":"用户组合","value":"usergroup"}})],1):_vm._e()],1),_c('td',[($index != 0)?_c('el-select',{attrs:{"size":"mini"},model:{value:(calc.logicCal),callback:function ($$v) {_vm.$set(calc, "logicCal", $$v)},expression:"calc.logicCal"}},[_c('el-option',{attrs:{"label":"或","value":"or"}}),_c('el-option',{attrs:{"label":"与","value":"and"}}),_c('el-option',{attrs:{"label":"排除","value":"exclude"}})],1):_vm._e()],1),_c('td',[_c('el-button',{attrs:{"icon":"el-icon-arrow-up"},on:{"click":function($event){return _vm.ArrayTool(_vm.userRule.calcs, $index, 'up')}}}),_c('el-button',{attrs:{"icon":"el-icon-arrow-down"},on:{"click":function($event){return _vm.ArrayTool(_vm.userRule.calcs, $index)}}}),_c('el-button',{attrs:{"icon":"el-icon-delete"},on:{"click":function($event){return _vm.userRule.calcs.remove(_vm.userRule.calcs[$index])}}})],1)])}),0)]),_c('FlowCustomScriptSelector',{ref:"flowCustomScriptSelector",attrs:{"append-to-body":""},on:{"customScriptSelectorConfirm":_vm.customScriptSelectorConfirm}})],1)]),_c('el-tab-pane',{attrs:{"label":"人员规则设置","name":"second"}},[_c('div',{staticStyle:{"position":"absolute","z-index":"2"}},[_vm._l((_vm.tabList),function(tab){return _c('table',{key:tab.indexStr,staticClass:"table-list custom_condition_tab table",style:(tab.style)},[_c('tbody',[_c('tr',[_c('td',{staticStyle:{"width":"12%","text-align":"center"}},[_c('el-select',{staticStyle:{"width":"80px"},attrs:{"disabled":_vm.isNotEmpty(tab.conDesc),"size":"mini"},model:{value:(tab.ruleType),callback:function ($$v) {_vm.$set(tab, "ruleType", $$v)},expression:"tab.ruleType"}},[_c('el-option',{attrs:{"label":"规则","value":"1"}}),_c('el-option',{attrs:{"label":"脚本","value":"2"}})],1)],1),_c('td',[_c('span',[_vm._v(" "+_vm._s(tab.conDesc)+" ")]),_c('div',{staticStyle:{"display":"inline-block","float":"right"}},[(tab.conDesc)?_c('el-button',{attrs:{"icon":"el-icon-edit"},on:{"click":function($event){return _vm.editCondition(tab)}}}):_vm._e(),(!tab.conDesc)?_c('el-button',{attrs:{"icon":"el-icon-plus"},on:{"click":function($event){return _vm.editCondition(tab)}}}):_vm._e(),_c('el-button',{attrs:{"icon":"el-icon-delete"},on:{"click":function($event){return _vm.removeCondition(tab.indexStr)}}})],1)])])])])}),_vm._l((_vm.branchList),function(branch,$index){return _c('div',{key:branch.indexStr,staticClass:"labelrag",style:(branch.style)},[_c('el-select',{staticClass:"selected_search",on:{"change":function($event){return _vm.changecondition($index)}},model:{value:(branch.newjunction),callback:function ($$v) {_vm.$set(branch, "newjunction", $$v)},expression:"branch.newjunction"}},[_c('el-option',{attrs:{"label":"并且","value":"and"}}),_c('el-option',{attrs:{"label":"或者","value":"or"}}),_c('el-option',{attrs:{"label":"添加条件","value":"3"}}),(branch.condition != 'noAdd')?_c('el-option',{attrs:{"label":"添加联合条件","value":"4"}}):_vm._e(),(branch.condition != 'noDel')?_c('el-option',{attrs:{"label":"删除","value":"5"}}):_vm._e()],1)],1)})],2),_c('div',{staticStyle:{"position":"absolute","z-index":"1","width":"500px","height":"100%"},domProps:{"innerHTML":_vm._s(_vm.svgHtml)}})])],1)],1),_c('span',{staticClass:"dialog-footer",attrs:{"slot":"footer"},slot:"footer"},[_c('el-button',{attrs:{"type":"primary","size":"medium"},on:{"click":_vm.handleClose}},[_vm._v("确 定")]),_c('el-button',{attrs:{"size":"medium"},on:{"click":function($event){_vm.dialogVisible = false}}},[_vm._v("取 消")])],1)],1):_vm._e(),_c('FlowNodeCusersSelector',{ref:"flowNodeCusersSelector",attrs:{"append-to-body":""},on:{"cuserSelectorConfirm":_vm.cuserSelectorConfirm}})],1)}
var staticRenderFns = []


// CONCATENATED MODULE: ./src/components/staff/FlowNodeUserCondition.vue?vue&type=template&id=ed8c0116&scoped=true&

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--13-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/thread-loader/dist/cjs.js!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/babel-loader/lib!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/staff/FlowNodeUserCondition.vue?vue&type=script&lang=js&
var FlowNodeUserConditionvue_type_script_lang_js_ = __webpack_require__("f5ac");

// CONCATENATED MODULE: ./src/components/staff/FlowNodeUserCondition.vue?vue&type=script&lang=js&
 /* harmony default export */ var staff_FlowNodeUserConditionvue_type_script_lang_js_ = (FlowNodeUserConditionvue_type_script_lang_js_["a" /* default */]); 
// EXTERNAL MODULE: ./src/components/staff/FlowNodeUserCondition.vue?vue&type=style&index=0&id=ed8c0116&scoped=true&lang=css&
var FlowNodeUserConditionvue_type_style_index_0_id_ed8c0116_scoped_true_lang_css_ = __webpack_require__("a312");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/runtime/componentNormalizer.js
var componentNormalizer = __webpack_require__("2be6");

// CONCATENATED MODULE: ./src/components/staff/FlowNodeUserCondition.vue






/* normalize component */

var component = Object(componentNormalizer["a" /* default */])(
  staff_FlowNodeUserConditionvue_type_script_lang_js_,
  render,
  staticRenderFns,
  false,
  null,
  "ed8c0116",
  null
  
)

/* harmony default export */ var FlowNodeUserCondition = __webpack_exports__["default"] = (component.exports);

/***/ }),

/***/ "c580":
/***/ (function(module, exports, __webpack_require__) {

var fails = __webpack_require__("72df");
var isObject = __webpack_require__("7526");
var classof = __webpack_require__("6a61");
var ARRAY_BUFFER_NON_EXTENSIBLE = __webpack_require__("d75f");

// eslint-disable-next-line es/no-object-isextensible -- safe
var $isExtensible = Object.isExtensible;
var FAILS_ON_PRIMITIVES = fails(function () { $isExtensible(1); });

// `Object.isExtensible` method
// https://tc39.es/ecma262/#sec-object.isextensible
module.exports = (FAILS_ON_PRIMITIVES || ARRAY_BUFFER_NON_EXTENSIBLE) ? function isExtensible(it) {
  if (!isObject(it)) return false;
  if (ARRAY_BUFFER_NON_EXTENSIBLE && classof(it) == 'ArrayBuffer') return false;
  return $isExtensible ? $isExtensible(it) : true;
} : $isExtensible;


/***/ }),

/***/ "ccae":
/***/ (function(module, exports, __webpack_require__) {

"use strict";

var global = __webpack_require__("f498");
var bind = __webpack_require__("2117");
var call = __webpack_require__("b546");
var toObject = __webpack_require__("37d1");
var callWithSafeIterationClosing = __webpack_require__("2514");
var isArrayIteratorMethod = __webpack_require__("c965");
var isConstructor = __webpack_require__("c42f");
var lengthOfArrayLike = __webpack_require__("0481");
var createProperty = __webpack_require__("dac6");
var getIterator = __webpack_require__("3f5a");
var getIteratorMethod = __webpack_require__("0446");

var Array = global.Array;

// `Array.from` method implementation
// https://tc39.es/ecma262/#sec-array.from
module.exports = function from(arrayLike /* , mapfn = undefined, thisArg = undefined */) {
  var O = toObject(arrayLike);
  var IS_CONSTRUCTOR = isConstructor(this);
  var argumentsLength = arguments.length;
  var mapfn = argumentsLength > 1 ? arguments[1] : undefined;
  var mapping = mapfn !== undefined;
  if (mapping) mapfn = bind(mapfn, argumentsLength > 2 ? arguments[2] : undefined);
  var iteratorMethod = getIteratorMethod(O);
  var index = 0;
  var length, result, step, iterator, next, value;
  // if the target is not iterable or it's an array with the default iterator - use a simple case
  if (iteratorMethod && !(this == Array && isArrayIteratorMethod(iteratorMethod))) {
    iterator = getIterator(O, iteratorMethod);
    next = iterator.next;
    result = IS_CONSTRUCTOR ? new this() : [];
    for (;!(step = call(next, iterator)).done; index++) {
      value = mapping ? callWithSafeIterationClosing(iterator, mapfn, [step.value, index], true) : step.value;
      createProperty(result, index, value);
    }
  } else {
    length = lengthOfArrayLike(O);
    result = IS_CONSTRUCTOR ? new this(length) : Array(length);
    for (;length > index; index++) {
      value = mapping ? mapfn(O[index], index) : O[index];
      createProperty(result, index, value);
    }
  }
  result.length = index;
  return result;
};


/***/ }),

/***/ "d75f":
/***/ (function(module, exports, __webpack_require__) {

// FF26- bug: ArrayBuffers are non-extensible, but Object.isExtensible does not report it
var fails = __webpack_require__("72df");

module.exports = fails(function () {
  if (typeof ArrayBuffer == 'function') {
    var buffer = new ArrayBuffer(8);
    // eslint-disable-next-line es/no-object-isextensible, es/no-object-defineproperty -- safe
    if (Object.isExtensible(buffer)) Object.defineProperty(buffer, 'a', { value: 8 });
  }
});


/***/ }),

/***/ "da1e":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony export (binding) */ __webpack_require__.d(__webpack_exports__, "a", function() { return _createForOfIteratorHelper; });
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
/* harmony import */ var _unsupportedIterableToArray_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__("1cef");








function _createForOfIteratorHelper(o, allowArrayLike) {
  var it = typeof Symbol !== "undefined" && o[Symbol.iterator] || o["@@iterator"];

  if (!it) {
    if (Array.isArray(o) || (it = Object(_unsupportedIterableToArray_js__WEBPACK_IMPORTED_MODULE_7__[/* default */ "a"])(o)) || allowArrayLike && o && typeof o.length === "number") {
      if (it) o = it;
      var i = 0;

      var F = function F() {};

      return {
        s: F,
        n: function n() {
          if (i >= o.length) return {
            done: true
          };
          return {
            done: false,
            value: o[i++]
          };
        },
        e: function e(_e) {
          throw _e;
        },
        f: F
      };
    }

    throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
  }

  var normalCompletion = true,
      didErr = false,
      err;
  return {
    s: function s() {
      it = it.call(o);
    },
    n: function n() {
      var step = it.next();
      normalCompletion = step.done;
      return step;
    },
    e: function e(_e2) {
      didErr = true;
      err = _e2;
    },
    f: function f() {
      try {
        if (!normalCompletion && it["return"] != null) it["return"]();
      } finally {
        if (didErr) throw err;
      }
    }
  };
}

/***/ }),

/***/ "dee9":
/***/ (function(module, exports, __webpack_require__) {

"use strict";

// TODO: Remove from `core-js@4` since it's moved to entry points
__webpack_require__("2aa5");
var $ = __webpack_require__("6b1d");
var global = __webpack_require__("f498");
var call = __webpack_require__("b546");
var uncurryThis = __webpack_require__("70b7");
var isCallable = __webpack_require__("3ce8");
var isObject = __webpack_require__("7526");

var DELEGATES_TO_EXEC = function () {
  var execCalled = false;
  var re = /[ac]/;
  re.exec = function () {
    execCalled = true;
    return /./.exec.apply(this, arguments);
  };
  return re.test('abc') === true && execCalled;
}();

var Error = global.Error;
var un$Test = uncurryThis(/./.test);

// `RegExp.prototype.test` method
// https://tc39.es/ecma262/#sec-regexp.prototype.test
$({ target: 'RegExp', proto: true, forced: !DELEGATES_TO_EXEC }, {
  test: function (str) {
    var exec = this.exec;
    if (!isCallable(exec)) return un$Test(this, str);
    var result = call(exec, this, str);
    if (result !== null && !isObject(result)) {
      throw new Error('RegExp exec method returned something other than an Object or null');
    }
    return !!result;
  }
});


/***/ }),

/***/ "e023":
/***/ (function(module, exports, __webpack_require__) {

var $ = __webpack_require__("6b1d");
var uncurryThis = __webpack_require__("70b7");
var hiddenKeys = __webpack_require__("d687");
var isObject = __webpack_require__("7526");
var hasOwn = __webpack_require__("7a25");
var defineProperty = __webpack_require__("abdf").f;
var getOwnPropertyNamesModule = __webpack_require__("65d0");
var getOwnPropertyNamesExternalModule = __webpack_require__("ee58");
var isExtensible = __webpack_require__("c580");
var uid = __webpack_require__("1d8a");
var FREEZING = __webpack_require__("95ad");

var REQUIRED = false;
var METADATA = uid('meta');
var id = 0;

var setMetadata = function (it) {
  defineProperty(it, METADATA, { value: {
    objectID: 'O' + id++, // object ID
    weakData: {}          // weak collections IDs
  } });
};

var fastKey = function (it, create) {
  // return a primitive with prefix
  if (!isObject(it)) return typeof it == 'symbol' ? it : (typeof it == 'string' ? 'S' : 'P') + it;
  if (!hasOwn(it, METADATA)) {
    // can't set metadata to uncaught frozen object
    if (!isExtensible(it)) return 'F';
    // not necessary to add metadata
    if (!create) return 'E';
    // add missing metadata
    setMetadata(it);
  // return object ID
  } return it[METADATA].objectID;
};

var getWeakData = function (it, create) {
  if (!hasOwn(it, METADATA)) {
    // can't set metadata to uncaught frozen object
    if (!isExtensible(it)) return true;
    // not necessary to add metadata
    if (!create) return false;
    // add missing metadata
    setMetadata(it);
  // return the store of weak collections IDs
  } return it[METADATA].weakData;
};

// add metadata on freeze-family methods calling
var onFreeze = function (it) {
  if (FREEZING && REQUIRED && isExtensible(it) && !hasOwn(it, METADATA)) setMetadata(it);
  return it;
};

var enable = function () {
  meta.enable = function () { /* empty */ };
  REQUIRED = true;
  var getOwnPropertyNames = getOwnPropertyNamesModule.f;
  var splice = uncurryThis([].splice);
  var test = {};
  test[METADATA] = 1;

  // prevent exposing of metadata key
  if (getOwnPropertyNames(test).length) {
    getOwnPropertyNamesModule.f = function (it) {
      var result = getOwnPropertyNames(it);
      for (var i = 0, length = result.length; i < length; i++) {
        if (result[i] === METADATA) {
          splice(result, i, 1);
          break;
        }
      } return result;
    };

    $({ target: 'Object', stat: true, forced: true }, {
      getOwnPropertyNames: getOwnPropertyNamesExternalModule.f
    });
  }
};

var meta = module.exports = {
  enable: enable,
  fastKey: fastKey,
  getWeakData: getWeakData,
  onFreeze: onFreeze
};

hiddenKeys[METADATA] = true;


/***/ }),

/***/ "f5ac":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony import */ var _Volumes_Work_SC_work_space_bpmn_process_designer_node_modules_babel_runtime_helpers_esm_createForOfIteratorHelper_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("da1e");
/* harmony import */ var _Volumes_Work_SC_work_space_bpmn_process_designer_node_modules_babel_runtime_helpers_esm_asyncToGenerator_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("42c2");
/* harmony import */ var _Volumes_Work_SC_work_space_bpmn_process_designer_node_modules_babel_runtime_helpers_esm_objectSpread2_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__("0b38");
/* harmony import */ var regenerator_runtime_runtime_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__("df26");
/* harmony import */ var regenerator_runtime_runtime_js__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(regenerator_runtime_runtime_js__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var core_js_modules_es_array_iterator_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__("9531");
/* harmony import */ var core_js_modules_es_array_iterator_js__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_array_iterator_js__WEBPACK_IMPORTED_MODULE_4__);
/* harmony import */ var core_js_modules_es_object_to_string_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__("ef1f");
/* harmony import */ var core_js_modules_es_object_to_string_js__WEBPACK_IMPORTED_MODULE_5___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_object_to_string_js__WEBPACK_IMPORTED_MODULE_5__);
/* harmony import */ var core_js_modules_es_promise_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__("26d3");
/* harmony import */ var core_js_modules_es_promise_js__WEBPACK_IMPORTED_MODULE_6___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_promise_js__WEBPACK_IMPORTED_MODULE_6__);
/* harmony import */ var core_js_modules_es_string_iterator_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__("f3b8");
/* harmony import */ var core_js_modules_es_string_iterator_js__WEBPACK_IMPORTED_MODULE_7___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_string_iterator_js__WEBPACK_IMPORTED_MODULE_7__);
/* harmony import */ var core_js_modules_web_dom_collections_iterator_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__("918c");
/* harmony import */ var core_js_modules_web_dom_collections_iterator_js__WEBPACK_IMPORTED_MODULE_8___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_web_dom_collections_iterator_js__WEBPACK_IMPORTED_MODULE_8__);
/* harmony import */ var core_js_modules_es_map_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__("9bd2");
/* harmony import */ var core_js_modules_es_map_js__WEBPACK_IMPORTED_MODULE_9___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_map_js__WEBPACK_IMPORTED_MODULE_9__);
/* harmony import */ var core_js_modules_es_regexp_exec_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__("2aa5");
/* harmony import */ var core_js_modules_es_regexp_exec_js__WEBPACK_IMPORTED_MODULE_10___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_regexp_exec_js__WEBPACK_IMPORTED_MODULE_10__);
/* harmony import */ var core_js_modules_es_string_split_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__("62c8");
/* harmony import */ var core_js_modules_es_string_split_js__WEBPACK_IMPORTED_MODULE_11___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_string_split_js__WEBPACK_IMPORTED_MODULE_11__);
/* harmony import */ var core_js_modules_web_dom_collections_for_each_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__("fa8c");
/* harmony import */ var core_js_modules_web_dom_collections_for_each_js__WEBPACK_IMPORTED_MODULE_12___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_web_dom_collections_for_each_js__WEBPACK_IMPORTED_MODULE_12__);
/* harmony import */ var core_js_modules_es_array_splice_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__("11ed");
/* harmony import */ var core_js_modules_es_array_splice_js__WEBPACK_IMPORTED_MODULE_13___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_array_splice_js__WEBPACK_IMPORTED_MODULE_13__);
/* harmony import */ var core_js_modules_es_json_stringify_js__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__("d331b");
/* harmony import */ var core_js_modules_es_json_stringify_js__WEBPACK_IMPORTED_MODULE_14___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_json_stringify_js__WEBPACK_IMPORTED_MODULE_14__);
/* harmony import */ var core_js_modules_es_symbol_js__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__("d6de");
/* harmony import */ var core_js_modules_es_symbol_js__WEBPACK_IMPORTED_MODULE_15___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_symbol_js__WEBPACK_IMPORTED_MODULE_15__);
/* harmony import */ var core_js_modules_es_symbol_description_js__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__("8d0f");
/* harmony import */ var core_js_modules_es_symbol_description_js__WEBPACK_IMPORTED_MODULE_16___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_symbol_description_js__WEBPACK_IMPORTED_MODULE_16__);
/* harmony import */ var core_js_modules_es_function_name_js__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__("868d");
/* harmony import */ var core_js_modules_es_function_name_js__WEBPACK_IMPORTED_MODULE_17___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_function_name_js__WEBPACK_IMPORTED_MODULE_17__);
/* harmony import */ var _pluginTypeList__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__("5a6b");


















//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//


var eipOrgSelector = function eipOrgSelector() {
  return Promise.all(/* import() */[__webpack_require__.e(0), __webpack_require__.e(10)]).then(__webpack_require__.bind(null, "f689"));
};

var eipPostSelector = function eipPostSelector() {
  return Promise.all(/* import() */[__webpack_require__.e(3), __webpack_require__.e(0), __webpack_require__.e(4), __webpack_require__.e(31)]).then(__webpack_require__.bind(null, "034e"));
};

var eipJobSelector = function eipJobSelector() {
  return __webpack_require__.e(/* import() */ 33).then(__webpack_require__.bind(null, "ac2b"));
};

var FlowNodeCusersSelector = function FlowNodeCusersSelector() {
  return __webpack_require__.e(/* import() */ 29).then(__webpack_require__.bind(null, "c686"));
};

var FlowCustomScriptSelector = function FlowCustomScriptSelector() {
  return __webpack_require__.e(/* import() */ 28).then(__webpack_require__.bind(null, "c276"));
};

var FlowNodeUserRuleSelector = function FlowNodeUserRuleSelector() {
  return Promise.all(/* import() */[__webpack_require__.e(36), __webpack_require__.e(19)]).then(__webpack_require__.bind(null, "e1f6"));
}; // const FlowHrScriptSelector = () => import("@/components/flow/FlowHrScriptSelector.vue");


/* harmony default export */ __webpack_exports__["a"] = ({
  components: {
    FlowNodeCusersSelector: FlowNodeCusersSelector,
    eipOrgSelector: eipOrgSelector,
    FlowCustomScriptSelector: FlowCustomScriptSelector,
    eipPostSelector: eipPostSelector // FlowNodeUserRuleSelector
    // eipJobSelector,
    // FlowHrScriptSelector,

  },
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
      title: '节点人员设置',
      userRule: {
        calcs: [],
        nodeType: ''
      },
      nodeList: [],
      conditionList: [],
      curNode: {},
      nodeUserPluginList: _pluginTypeList__WEBPACK_IMPORTED_MODULE_18__[/* default */ "a"],
      conditionObj: {},
      conditionName: '',
      pathList: [],
      data: {},
      branchList: [],
      tabList: [],
      Tree: [],
      svgHeight: '400px',
      defaultCondition: {
        ruleType: '2',
        conDesc: ''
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
      curEditTab: {}
    };
  },
  methods: {
    isNotEmpty: function isNotEmpty(val) {
      if (!val || val.length == 0) {
        return false;
      }

      return true;
    },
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
        var _indexStr = this.branchList[index].indexStr;

        if (newVal == '3') {
          this.addCondition(_indexStr);
        } else if (newVal == '4') {
          this.addUnionCondition(_indexStr);
        } else {
          this.$confirm('确定要删除此联合条件及其下属的所有子条件吗？', '提示', {
            cancelButtonText: '取消',
            confirmButtonText: '确定',
            type: 'warning',
            closeOnClickModal: false
          }).then(function () {
            _this.removeCondition(_indexStr);
          });
        }
      } else {
        this.branchList[index].oldjunction = this.branchList[index].newjunction;
        var indexStr = this.branchList[index].indexStr;
        var indexArr = indexStr.split(',');

        if (indexStr == 'root') {
          this.conditionObj.junction = newVal;
        } else if (indexArr.length == 1) {
          this.conditionObj.condition[indexStr].junction = newVal;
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

      if (calc.pluginType === 'approver') {
        //流程实例审批人，在此处设置description
        calc.description = '流程实例审批人';
      } else if (calc.pluginType === 'depHead') {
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

      console.log('this.' + calc.pluginType + 'Selector(calc);');
      eval('this.' + calc.pluginType + 'Selector(calc);');
    },
    cusersSelector: function cusersSelector(calc) {
      var param = Object(_Volumes_Work_SC_work_space_bpmn_process_designer_node_modules_babel_runtime_helpers_esm_objectSpread2_js__WEBPACK_IMPORTED_MODULE_2__[/* default */ "a"])(Object(_Volumes_Work_SC_work_space_bpmn_process_designer_node_modules_babel_runtime_helpers_esm_objectSpread2_js__WEBPACK_IMPORTED_MODULE_2__[/* default */ "a"])({}, this.parentParam), {}, {
        calc: calc
      });

      this.$refs.flowNodeCusersSelector.showDialog(param);
    },
    hrScriptSelector: function hrScriptSelector(calc) {
      var param = Object(_Volumes_Work_SC_work_space_bpmn_process_designer_node_modules_babel_runtime_helpers_esm_objectSpread2_js__WEBPACK_IMPORTED_MODULE_2__[/* default */ "a"])(Object(_Volumes_Work_SC_work_space_bpmn_process_designer_node_modules_babel_runtime_helpers_esm_objectSpread2_js__WEBPACK_IMPORTED_MODULE_2__[/* default */ "a"])({}, this.parentParam), {}, {
        calc: calc
      });

      this.$refs.flowHrScriptSelector.showDilaog(param);
    },
    showDialog: function showDialog(param) {
      var _this2 = this;

      return Object(_Volumes_Work_SC_work_space_bpmn_process_designer_node_modules_babel_runtime_helpers_esm_asyncToGenerator_js__WEBPACK_IMPORTED_MODULE_1__[/* default */ "a"])( /*#__PURE__*/regeneratorRuntime.mark(function _callee() {
        var this_, i;
        return regeneratorRuntime.wrap(function _callee$(_context) {
          while (1) {
            switch (_context.prev = _context.next) {
              case 0:
                _this2.parentParam = param;
                _this2.dialogVisible = true;

                if (param.nodeId) {
                  // for (const node of this.defConfigData.nodeSetData.nodes) {
                  //   if (node.nodeId == param.nodeId) {
                  //     this.curNode = node;
                  //   } else {
                  //     if (node.type == "signTask" || node.type == "userTask") {
                  //       this.nodeList.push(node);
                  //     }
                  //   }
                  // }
                  if (window.bpmnInstances.currentElement) {
                    _this2.title = '【' + window.bpmnInstances.currentElement.businessObject.name + '】节点人员设置';
                  }
                }

                if (param.userRule) {
                  param.userRule.nodeType = _this2.curNode.type;
                  _this2.userRule = param.userRule;
                } else {
                  _this2.userRule = {
                    calcs: [],
                    nodeType: _this2.curNode.type
                  };
                }

                this_ = _this2; // const respose = await this.$request().get(
                //   '/assp-portal-eureka/flow/node/usercalc/v1/getNodeUserPluginList'
                // );
                // if (respose) {
                //   let data = respose;
                //   this_.nodeUserPluginList = data;
                // }
                //配置节点人员不显示可以选择【脚本】功能

                i = 0;

              case 6:
                if (!(i < this_.nodeUserPluginList.length)) {
                  _context.next = 13;
                  break;
                }

                if (!(this_.nodeUserPluginList[i].title == '脚本')) {
                  _context.next = 10;
                  break;
                }

                this_.nodeUserPluginList.splice(i, 1);
                return _context.abrupt("break", 13);

              case 10:
                i++;
                _context.next = 6;
                break;

              case 13:
                console.log(this_.nodeUserPluginList);
                this_.conditionObj = {};

                if (param && param.userRule && param.userRule.condition) {
                  //初始化
                  if (typeof param.userRule.condition == 'string') {
                    this_.conditionObj = JSON.parse(param.userRule.condition);
                  } else {
                    this_.conditionObj = JSON.parse(JSON.stringify(param.userRule.condition));
                  }
                } else {
                  this_.conditionObj = {
                    junction: 'and',
                    condition: []
                  };
                }

                this_.buildConditionTree(this_.conditionObj);

              case 17:
              case "end":
                return _context.stop();
            }
          }
        }, _callee);
      }))();
    },
    handleClose: function handleClose() {
      var r = {};

      if (!this.userRule.calcs || this.userRule.calcs.length == 0) {
        this.$message.error('请设置人员！');
        return false;
      }

      if (!this.validateData(this.userRule.calcs)) {
        this.$message.error('存在无效的人员设置！');
        return false;
      }

      var conditionJson = JSON.stringify(this.conditionObj);
      r.condition = conditionJson;
      r.conditionMode = '';
      r.name = '';
      r.nodeType = this.userRule.nodeType;
      r.parentFlowKey = '';
      r.calcs = this.userRule.calcs; //拼装描述

      r.description = '';

      var _iterator = Object(_Volumes_Work_SC_work_space_bpmn_process_designer_node_modules_babel_runtime_helpers_esm_createForOfIteratorHelper_js__WEBPACK_IMPORTED_MODULE_0__[/* default */ "a"])(r.calcs),
          _step;

      try {
        for (_iterator.s(); !(_step = _iterator.n()).done;) {
          var c = _step.value;

          if (!c.description) {
            switch (c.pluginType) {
              case 'org':
                c.description = '[部门]' + c.orgName;
                break;

              case 'position':
                c.description = '[岗位]' + c.posName;
                break;

              case 'job':
                c.description = '[职务]' + c.jobName;
                break;
            }
          }

          if (r.description) {
            if (c.logicCal == 'or') {
              r.description += '(或)';
            } else if (c.logicCal == 'and') {
              r.description += '(与)';
            } else {
              r.description += '(非)';
            }
          }

          r.description += c.description;
        }
      } catch (err) {
        _iterator.e(err);
      } finally {
        _iterator.f();
      }

      this.$emit('nodeUserConditionConfirm', r);
      this.dialogVisible = false;
    },
    cuserSelectorConfirm: function cuserSelectorConfirm(selection) {
      this.userRule.calcs.splice(this.curEditIndex, 1, selection);
    },
    scriptSelectorConfirm: function scriptSelectorConfirm(selection) {
      var calcs = Object(_Volumes_Work_SC_work_space_bpmn_process_designer_node_modules_babel_runtime_helpers_esm_objectSpread2_js__WEBPACK_IMPORTED_MODULE_2__[/* default */ "a"])(Object(_Volumes_Work_SC_work_space_bpmn_process_designer_node_modules_babel_runtime_helpers_esm_objectSpread2_js__WEBPACK_IMPORTED_MODULE_2__[/* default */ "a"])({}, this.userRule.calcs[this.curEditIndex]), selection);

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
    customScriptSelectorConfirm: function customScriptSelectorConfirm(result) {
      this.curEditTab.script = result;
      this.curEditTab.conDesc = result;
    },
    customRuleSelectorConfirm: function customRuleSelectorConfirm(result) {
      this.curEditTab.conDesc = result.conDesc;
      this.curEditTab.executorVar = result.executorVar;
      this.curEditTab.expression = result.expression;
      this.curEditTab.dataType = result.dataType;
    },
    editCondition: function editCondition(tab) {
      this.curEditTab = tab;

      if (tab.ruleType == 2) {
        this.$refs.flowCustomScriptSelector.showDialog(tab.script || '');
      } else {// this.$refs.flowNodeUserRuleSelector.showDialog(tab);
      }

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
  }
});

/***/ })

}]);