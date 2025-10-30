import { readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { BASE_JSON_PATH } from './path.mjs'

function handleJavaCOToArray(path) {
  try {
    let fileContent = readFileSync(path, 'utf-8')

    // 删除@TableId之前的文本
    const startIndex = fileContent.indexOf('CO {') + 3
    if (startIndex === -1)
      throw new Error('未找到CO {标记')
    fileContent = fileContent.slice(startIndex)

    // 匹配JavaCO中的注释和属性名
    const patternFields = /\/\*\*\s*\*\s*(.*?)\s*\*\/\s*(?:private|public)\s+(\w+)\s+(\w+)\s*(?:\(|;)/gs
    const matchesFields = [...fileContent.matchAll(patternFields)]

    if (matchesFields.length === 0)
      throw new Error('未找到匹配的字段')

    const jsonArray = matchesFields.map(match => ({
      property: match[3],
      COType: match[2],
      label: match[1].trim(),
    }))

    jsonArray.forEach((item) => {
      // arrVal中有一些字段名是getxxxxName, 需要把get去掉，然后转成小驼峰
      if (item.property.startsWith('get')) {
        const _property = item.property.slice(3)
        // 转成小驼峰
        const property = _property[0].toLowerCase() + _property.slice(1)
        item.property = property
        // valueProperty 是 property去掉末尾的Name
        item.valueProperty = property.slice(0, -4)
      }
      item.label = item.label.replace(/\n/g, '').replace('@return', '').replace(/\*/g, '').trim()
    })

    return jsonArray
  }
  catch (error) {
    console.error(`处理文件${path}时出错:`, error.message)
  }
}

export function transferToTypescript(path) {
  try {
    const outputPath = dirname(path)
    const fileName = path.split('/').pop().split('.').shift() || 'CO'
    const tsFilePath = `${outputPath}/${fileName}.ts`

    const arrVal = handleJavaCOToArray(path)

    const fieldsContent = arrVal.map((item) => {
      // Long和Integer转成number
      if (item.COType === 'Long' || item.COType === 'Integer') {
        item.COType = 'number'
      }
      // Boolean转成boolean
      else if (item.COType === 'Boolean') {
        item.COType = 'boolean'
      }
      // String转成string
      else if (item.COType === 'String') {
        item.COType = 'string'
      }
      else {
        item.COType = 'string'
      }
      // label转成注释，例如/**label */

      const typeStr = `  ${item.property}: ${item.COType}`
      const commentStr = `  /** ${item.label} */`
      return `${commentStr}\n${typeStr}`
    }).join('\n')

    const tsContent = `export interface ${fileName} {
${fieldsContent}
}
`
    writeFileSync(tsFilePath, tsContent, 'utf-8')

    console.log(`Typescript文件已生成：${tsFilePath}`)
  }
  catch (error) {
    console.error(`生成Typescript文件时出错:`, error.message)
  }
}

export function transferToJson(path) {
  try {
    const outputPath = dirname(path)
    const fileName = path.split('/').pop().split('.').shift() || 'CO'

    const jsonArray = handleJavaCOToArray(path)
    const arrVal = jsonArray.map((item) => {
      return {
        property: item.property,
        valueProperty: item.valueProperty,
        label: item.label,
      }
    })

    // 读取base.json文件
    const baseJsonPath = `${BASE_JSON_PATH}`
    const baseJsonStr = readFileSync(baseJsonPath, 'utf-8')
    const baseJson = JSON.parse(baseJsonStr)
    baseJson.api.records = '/smartQuery#'
    // getxxxName相关的字段是后端返回给列表用的，不需要在表单中显示
    baseJson.formConfig = arrVal.filter(item => !item.valueProperty).map((item) => {
      return {
        property: item.property,
        label: item.label,
        type: 'input',
      }
    })
    baseJson.tableConfig = arrVal.map((item) => {
      return {
        prop: item.property,
        label: item.label,
        valueProperty: item.valueProperty,
        width: 140,
      }
    })

    // 将结果写入JSON文件
    const jsonFilePath = `${outputPath}/${fileName}.json`
    writeFileSync(jsonFilePath, JSON.stringify(baseJson, null, 2), 'utf-8')

    console.log(`JSON文件已生成：${jsonFilePath}`)
  }
  catch (error) {
    console.error(`生成JSON文件时出错:`, error.message)
  }
}
