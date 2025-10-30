/**
 * Created by Zyy.
 * User: zouyingyang@qq.com
 * Date: 2022/6/26
 * Time: 09:12
 * Desc: 接口地址聚合
 */

const modules = {}
const context = require.context('', true, /\.js$/)
context
  .keys()
  .filter((item) => item !== './index.js')
  .map((key) => {
    const namespace = key.replace(/(\.\/)|(\.js)/g, '')
    const module = context(key)
    modules[namespace] = {
      ...module
    }
  })

export default modules
