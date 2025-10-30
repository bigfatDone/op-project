import convert from 'xml-js'
import { sheet2blob, downloadBlob } from '@/components/formCenter/compoments/UpdateConfigJSON/xlsx/sheet'
import { configDataToSheetData, sheetDataToConfigData, diffFieldConfigData, diffTableConfigData } from './core'

async function getNodeMap() {
  const { xml } = await window.bpmnInstances.modeler.saveXML({ format: true })
  let flowDefJson = convert.xml2json(xml, { spaces: 2 })
  if (flowDefJson) {
    flowDefJson = JSON.parse(flowDefJson)
  }
  const nodeMap = {}
  let flowName = ''
  let flowDefId = ''
  flowDefJson.elements[0].elements.forEach((item) => {
    if (item.name === 'process') {
      flowName = item.attributes.name
      flowDefId = item.attributes.id
      item.elements.forEach((node) => {
        nodeMap[node.attributes.id] = node.attributes.name
      })
    }
  })
  return {
    flowName,
    flowDefId,
    nodeMap,
  }
}

export const exportPermissionXlsxAction = async (configData) => {
  const { flowDefId, flowName, nodeMap } = await getNodeMap()
  const { fieldData, fieldHeader, errorNodeIds } = configDataToSheetData(configData, nodeMap)
  const sheet = XLSX.utils.json_to_sheet(fieldData, fieldHeader)
  const blob = sheet2blob(sheet)
  downloadBlob(blob, `${flowName}-${flowDefId}-权限.xlsx`)
  console.log(errorNodeIds)
}
export const exportClientPermissionXlsxAction = async (configData, permissionKey) => {
  let nodeMap = {},
    defConfigData = {}
  configData.forEach((item) => {
    nodeMap[item.permissionNodeKey] = item.description
    defConfigData[item.permissionNodeKey] = {
      permission: JSON.parse(item.permissionConfig),
    }
  })
  const { fieldData, fieldHeader, errorNodeIds } = configDataToSheetData(defConfigData, nodeMap)
  const sheet = XLSX.utils.json_to_sheet(fieldData, fieldHeader)
  const blob = sheet2blob(sheet)
  downloadBlob(blob, `${permissionKey}-权限.xlsx`)
  console.log(errorNodeIds)
}

export const importClientPermissionXlsxAction = async (sheetData, configData) => {
  let nodeMap = {},
    defConfigData = {}
  configData.forEach((item) => {
    nodeMap[item.permissionNodeKey] = item.description
    defConfigData[item.permissionNodeKey] = {
      permission: JSON.parse(item.permissionConfig),
    }
  })
  const newConfigData = sheetDataToConfigData(sheetData, 'field')
  const { diffData, combineConfig } = diffFieldConfigData(defConfigData, newConfigData, nodeMap)

  return {
    combineConfig,
    diffData,
  }
}
export const importPermissionXlsxAction = async (sheetData, configData) => {
  const { nodeMap } = await getNodeMap()
  const copyConfigData = JSON.parse(JSON.stringify(configData))
  const newConfigData = sheetDataToConfigData(sheetData, 'field')
  const { diffData, combineConfig } = diffFieldConfigData(copyConfigData, newConfigData, nodeMap)

  return {
    combineConfig,
    diffData,
  }
}

export const exportTablePermissionXlsxAction = async (configData) => {
  const { flowDefId, flowName, nodeMap } = await getNodeMap()
  const { tableData, tableHeader } = configDataToSheetData(configData, nodeMap)
  const sheet = XLSX.utils.json_to_sheet(tableData, tableHeader)
  const blob = sheet2blob(sheet)
  downloadBlob(blob, `${flowName}-${flowDefId}-子表操作权限.xlsx`)
}

export const exportClientTablePermissionXlsxAction = async (configData, permissionKey) => {
  let nodeMap = {},
    defConfigData = {}
  configData.forEach((item) => {
    nodeMap[item.permissionNodeKey] = item.description
    defConfigData[item.permissionNodeKey] = {
      permission: JSON.parse(item.permissionConfig),
    }
  })
  const { tableData, tableHeader } = configDataToSheetData(defConfigData, nodeMap)
  const sheet = XLSX.utils.json_to_sheet(tableData, tableHeader)
  const blob = sheet2blob(sheet)
  downloadBlob(blob, `${permissionKey}-子表操权限.xlsx`)
}

export const importTablePermissionXlsxAction = async (sheetData, configData) => {
  const { nodeMap } = await getNodeMap()
  const copyConfigData = JSON.parse(JSON.stringify(configData))
  const newConfigData = sheetDataToConfigData(sheetData, 'table')
  const { diffData, combineConfig } = diffTableConfigData(copyConfigData, newConfigData, nodeMap)

  return {
    combineConfig,
    diffData,
  }
}

export const importClientTablePermissionXlsxAction = async (sheetData, configData) => {
  let nodeMap = {},
    defConfigData = {}
  configData.forEach((item) => {
    nodeMap[item.permissionNodeKey] = item.description
    defConfigData[item.permissionNodeKey] = {
      permission: JSON.parse(item.permissionConfig),
    }
  })
  const newConfigData = sheetDataToConfigData(sheetData, 'table')
  const { diffData, combineConfig } = diffTableConfigData(defConfigData, newConfigData, nodeMap)

  return {
    combineConfig,
    diffData,
  }
}
