import Vue from 'vue'
import Storage from '@/utils/storage.js'

import { showLoading, hideLoading } from '@/utils/loading.js'
import { request } from '@/services'
import { jumpTo, navigateBack, copyText, setPageTitle } from '@/utils/uniapi'
import { deepClone } from '@/utils/tools'
import { Toast } from '@/utils/dialog'


// 绑定Loading
Vue.prototype.$showLoading = showLoading
Vue.prototype.$hideLoading = hideLoading

// 绑定$http
Vue.prototype.$http = request

// 绑定$Toast
Vue.prototype.$Toast = Toast

// 绑定跳转函数
Vue.prototype.$jumpTo = jumpTo
Vue.prototype.$back = navigateBack

// 绑定Storage
Vue.prototype.$storage = Storage

// 绑定deepClone
Vue.prototype.$deepClone = deepClone

// 绑定setPageTitle
Vue.prototype.$setPageTitle = setPageTitle

// 绑定copyText
Vue.prototype.$copyText = (data, tips, ifShowTips = true, content) => {
  copyText(data, tips, ifShowTips, content)
}
