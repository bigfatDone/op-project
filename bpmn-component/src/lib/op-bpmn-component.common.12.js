((typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] = (typeof self !== 'undefined' ? self : this)["webpackJsonpop_bpmn_component"] || []).push([[12],{

/***/ "0068":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js?{"cacheDirectory":"node_modules/.cache/vue-loader","cacheIdentifier":"51edeb7e-vue-loader-template"}!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/form/EipAuthDialog.vue?vue&type=template&id=5491cbe0&scoped=true&
var render = function () {var _vm=this;var _h=_vm.$createElement;var _c=_vm._self._c||_h;return _c('div',[_c('el-dialog',{attrs:{"title":"授权页面","visible":_vm.dialogVisible,"width":"70%","appendToBody":"","close-on-click-modal":false,"destory-on-close":"","top":"8vh"},on:{"update:visible":function($event){_vm.dialogVisible=$event}}},[_c('el-container',[_c('el-main',{staticStyle:{"padding":"10px","height":"530px"}},[_c('form',{directives:[{name:"form",rawName:"v-form"}]},[_c('table',{staticClass:"table table-bordered",staticStyle:{"border-spacing":"0","width":"100%","max-height":"400px","overflow":"initial"}},[_c('thead',[_c('th',{staticStyle:{"width":"15%"}},[_vm._v("权限类型")]),_c('th',[_vm._v("内容")]),_c('th',{staticStyle:{"width":"15%"}},[_vm._v("操作")])]),_c('tbody',[_vm._l((_vm.noNeedSetArr),function(item){return _c('tr',{key:item.title},[_c('th',[_vm._v(_vm._s(item.title))]),_c('td'),_c('td',[_c('el-checkbox',{on:{"change":function($event){return _vm.checkNoSetting(item)}},model:{value:(item.checked),callback:function ($$v) {_vm.$set(item, "checked", $$v)},expression:"item.checked"}})],1)])}),_vm._l((_vm.needSetArr),function(item,$index){return _c('tr',{directives:[{name:"show",rawName:"v-show",value:(_vm.showNeedRight && _vm.showSelectors[item.type]),expression:"showNeedRight && showSelectors[item.type]"}],key:item.title,attrs:{"data-index":$index,"data-subname":"needSetArr"}},[_c('th',[_vm._v(_vm._s(item.title))]),_c('td',[(item.type == 'user')?_c('eip-user-selector',{key:_vm.selectorKey,attrs:{"appendToBody":true,"config":{ id: 'item.id' }},model:{value:(item.name),callback:function ($$v) {_vm.$set(item, "name", $$v)},expression:"item.name"}}):_vm._e(),(item.type == 'role')?_c('eipRoleSelector',{key:_vm.selectorKey,attrs:{"appendToBody":true,"config":{ id: 'item.id' }},model:{value:(item.name),callback:function ($$v) {_vm.$set(item, "name", $$v)},expression:"item.name"}}):_vm._e(),(item.type == 'org')?_c('eipOrgSelector',{key:_vm.selectorKey,attrs:{"appendToBody":true,"config":{ id: 'item.id' }},model:{value:(item.name),callback:function ($$v) {_vm.$set(item, "name", $$v)},expression:"item.name"}}):_vm._e(),(item.type == 'pos')?_c('eipPostSelector',{key:_vm.selectorKey,attrs:{"appendToBody":true,"config":{ id: 'item.id' }},model:{value:(item.name),callback:function ($$v) {_vm.$set(item, "name", $$v)},expression:"item.name"}}):_vm._e()],1),_c('td',[_c('el-button',{on:{"click":function($event){return _vm.updateNeedSetArr($index)}}},[_vm._v("重置")])],1)])})],2)])])])],1),_c('span',{staticClass:"dialog-footer",attrs:{"slot":"footer"},slot:"footer"},[_c('el-button',{attrs:{"type":"primary","size":"medium"},on:{"click":_vm.handleClose}},[_vm._v("确 定")]),_c('el-button',{attrs:{"size":"medium"},on:{"click":function($event){_vm.dialogVisible = false}}},[_vm._v("取 消")])],1)],1)],1)}
var staticRenderFns = []


// CONCATENATED MODULE: ./src/components/form/EipAuthDialog.vue?vue&type=template&id=5491cbe0&scoped=true&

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

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.map.js
var es_map = __webpack_require__("9bd2");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.object.assign.js
var es_object_assign = __webpack_require__("2007");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/core-js/modules/es.function.name.js
var es_function_name = __webpack_require__("868d");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/deepmerge/dist/cjs.js
var cjs = __webpack_require__("5ad1");
var cjs_default = /*#__PURE__*/__webpack_require__.n(cjs);

// CONCATENATED MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--13-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/thread-loader/dist/cjs.js!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/babel-loader/lib!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/cache-loader/dist/cjs.js??ref--1-0!/Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib??vue-loader-options!./src/components/form/EipAuthDialog.vue?vue&type=script&lang=js&








//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//


var eipUserSelector = function eipUserSelector() {
  return Promise.all(/* import() */[__webpack_require__.e(1), __webpack_require__.e(0), __webpack_require__.e(2), __webpack_require__.e(16)]).then(__webpack_require__.bind(null, "2caa"));
};

var eipRoleSelector = function eipRoleSelector() {
  return __webpack_require__.e(/* import() */ 34).then(__webpack_require__.bind(null, "cd58"));
};

var eipOrgSelector = function eipOrgSelector() {
  return Promise.all(/* import() */[__webpack_require__.e(0), __webpack_require__.e(7)]).then(__webpack_require__.bind(null, "f689"));
};

var eipPostSelector = function eipPostSelector() {
  return Promise.all(/* import() */[__webpack_require__.e(3), __webpack_require__.e(0), __webpack_require__.e(4), __webpack_require__.e(17)]).then(__webpack_require__.bind(null, "034e"));
};

/* harmony default export */ var EipAuthDialogvue_type_script_lang_js_ = ({
  components: {
    eipUserSelector: eipUserSelector,
    eipRoleSelector: eipRoleSelector,
    eipOrgSelector: eipOrgSelector,
    eipPostSelector: eipPostSelector
  },
  props: {
    name: name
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
      dialogVisible: false,
      showSelectors: {
        user: false,
        org: false,
        pos: false,
        role: false
      },
      needSetArr: [{
        type: 'user',
        title: '用户',
        id: '',
        name: ''
      }, {
        type: 'pos',
        title: '岗位',
        id: '',
        name: ''
      }, {
        type: 'role',
        title: '角色',
        id: '',
        name: ''
      }],
      noNeedSetArr: [],
      right: '',
      permissionList: [],
      showNeedRight: true,
      curSelectItem: {},
      autoClose: true,
      selectorKey: 1
    };
  },
  methods: {
    showDialog: function showDialog(param_) {
      var param = cjs_default()({}, param_, {
        clone: true
      });

      if (param.autoClose === false) {
        this.autoClose = false;
      }

      this.dialogVisible = true;
      this.right = '';

      if (param.right) {
        this.right = cjs_default()({}, param.right, {
          clone: true
        });
      }

      this.permissionList = param.permissionList || [];
      var needSetting = []; //不需要配置

      var noNeedSetting = [];

      for (var i = 0; i < this.permissionList.length; i++) {
        var obj = this.permissionList[i];
        var type = obj.type;
        var objRight = this.getRight(this.right, type);

        if (objRight) {
          objRight.title = obj.title;

          if (objRight.type == 'everyone' || objRight.type == 'none') {
            objRight.checked = true;
            this.showNeedRight = false;
            noNeedSetting.push(objRight);
          } else {
            Object.assign(this.getRight(this.needSetArr, type), objRight);
            needSetting.push(objRight);
            this.showSelectors[objRight.type] = true;
          }
        } else {
          if (obj.type == 'everyone' || obj.type == 'none') {
            obj.checked = false;
            noNeedSetting.push(obj);
          } else {
            obj.id = '';
            obj.name = '';
            needSetting.push(obj);
            this.showSelectors[obj.type] = true;
          }
        }
      } // 不能这样赋值  会导致选择器 编辑情况无法删除已选数据
      //2020-02-19 去掉会导致新增的时候再次打开之前选中的未被清空，先还原


      this.needSetArr = needSetting;
      this.noNeedSetArr = noNeedSetting;
    },
    getRight: function getRight(aryRights, type) {
      if (!this.right || this.right.size == 0) return null;

      for (var i = 0; i < aryRights.length; i++) {
        var obj = aryRights[i];

        if (obj.type == type) {
          return obj;
        }
      }

      return null;
    },
    closeDialog: function closeDialog() {
      this.dialogVisible = false;
    },
    handleClose: function handleClose() {
      var rtn = [];

      for (var i = 0; i < this.noNeedSetArr.length; i++) {
        var obj = this.noNeedSetArr[i];

        if (obj.checked) {
          rtn.push(obj);
          this.$emit('onConfirm', rtn, this.name);
          this.dialogVisible = false;
          return rtn;
        }
      }

      var setting = this.needSetArr;

      for (var _i = 0; _i < setting.length; _i++) {
        var _obj = setting[_i]; //设置了值。

        if (_obj.id) {
          rtn.push(_obj);
        }
      }

      this.$emit('onConfirm', rtn, this.name);

      if (this.autoClose) {
        this.dialogVisible = false;
      }
    },
    checkNoSetting: function checkNoSetting(item) {
      var noNeedChecked = true;

      for (var i = 0; i < this.noNeedSetArr.length; i++) {
        var obj = this.noNeedSetArr[i];

        if (item.checked) {
          if (obj != item) {
            obj.checked = false;
          }

          noNeedChecked = false;
        }
      }

      this.showNeedRight = noNeedChecked;
      this.$forceUpdate();
    },
    updateNeedSetArr: function updateNeedSetArr(index) {
      this.needSetArr[index].id = '';
      this.needSetArr[index].name = '';
      ++this.selectorKey;
    }
  }
});
// CONCATENATED MODULE: ./src/components/form/EipAuthDialog.vue?vue&type=script&lang=js&
 /* harmony default export */ var form_EipAuthDialogvue_type_script_lang_js_ = (EipAuthDialogvue_type_script_lang_js_); 
// EXTERNAL MODULE: ./src/components/form/EipAuthDialog.vue?vue&type=style&index=0&id=5491cbe0&scoped=true&lang=css&
var EipAuthDialogvue_type_style_index_0_id_5491cbe0_scoped_true_lang_css_ = __webpack_require__("829e");

// EXTERNAL MODULE: /Volumes/Work/SC/work-space/bpmn-process-designer/node_modules/vue-loader/lib/runtime/componentNormalizer.js
var componentNormalizer = __webpack_require__("2be6");

// CONCATENATED MODULE: ./src/components/form/EipAuthDialog.vue






/* normalize component */

var component = Object(componentNormalizer["a" /* default */])(
  form_EipAuthDialogvue_type_script_lang_js_,
  render,
  staticRenderFns,
  false,
  null,
  "5491cbe0",
  null
  
)

/* harmony default export */ var EipAuthDialog = __webpack_exports__["default"] = (component.exports);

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

/***/ "5ad1":
/***/ (function(module, exports, __webpack_require__) {

"use strict";


var isMergeableObject = function isMergeableObject(value) {
	return isNonNullObject(value)
		&& !isSpecial(value)
};

function isNonNullObject(value) {
	return !!value && typeof value === 'object'
}

function isSpecial(value) {
	var stringValue = Object.prototype.toString.call(value);

	return stringValue === '[object RegExp]'
		|| stringValue === '[object Date]'
		|| isReactElement(value)
}

// see https://github.com/facebook/react/blob/b5ac963fb791d1298e7f396236383bc955f916c1/src/isomorphic/classic/element/ReactElement.js#L21-L25
var canUseSymbol = typeof Symbol === 'function' && Symbol.for;
var REACT_ELEMENT_TYPE = canUseSymbol ? Symbol.for('react.element') : 0xeac7;

function isReactElement(value) {
	return value.$$typeof === REACT_ELEMENT_TYPE
}

function emptyTarget(val) {
	return Array.isArray(val) ? [] : {}
}

function cloneUnlessOtherwiseSpecified(value, options) {
	return (options.clone !== false && options.isMergeableObject(value))
		? deepmerge(emptyTarget(value), value, options)
		: value
}

function defaultArrayMerge(target, source, options) {
	return target.concat(source).map(function(element) {
		return cloneUnlessOtherwiseSpecified(element, options)
	})
}

function getMergeFunction(key, options) {
	if (!options.customMerge) {
		return deepmerge
	}
	var customMerge = options.customMerge(key);
	return typeof customMerge === 'function' ? customMerge : deepmerge
}

function getEnumerableOwnPropertySymbols(target) {
	return Object.getOwnPropertySymbols
		? Object.getOwnPropertySymbols(target).filter(function(symbol) {
			return target.propertyIsEnumerable(symbol)
		})
		: []
}

function getKeys(target) {
	return Object.keys(target).concat(getEnumerableOwnPropertySymbols(target))
}

function propertyIsOnObject(object, property) {
	try {
		return property in object
	} catch(_) {
		return false
	}
}

// Protects from prototype poisoning and unexpected merging up the prototype chain.
function propertyIsUnsafe(target, key) {
	return propertyIsOnObject(target, key) // Properties are safe to merge if they don't exist in the target yet,
		&& !(Object.hasOwnProperty.call(target, key) // unsafe if they exist up the prototype chain,
			&& Object.propertyIsEnumerable.call(target, key)) // and also unsafe if they're nonenumerable.
}

function mergeObject(target, source, options) {
	var destination = {};
	if (options.isMergeableObject(target)) {
		getKeys(target).forEach(function(key) {
			destination[key] = cloneUnlessOtherwiseSpecified(target[key], options);
		});
	}
	getKeys(source).forEach(function(key) {
		if (propertyIsUnsafe(target, key)) {
			return
		}

		if (propertyIsOnObject(target, key) && options.isMergeableObject(source[key])) {
			destination[key] = getMergeFunction(key, options)(target[key], source[key], options);
		} else {
			destination[key] = cloneUnlessOtherwiseSpecified(source[key], options);
		}
	});
	return destination
}

function deepmerge(target, source, options) {
	options = options || {};
	options.arrayMerge = options.arrayMerge || defaultArrayMerge;
	options.isMergeableObject = options.isMergeableObject || isMergeableObject;
	// cloneUnlessOtherwiseSpecified is added to `options` so that custom arrayMerge()
	// implementations can use it. The caller may not replace it.
	options.cloneUnlessOtherwiseSpecified = cloneUnlessOtherwiseSpecified;

	var sourceIsArray = Array.isArray(source);
	var targetIsArray = Array.isArray(target);
	var sourceAndTargetTypesMatch = sourceIsArray === targetIsArray;

	if (!sourceAndTargetTypesMatch) {
		return cloneUnlessOtherwiseSpecified(source, options)
	} else if (sourceIsArray) {
		return options.arrayMerge(target, source, options)
	} else {
		return mergeObject(target, source, options)
	}
}

deepmerge.all = function deepmergeAll(array, options) {
	if (!Array.isArray(array)) {
		throw new Error('first argument should be an array')
	}

	return array.reduce(function(prev, next) {
		return deepmerge(prev, next, options)
	}, {})
};

var deepmerge_1 = deepmerge;

module.exports = deepmerge_1;


/***/ }),

/***/ "6932":
/***/ (function(module, exports, __webpack_require__) {

// extracted by mini-css-extract-plugin

/***/ }),

/***/ "829e":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_EipAuthDialog_vue_vue_type_style_index_0_id_5491cbe0_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("6932");
/* harmony import */ var _node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_EipAuthDialog_vue_vue_type_style_index_0_id_5491cbe0_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_mini_css_extract_plugin_dist_loader_js_ref_7_oneOf_1_0_node_modules_css_loader_dist_cjs_js_ref_7_oneOf_1_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_src_index_js_ref_7_oneOf_1_2_node_modules_cache_loader_dist_cjs_js_ref_1_0_node_modules_vue_loader_lib_index_js_vue_loader_options_EipAuthDialog_vue_vue_type_style_index_0_id_5491cbe0_scoped_true_lang_css___WEBPACK_IMPORTED_MODULE_0__);
/* unused harmony reexport * */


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


/***/ })

}]);