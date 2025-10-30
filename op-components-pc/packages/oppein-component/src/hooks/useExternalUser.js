import { Toast, Dialog } from 'vant'
import { ref } from 'vue-demi'
import { identityProxyLogin, getIdentityUserList, addIdentityUserList, sendVerifyCode } from '~pkg/request-server/api/outerLogin'

const OUTER_TOKEN = 'outerToken'
const EXPIRY_TIME = 6 * 60 * 60 * 1000 // 6 hours
// 外部人员相关逻辑
function validatorPhone(val) {
  return /^1[3-9]\d{9}$/.test(val)
}

export function useExternalUser(userInfoKey = 'currentUser') {
  const isSend = ref(true)
  const count = ref(0)
  const intervalId = ref(null)

  async function sendCode(phone) {
    if (!validatorPhone(phone)) {
      return
    }
    isSend.value = false
    count.value = 60
    sendVerifyCode({ mobile: phone })
    intervalId.value = setInterval(() => {
      count.value = count.value - 1
      if (count.value == 0) {
        clearInterval(intervalId.value)
        isSend.value = true
      }
    }, 1000)
  }

  async function login(params) {
    const res = await identityProxyLogin(params)
    if (res.status) {
      sessionStorage.setItem('Oauth2-AccessToken', res.data.token)
      cacheOuterToken(res.data.token)
      await addIdentityUserList({
        mobile: '86' + params.identifier
      })
      return res.data.token
    } else {
      return null
    }
  }

  async function checkStatus() {
    let currentUserInfo = JSON.parse(sessionStorage.getItem(userInfoKey))
    // 白名单,校验账号是否有效
    if (currentUserInfo.loginUserCategory == 'IDENTITY_PROXY') {
      const isLoading = Toast.loading({
        duration: 0,
        mask: true,
        message: '正在加载...'
      })
      let mobile = currentUserInfo.mobile.slice(2)
      const data = await getIdentityUserList({
        mobile,
        pageNo: 1,
        pageSize: 20
      })
      isLoading.clear()
      if (data.data.records == 0 || (data.data.records.length > 0 && data.data.records[0].status != 1)) {
        Dialog.confirm({
          title: '温馨提示',
          showCancelButton: false,
          confirmButtonText: '我知道了',
          message: '操作失败，您的手机号是失效状态，请联系经销商系统管理员或安装负责人激活。'
        }).then(() => {})
        return false
      }
    }
    return true
  }

  return { isSend, count, sendCode, login, checkStatus }
}

export function getOuterToken() {
  const tokenData = JSON.parse(localStorage.getItem(OUTER_TOKEN))
  if (!tokenData) {
    return null
  }
  const now = new Date()
  const expiryDate = new Date(tokenData.expiryDate)
  if (now > expiryDate) {
    localStorage.removeItem(OUTER_TOKEN)
    return null
  }
  sessionStorage.setItem('Oauth2-AccessToken', tokenData.token)
  return tokenData.token
}

// 暂时使用前端缓存token，提升体验
function cacheOuterToken(token) {
  const now = new Date()
  const expiryDate = new Date(now.getTime() + EXPIRY_TIME) // 6 hours later
  localStorage.setItem(OUTER_TOKEN, JSON.stringify({ token, expiryDate: expiryDate.toISOString() }))
}

export function removeOuterToken() {
  localStorage.removeItem(OUTER_TOKEN)
}

export function hasOuterToken() {
  return !!localStorage.getItem(OUTER_TOKEN)
}
