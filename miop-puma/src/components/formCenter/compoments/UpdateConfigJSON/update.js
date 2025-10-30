import { getCtrlMap } from './handler'
function updateConfigJSON(origin, newVal) {
  const _origin = JSON.parse(JSON.stringify(origin))
  const newConfig = []
  const OriginCtrlMap = new Map()
  const newCtrlMap = new Map()
  getCtrlMap(_origin, OriginCtrlMap)
  getCtrlMap(newVal, newCtrlMap)
  for (let key of newCtrlMap.keys()) {
    const { path, json } = newCtrlMap.get(key)
    if (OriginCtrlMap.has(key)) {
      // 变更字段
      const _oldCtrl = OriginCtrlMap.get(key)
      Object.assign(_oldCtrl.json, json)
    } else {
      newConfig.push(json)
    }
  }
  return {
    list: _origin,
    newConfig,
  }
}

export { updateConfigJSON }
