import { readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { BASE_JSON_PATH } from './path.mjs'

export function exportTemplateJson(path) {
  const outputPath = dirname(path)
  const jsonFilePath = `${outputPath}/init.json`

  // 读取base.json文件
  const baseJsonPath = `${BASE_JSON_PATH}`
  const baseJsonStr = readFileSync(baseJsonPath, 'utf-8')

  // 将结果写入JSON文件
  writeFileSync(jsonFilePath, baseJsonStr, 'utf-8')
  console.log(`模板JSON文件已生成：${jsonFilePath}`)
}
