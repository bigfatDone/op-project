import { getCtrlMap } from '../handler'
import { setHeaderName, sheet2blob, downloadBlob, createSheetItem } from './sheet'

export function exportJSONtoXlsx(json) {
  const ctrlMap = new Map()
  getCtrlMap(json, ctrlMap)
  const data = []
  for (let key of ctrlMap.keys()) {
    const { path, json } = ctrlMap.get(key)
    data.push({
      path,
      json,
    })
  }
  console.log(data)

  const sheetHeader = [
    setHeaderName('boAttrId', '业务对象属性ID'),
    setHeaderName('permissionPath', '权限路径'),
    setHeaderName('title', '建模字段名'),
    setHeaderName('desc', '字段名'),
    setHeaderName('name', '字段英文名'),
    setHeaderName('cannotConfig', '不可配置字段'),
    setHeaderName('canHide', '可隐藏字段'),
    setHeaderName('canEdit', '可编辑字段'),
    setHeaderName('tip', '字段提示'),
    setHeaderName('path', '字段配置路径'),
  ]

  const sheetData = data.map((item) => {
    const { path, json } = item
    const sheetItem = createSheetItem(sheetHeader)
    sheetItem[setHeaderName('boAttrId', '业务对象属性ID')] = json.boAttrId
    sheetItem[setHeaderName('permissionPath', '权限路径')] = json.permissionPath
    sheetItem[setHeaderName('desc', '字段名')] = json.desc
    sheetItem[setHeaderName('title', '建模字段名')] = json.title
    sheetItem[setHeaderName('name', '字段英文名')] = json.name
    sheetItem[setHeaderName('cannotConfig', '不可配置字段')] = json.options.cannotConfig
    sheetItem[setHeaderName('canHide', '可隐藏字段')] = json.options.canHide
    sheetItem[setHeaderName('canEdit', '可编辑字段')] = json.options.canEdit
    sheetItem[setHeaderName('tip', '字段提示')] = json.options.tip
    sheetItem[setHeaderName('path', '字段配置路径')] = path
    return sheetItem
  })
  const sheet = XLSX.utils.json_to_sheet(sheetData, sheetHeader)
  const blob = sheet2blob(sheet)
  downloadBlob(blob, `表单字段配置.xlsx`)
}

export function importJSONfromXlsx(sheetData, configData) {
  const ctrlMap = new Map()
  getCtrlMap(configData, ctrlMap)
  sheetData.forEach((item) => {
    if (ctrlMap.has(item.permissionPath)) {
      const { path, json } = ctrlMap.get(item.permissionPath)
      json.desc = item.desc
      json.options.cannotConfig = item.cannotConfig && item.cannotConfig.toLocaleLowerCase() === 'true' ? true : false
      json.options.canHide = item.canHide && item.canHide.toLocaleLowerCase() === 'true' ? true : false
      json.options.canEdit = item.canEdit && item.canEdit.toLocaleLowerCase() === 'true' ? true : false
      json.options.tip = item.tip
    }
  })
}
