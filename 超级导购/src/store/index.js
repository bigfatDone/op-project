/**
 * Created by Zyy.
 * User: zouyingyang@qq.com
 * Date: 2022/6/26
 * Time: 09:12
 * Desc: 接口地址聚合
 */

/**
 * store模块聚合
 */
import Vue from 'vue'
import Vuex from 'vuex'

const modules = {}
const context = require.context('./', true, /\.js$/)
context
  .keys()
  .filter((item) => item !== './index.js')
  .map((key) => {
    const namespace = key.replace(/(\.\/)|(\/index\.js)/g, '')

    const module = context(key).default
    modules[namespace] = {
      ...module
    }
  })

Vue.use(Vuex)
export default new Vuex.Store({
  modules
})
