import { isObject } from 'lodash'
const NEW_FIELD = 'newField'
const MODIFY_FIELD = 'modifyField'
const NEW_TABLE = 'newTable'
const NEW_SUBTABLE = 'newSubTable'
const NEW_SUBTABLE_ITEM = 'newSubTableItem'
const MODIFY_SUBTABLE_ITEM = 'modifySubTableItemField'
const DELETED_SUBTABLE_ITEM = 'deleteSubTableItem'

function translateType(type) {
  switch (type) {
    case NEW_FIELD:
      return '新增字段'
    case MODIFY_FIELD:
      return '字段值修改'
    case NEW_TABLE:
      return '新增主表'
    case NEW_SUBTABLE:
      return '新增子表'
    case NEW_SUBTABLE_ITEM:
      return '新增子表项'
    case MODIFY_SUBTABLE_ITEM:
      return '子表项字段修改'
    case DELETED_SUBTABLE_ITEM:
      return '子表项被删除'
  }
}

/**
 * 动态表单字段值是否相等
 * 1、动态表单会自动把number类型转成string类型，因此  1 == '1' 合法；
 * 2、动态表单会把null, undefine转成''，因此两个都是空置时，认为相等；
 * @param {*} a 对比值
 * @param {*} b 对比值
 * @returns {Boolean}
 */
function simpleEqual(a, b) {
  return String(a) === String(b) || (!a && !b) || Number(a) === Number(b)
}

/**
 * 比对动态表单历史记录数据
 * @param {*} prev 原始值
 * @param {*} next 修改后的值
 * @param {Array} result 对比后的结果
 * @param {String} wholeKey 当前递归的path
 * @param {Number} pIndex 子表项原始值的索引
 * @param {Number} nIndex 子表项修改后的索引
 * @returns
 */
function diffJsonData(prev, next, result = [], wholeKey, pIndex, nIndex) {
  if (wholeKey === 'deleteIds') {
    return
  }
  if (isObject(next) && !Array.isArray(next)) {
    // 处理table对象、子表项对象和initData
    Object.entries(next).forEach(([key, val]) => {
      const _wholeKey = wholeKey ? `${wholeKey}.${key}` : key
      if (!Object.prototype.hasOwnProperty.call(prev, key)) {
        if (key === 'deleteIds') {
          return
        }
        let type = ''
        if (Array.isArray(val)) {
          type = NEW_SUBTABLE
        } else if (isObject(val)) {
          type = NEW_TABLE
        } else {
          type = NEW_FIELD
        }
        result.push({
          type: type,
          key: _wholeKey,
          pval: null,
          nval: val,
          pIndex,
          nIndex,
        })
      } else {
        diffJsonData(prev[key], val, result, _wholeKey, pIndex, nIndex)
      }
    })
  } else if (Array.isArray(next) && Array.isArray(prev)) {
    // 子表逻辑
    // 寻找prev有，next没有的对象, 这些对象代表被删除
    prev.forEach((p, _pIndex) => {
      if (!next.some(n => n.id === p.id)) {
        result.push({
          type: DELETED_SUBTABLE_ITEM,
          key: wholeKey,
          pval: p,
          nval: null,
          pIndex: _pIndex,
          nIndex: -1,
        })
      }
    })
    next.forEach((n, _nIndex) => {
      // 没有id的代表新增项
      // 查找原始项的子表索引
      const _pIndex = prev.findIndex(p => p.id === n.id)
      if (!n.id || _pIndex === -1) {
        result.push({
          type: NEW_SUBTABLE_ITEM,
          key: wholeKey,
          pval: null,
          nval: n,
          nIndex: _nIndex,
          pIndex: -1,
        })
      } else {
        diffJsonData(prev[_pIndex], n, result, wholeKey, _pIndex, _nIndex)
      }
    })
  } else {
    // 非对象属性
    if (!simpleEqual(prev, next)) {
      result.push({
        type:
          pIndex !== undefined && nIndex !== undefined
            ? MODIFY_SUBTABLE_ITEM
            : MODIFY_FIELD,
        key: wholeKey,
        pval: prev,
        nval: next,
        pIndex,
        nIndex,
      })
    }
  }
}

export { diffJsonData, translateType }
