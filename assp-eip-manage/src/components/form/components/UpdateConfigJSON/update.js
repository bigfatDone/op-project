function updateConfigJSON(origin, newVal) {
  const _origin = JSON.parse(JSON.stringify(origin));
  const newConfig = [];
  const OriginCtrlMap = new Map();
  const newCtrlMap = new Map();
  getCtrlMap(_origin, OriginCtrlMap);
  getCtrlMap(newVal, newCtrlMap);
  for (let key of newCtrlMap.keys()) {
    const { path, json } = newCtrlMap.get(key);
    if (OriginCtrlMap.has(key)) {
      // 变更字段
      const _oldCtrl = OriginCtrlMap.get(key);
      Object.assign(_oldCtrl.json, json);
    } else {
      newConfig.push(json);
    }
  }
  return {
    list: _origin,
    newConfig
  };
}

function getCtrlMap(json, map, path = "") {
  // 碰到columns和list结构的布局控件，继续遍历数组
  if (Array.isArray(json)) {
    json.forEach((item, index) => {
      if (isColumnsLayout(item)) {
        getCtrlMap(item.columns, map, path + `[${index}].columns`);
      } else if (isListLayout(item)) {
        getCtrlMap(item.list, map, path + `[${index}].list`);
      } else {
        getCtrlMap(item, map, path);
      }
    });
  } else {
    // 从这里开始是对象
    const _value = {
      path,
      json
    };
    map.set(json.permissionPath, _value);
  }
}

function isColumnsLayout(obj) {
  return obj.columns && Array.isArray(obj.columns) && !obj.permissionPath;
}

function isListLayout(obj) {
  return obj.list && Array.isArray(obj.list) && !obj.permissionPath;
}

export { updateConfigJSON };
