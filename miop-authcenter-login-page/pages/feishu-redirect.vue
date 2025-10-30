<script setup lang="ts">
import { OAuth } from '~~/composables/oauth';
const config = useRuntimeConfig()
type LoginUserType = 'agent' | 'group'

definePageMeta({
  layout: "mid-page",
});
const { query } = useRoute()
const code = query.code as string
const appCode = query.appCode as string
const subAppCode = query.subAppCode as string


const feishuConfig = {
  agent: {
    appid: 'cli_a885ab1724d0101c',
    corpNo: 'FEDGK9RL0VE',
  },
  group: {
    appid: 'cli_a779382ef268101c',
    corpNo: 'FNEGDK6OVRE',
  },
}

// 测试环境
// const appid = 'cli_a70edf049e7f501c'
// const corpNo = 'FEBG3X19R5J'

function linkWithToken(path: string, force = false, token?: string, tokenKey?: string) {
  if (!tokenKey) {
    tokenKey = 'token'
  }
  const _token = token
  // FIXME: 特殊处理一下/iframe/xxxxxxx?id=xxxxxx?的场景，通知公告存在非query参中有decodeURIComponent的场景
  // 将xxxxxxx?id=xxxxxx 转换为 encodeURIComponent(xxxxxxx?id=xxxxxx)
  const match = path.match(/\/iframe\/(.*?\?.*?)\?/);
  const extractedString = match ? match[1] : '';
  if (extractedString) {
    path = path.replace(extractedString, encodeURIComponent(extractedString))
  }
  const sign = path.indexOf('?') !== -1 ? '&' : '?'
  if (force) {
    return path + `${sign}${tokenKey}=${_token}`
  } else {
    return path
  }
}

async function requestUserAccessToken(_code: string, appid: string, corpNo: string) {
  // 获取user_access_token信息
  console.log('接入方前端[免登处理]第② 步: 去接入方服务端获取user_access_token信息')
  const response = await OAuth.thirdPartyLogin({
    tpPlatform: 'app-fs',
    tpPlatformId: corpNo + appid,
    tpAuthCode: _code,
  })
  console.log(response)
  if (!response.status) {
    console.log('----------[接入网页方免登处理: 接口异常 END]----------\n')
    return ''
  }
  const data = response.data
  if (data) {
    console.log('接入方前端[免登处理]第③ 步: 获取user_access_token信息')
    console.log('----------[接入网页方免登处理 END]----------\n')
    return data.token
  }
  else {
    console.error('接入方前端[免登处理]第③ 步: 未获取user_access_token信息')
    console.log('----------[接入网页方免登处理 END]----------\n')
    return ''
  }
}

/*** 处理state */
function handleState(str: string): { loginUserType: LoginUserType, tokenKey: string } {
  const _str = decodeURIComponent(str)
  const [loginUserType, tokenKey] = _str.split('|')
  return { loginUserType: loginUserType as LoginUserType, tokenKey }
}

function setState(loginUserType: LoginUserType, tokenKey: string) {
  if(!tokenKey) {
    tokenKey = 'token'
  }
  return encodeURIComponent(`${loginUserType}|${tokenKey}`)
}
/*** 处理state end */


onMounted(() => { 
  if(code) {
    const state = query.state as string || ''
    const { loginUserType, tokenKey } = handleState(state)
    const { appid, corpNo } = feishuConfig[loginUserType]
    requestUserAccessToken(code, appid, corpNo).then(async token => {
      if (!token) {
        console.error('飞书免登：未能获取有效用户token，无法设置cookie。后续重定向可能不含token。');
      } else {
        // NEW: Block to call API for setting cookie
        try {
          console.log('飞书免登：尝试通过API将token设置到cookie中...');
          // $fetch 是 Nuxt 3 提供的全局函数
          const apiResponse = await $fetch('/api/auth/set-feishu-token', {
            method: 'POST',
            body: { token: token, tokenName: 'Oauth2-AccessToken' },
          });
          // 获取CASTGC
          const castgcResponse = await OAuth.getOaToken(token)
          if(castgcResponse.data.status) {
            await $fetch('/api/auth/set-feishu-token', {
              method: 'POST',
              body: { token: castgcResponse.data.data, tokenName: 'CASTGC' },
            });
          }
          // 您可以根据后端API的实际返回值进行更详细的检查
          if (apiResponse && (apiResponse as any).success) { // 假设API返回 { success: true }
            console.log('飞书免登：Token已成功通过API设置到cookie。');
          } else {
            console.warn('飞书免登：通过API设置cookie的响应表明失败或无效:', apiResponse);
          }
        } catch (error) {
          console.error('飞书免登：调用API设置cookie时发生错误:', error);
          // 此处错误为非关键性，目前设计为记录日志并继续尝试重定向
        }
      }


      const { code: queryCodeFromRoute, state, redirectUrl, ...rest } = query
      if (redirectUrl && token) {
        const _url = decodeURIComponent(redirectUrl as string)
        // FIXME: 不知道为什么会被自动decode,所以要获取query的所有参数，并且剔除code和state
        let urlWithToken = linkWithToken(_url, true, token, tokenKey)
        // urlWithToken 的query 参数需要和 rest 合并
        const urlWithTokenQuery = new URLSearchParams(urlWithToken.split('?')[1])
        Object.entries(rest).forEach(([key, value]) => {
          if(!['AppCode', 'SubAppCode', 'loginUserType', 'tokenKey'].includes(key)) {
            urlWithTokenQuery.set(key, value as string)
          }
        })
        urlWithToken = urlWithToken.split('?')[0] + '?' + urlWithTokenQuery.toString()
        window.location.href = urlWithToken
      } else {
        if (!token) {
          console.log('飞书免登：Token 为空，无法带Token重定向。');
        }
        if (!redirectUrl) {
          console.log('飞书免登：redirectUrl 为空，无法重定向。');
        }
        // 考虑如果token获取失败且是必需的，则重定向到错误页或提示用户
      }
    })
    .catch(err => {
      console.log(err)
    })
  } else {
    const newRedirectUrl = encodeURIComponent(window.location.href)
    const loginUserType: LoginUserType = query.loginUserType as LoginUserType || 'group'
    const { appid, corpNo } = feishuConfig[loginUserType]
    const tokenKey = query.tokenKey as string
    const state = setState(loginUserType, tokenKey)
    window.location.href = `${config.public.GATEWAY_BASE_URL}/appcenter/anonymous/fs/oauth2/authorization?AppCode=${appCode || 'ASSP'}&SubAppCode=${subAppCode || 'ASSPPC001'}&corpNo=${corpNo}&appId=${appid}&redirectUri=${newRedirectUrl}&state=${state}`
  }
})

</script>

<template>
  <div class="flex items-center justify-center min-h-screen min-w-screen bg-gray-100">
    <div class="p-6 bg-white rounded-lg shadow-lg">
      <div class="flex items-center space-x-4">
        <svg
          class="animate-spin h-5 w-5 text-blue-500"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            class="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="4"
          ></circle>
          <path
            class="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
        <div class="text-lg font-semibold text-gray-700">登录中，请稍后</div>
      </div>
    </div>
  </div>
</template>


