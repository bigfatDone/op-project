import { getCookie } from './cookieExpand'
export const get = (from, ...selectors) =>
  [...selectors].map((s) =>
    s
      .replace(/\[([^[\]]*)\]/g, '.$1.')
      .split('.')
      .filter((t) => t !== '')
      .reduce((prev, cur) => prev && prev[cur], from)
  )

export const deepClone = (obj) => {
  if (obj === null) return null
  let clone = Object.assign({}, obj)
  Object.keys(clone).forEach((key) => (clone[key] = typeof obj[key] === 'object' ? deepClone(obj[key]) : obj[key]))
  if (Array.isArray(obj)) {
    clone.length = obj.length
    return Array.from(clone)
  }
  return clone
}
export const getQueryString = (name) => {
  const query = window.location.href.split('?')[1]
  if (!query) return false
  const vars = query.split('&')
  for (let i = 0; i < vars.length; i++) {
    let pair = vars[i].split('=')
    if (pair[0] === name) {
      console.log(pair[1])
      return pair[1]
    }
  }
  return false
}

export const getOauth2AccessToken = () => {
  return getQueryString('Oauth2-AccessToken') ? getQueryString('Oauth2-AccessToken') : getCookie('Oauth2-AccessToken')
}

/**
 * 根据数据地址把文件转换成File数据
 * @param {*} dataurl
 * @param {*} type
 * @returns
 */
export const dataURLtoFile = (dataurl, fileName) => {
  let arr = dataurl.split(',')
  let bstr = atob(arr[1] || arr[0])
  const _mineMatch = arr[0].match(/:(.*?);/)
  let mine = _mineMatch ? _mineMatch[1] : ''
  let n = bstr.length
  let u8arr = new Uint8Array(n)
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n)
  }
  if (mine) {
    return new File([u8arr], fileName, { type: mine })
  } else {
    return new File([u8arr], fileName)
  }
}
export const getData = (p, o) => p.reduce((xs, x) => (xs && xs[x] ? xs[x] : null), o)

export const changeComPrefix = (name, prefix) => {
  if (prefix) {
    return name.replace(/^Op/, prefix)
  } else {
    return name
  }
}

export function hasOwnPropertyCall(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key)
}

export function tile2nest(array, key, pKey, childrenKey) {
  if (!array || array.constructor !== Array) {
    return array
  }
  // 复制一份，避免修改原始数组
  let ary = [...array]
  key = key || 'id'
  pKey = pKey || 'parentId'
  childrenKey = childrenKey || 'children'
  // 定义一个待移除数组
  let ary2remove = []
  ary.map((item) => {
    if (item[key] !== item[pKey]) {
      // 找父节点
      let p = ary.filter((c) => c[key] === item[pKey])
      if (p && p.length == 1) {
        p[0][childrenKey] = p[0][childrenKey] || []
        // 将子节点放到父节点中
        p[0][childrenKey].push(item)
        ary2remove.push(item[key])
      }
    }
  })
  // 遍历移除待删除对象
  ary2remove.map((item) => {
    ary = ary.filter((c) => c[key] !== item)
  })
  return ary
}

export function arrayEquals(ary1, ary2) {
  if (!ary1 || !ary2) {
    return ary1 === ary2
  }

  if (ary1.length != ary2.length) {
    return false
  }

  for (var i = 0, l = ary1.length; i < l; i++) {
    if (ary1[i] instanceof Array && ary2[i] instanceof Array) {
      if (!arrayEquals(ary1[i], ary2[i])) {
        return false
      }
    } else if (ary1[i] instanceof Object && ary2[i] instanceof Object) {
      if (!objectEquals(ary1[i], ary2[i])) {
        return false
      }
    } else if (ary1[i] != ary2[i]) {
      return false
    }
  }
  return true
}

export function objectEquals(obj1, obj2, props) {
  if (!props || props.constructor !== Array) {
    props = []
  }
  if (!obj1 || !obj2) {
    return obj1 === obj2
  }
  for (let propName in obj1) {
    if (props.length > 0 && props.indexOf(propName) === -1) {
      continue
    }
    if (hasOwnPropertyCall(obj1, propName) != hasOwnPropertyCall(obj2, propName)) {
      return false
    } else if (typeof obj1[propName] != typeof obj2[propName]) {
      return false
    }
  }
  for (let propName in obj2) {
    if (props.length > 0 && props.indexOf(propName) === -1) {
      continue
    }
    if (hasOwnPropertyCall(obj1, propName) != hasOwnPropertyCall(obj2, propName)) {
      return false
    } else if (typeof obj1[propName] != typeof obj2[propName]) {
      return false
    }
    if (!hasOwnPropertyCall(obj1, propName)) {
      continue
    }
    if (obj1[propName] instanceof Array && obj2[propName] instanceof Array) {
      if (!arrayEquals(obj1[propName], obj2[propName])) {
        return false
      }
    } else if (obj1[propName] instanceof Object && obj2[propName] instanceof Object) {
      if (!objectEquals(obj1[propName], obj2[propName])) {
        return false
      }
    } else if (obj1[propName] != obj2[propName]) {
      return false
    }
  }
  return true
}

export function getValueByPath(obj, path, subIndex) {
  if (!obj || !path || path.constructor != String) {
    return null
  }
  if (!/^\w?.*[\w|\]]$/.test(path)) {
    return null
  }
  let pathAry = path.split('.')
  if (pathAry.length == 1) {
    return obj[path]
  } else if (pathAry.length > 1) {
    let ret = obj
    for (var i = 0; i < pathAry.length; i++) {
      if (ret === null || ret === undefined) {
        return null
      }
      const key = pathAry[i]
      const match = /^(\w+)\[(\d+)\]$/.exec(key)
      if (match) {
        ret = ret[match[1]][match[2]]
      } else if (ret && ret.constructor === Array) {
        let index = 0
        if (subIndex != null && subIndex != undefined) {
          let preIndex = Number.parseInt(subIndex)
          if (!isNaN(preIndex)) {
            index = preIndex
          }
        }
        ret = ret[index][key]
      } else {
        ret = ret[key]
      }
    }
    return ret
  }
  return null
}

export function setValueByPath(obj, path, value, subIndex) {
  if (!obj || !path || path.constructor != String) {
    return
  }
  if (!/^\w?.*[\w|\]]$/.test(path)) {
    return
  }
  let pathAry = path.split('.')
  if (pathAry.length == 1) {
    obj[path] = value
  } else if (pathAry.length > 1) {
    let ret = obj
    for (var i = 0; i < pathAry.length; i++) {
      const key = pathAry[i]
      const match = /^(\w+)\[(\d+)\]$/.exec(key)
      if (i == pathAry.length - 1) {
        if (match) {
          ret[match[1]][match[2]] = value
        } else if (ret && ret.constructor === Array) {
          let index = 0
          if (subIndex != null && subIndex != undefined) {
            let preIndex = Number.parseInt(subIndex)
            if (!isNaN(preIndex)) {
              index = preIndex
            }
          }
          ret[index][key] = value
        } else {
          ret[key] = value
        }
      } else {
        if (match) {
          ret = ret[match[1]][match[2]]
        } else {
          ret = ret[key]
        }
      }
    }
  }
}

/**
 * 递归获取value所在分支的所有特定信息
 * @param {obj} tree
 * @param {string | number} value 返回条件
 * @param {obj} config 生成新树的键值对{key:value} => newNode {[key] : tree[value]}
 * @param {arr} arr 生成根据返回条件所在分支的config [...value]
 */
export const revertTree2List = (tree, value, config) => {
  const arr = []

  function revertTree(tree, value, config, list) {
    let flag = false
    if (!tree) return
    const _key = Object.keys(config)
    const _value = Object.values(config)
    if (_key.length > 1) {
      console.error('只能判断一个返回条件')
      return
    }
    if (tree[_key[0]] === value || flag) {
      list.push(tree[_value[0]])
      return true
    }
    if (Array.isArray(tree)) {
      flag = tree.some((item) => revertTree(item, value, config, list))
    }
    if (tree.children && tree.children.length !== 0) {
      flag = tree.children.some((item) => revertTree(item, value, config, list))
    }
    if (flag) {
      list.push(tree[_value[0]])
      return true
    }
    return false
  }

  revertTree(tree, value, config, arr)
  const result = arr.filter((x) => !!x).reverse()
  return result
}
