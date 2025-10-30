const fs = require('fs')
const { resolve } = require('path')
const { execSync } = require('child_process')
// 复制备份文件
let backupPackageJSON = null
let newPackageJSON = null
let originPackageJSONStr = ''
originPackageJSONStr = fs.readFileSync(resolve(__dirname, '../package.json'))
backupPackageJSON = JSON.parse(originPackageJSONStr)
newPackageJSON = JSON.parse(originPackageJSONStr)

// 修改package.json
newPackageJSON.dependencies = {}
newPackageJSON.devDependencies = {}
newPackageJSON.script = {
  pub: 'npm publish --access=public'
}
newPackageJSON.private = false
fs.writeFileSync(resolve(__dirname, '../package.json'), JSON.stringify(newPackageJSON, null, 2), function (err) {
  if (err) {
    console.error(err)
  }
})

// 发布代码
execSync('npm publish --access=public')

// 还原备份文件
fs.writeFileSync(resolve(__dirname, '../package.json'), JSON.stringify(backupPackageJSON, null, 2), function (err) {
  if (err) {
    console.error(err)
  }
})
