import path from 'path'
import glob from 'fast-glob'
import fsExtra from 'fs-extra'
import { fileURLToPath } from 'url'
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

function resolve(str) {
  return path.resolve(__dirname, str)
}

export async function getAllPackagesPath() {
  const files = await glob([resolve('../packages/*/package.json'), '!**/node_modules/**/*'])
  const list = []
  files.forEach((file) => {
    const packageJSONObj = fsExtra.readJSONSync(file)
    const match = file.match(/packages[/\\](.*)[/\\]package\.json/)
    if (match.length > 0) {
      // const path = resolve('../packages/' + match[1])
      const path = match[1]
      list.push({
        name: `${packageJSONObj.name}(${packageJSONObj.description})`,
        value: path
      })
    }
  })
  return list
}
