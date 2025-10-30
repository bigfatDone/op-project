export function getCtrlMap(json, map, path = '') {
  // 碰到columns和list结构的布局控件，继续遍历数组
  if (Array.isArray(json)) {
    json.forEach((item, index) => {
      if (isColumnsLayout(item)) {
        getCtrlMap(item.columns, map, path + `[${index}].columns`)
      } else if (isListLayout(item)) {
        getCtrlMap(item.list, map, path + `[${index}].list`)
      } else {
        getCtrlMap(item, map, path)
      }
    })
  } else {
    // 从这里开始是对象
    const _value = {
      path,
      json,
    }
    map.set(json.permissionPath, _value)
  }
}

function isColumnsLayout(obj) {
  return obj.columns && Array.isArray(obj.columns) && !obj.permissionPath
}

function isListLayout(obj) {
  return obj.list && Array.isArray(obj.list) && !obj.permissionPath
}
