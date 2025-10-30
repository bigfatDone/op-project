import qs from 'qs'
import { APP_CODE, SUB_APP_CODE } from '@/constant/system'
import { wxConfig, wxBaseConfig } from '@/api/login/module/wxConfig'
import { wxworkAuthorizationUrl, thirdPartyLoginApi } from '@/api/login'
import { getTokenWithoutCookie, cacheToken, inWxWork } from '@/utils/browser'
import { RouteLocationNormalized } from 'vue-router'
import { useUserStore } from '@/store/modules/user'
import { useFeishuOauth, useFeishuSdk } from '@oppein-component-plus/hooks'

const { getTokenFromFeishuByRequestAccess: getTokenFromFeishuByRequestAccessOppein } =
  useFeishuOauth('cli_a779382ef268101c', 'FNEGDK6OVRE', APP_CODE, SUB_APP_CODE)

const { getTokenFromFeishuByRequestAccess: getTokenFromFeishuByRequestAccessAgent } =
  useFeishuOauth('cli_a885ab1724d0101c', 'FEDGK9RL0VE', APP_CODE, SUB_APP_CODE)

const { isFeishu } = useFeishuSdk()

const CONFIG: Record<string, wxBaseConfig> = {
  1000341: {
    // 经销商
    corpId: 'ww6687707b4705253c',
    agentId: '1000341',
    subAppCode: SUB_APP_CODE,
  },
  1000267: {
    // 集团
    corpId: 'ww912d7ef6839bbb70',
    agentId: '1000267',
    subAppCode: SUB_APP_CODE,
  },
}

function objectToStateString(obj: Record<string, string | unknown>) {
  const stateURLSearchParams = qs.stringify(obj)
  return stateURLSearchParams.toString().replace(/&/g, ',').replace(/=/g, '|')
}

function stateStringToObject(str: string) {
  const URLSearchParamsStr = str.replace(/,/g, '&').replace(/\|/g, '=')
  return qs.parse(URLSearchParamsStr) as Record<string, string>
}

function getQueryBeforeHash(str: string) {
  const hashSplit = str.split('#')
  const query = hashSplit[0].split('?')[1]
  return query
}

/**
 * 企业网微信授权重定向，并返回token
 * @returns Promise|void 成功的时候，直接重定向到redirectURI的URL，错误返回请求Promise
 * @param _options
 * -- corpId
 * -- agentId
 * -- subAppCode
 * -- tpPlatform
 * -- state
 * -- appCode
 * -- redirectURI
 * */
const workWechatAuthorizationUrl = async (_options: wxConfig) => {
  // 企业微信应用信息
  const wechatConfig = {
    corpId: _options.corpId,
    agentId: _options.agentId,
    subAppCode: _options.subAppCode,
  }
  // state 参数对象
  const stateOption = {
    tpPlatform: _options.tpPlatform ? _options.tpPlatform : 'app-cp',
    ...wechatConfig,
  }
  const option = {
    ...wechatConfig,
    state: objectToStateString(stateOption) || '',
    appCode: _options.appCode,
    redirectURI: _options.redirectURI,
  }
  const resp = await wxworkAuthorizationUrl(option)
  if (resp?.status) {
    window.location.href = resp.data
  } else {
    console.warn(resp?.message || '企业微信授权链接生成失败！')
  }
}

/**
 * 第三方登录
 *
 * */

function thirdPartyLogin(state: string, tpAuthCode: string): Promise<string> {
  const _URLSearchParamsObj = stateStringToObject(state)
  const params = {
    tpPlatformId: _URLSearchParamsObj.corpId + _URLSearchParamsObj.agentId,
    tpPlatform: _URLSearchParamsObj.tpPlatform,
    tpAuthCode,
  }
  return new Promise((resolve, reject) => {
    thirdPartyLoginApi(params)
      .then(resp => {
        console.log('resp', JSON.stringify(resp))
        if (resp && resp.status && resp.data) {
          // await cacheToken(resp.data.token)
          resolve(resp.data.token)
        }
        reject(resp)
      })
      .catch(e => {
        reject(e)
      })
  })
}
interface Options extends wxConfig {
  code: string
  agentId: string
}
async function workWechatAuthLogin(option: Options) {
  if (!option.subAppCode || !option.appCode) {
    throw Error('缺少应用编码')
  }
  const tpAuthCode = option.code || null
  const state = option?.state || null
  const agentId = option.agentId
  if (!tpAuthCode && !state) {
    // 发起授权URL拼装请求
    await workWechatAuthorizationUrl({
      ...CONFIG[agentId], // TODO 获取企业微信登录配置，后续调整
      tpPlatform: 'app-cp',
      appCode: option.appCode,
      redirectURI: option.redirectURI,
    })
    return false
  } else if (tpAuthCode && state) {
    // 获取到code之后请求校验登录信息
    const token = await thirdPartyLogin(state, tpAuthCode).catch(_thirdPartyLoginError =>
      console.error(_thirdPartyLoginError?.message || '用户校验失败!')
    )
    return token
  }
}

function hrefHasAgentId() {
  return window.location.href.includes('agentId')
}

export async function useGetUserInfo(to: RouteLocationNormalized) {
  const useStore = useUserStore()
  if (inWxWork()) {
    if (getTokenWithoutCookie() || !hrefHasAgentId()) {
      await useStore.getLoginInfo()
      return true
    }

    // 免登录逻辑
    // eq: http://abc.oppein.com:8080/intelligent/?code=055hhFDLih8_637ch15jeB25iX7bvatTfO4V5RsEQFQ&state=tpPlatform%7Capp-cp,corpId=ww912d7ef6839bbb70#/home
    // 重定向链接中带有code和state参数，但是在#之前，需要单独讲code和state提取出来
    const queryStr = getQueryBeforeHash(decodeURIComponent(window.location.href))
    let queryObj = {}
    if (queryStr) {
      queryObj = qs.parse(queryStr)
    }
    const option = {
      ...(to.query as { code: string; agentId: string }),
      ...queryObj,
      subAppCode: SUB_APP_CODE,
      appCode: APP_CODE,
      redirectURI: encodeURIComponent(
        import.meta.env.VITE_ASSP_URL + import.meta.env.BASE_URL + '#' + to.path
      ),
    }
    const token = await workWechatAuthLogin(option)
    if (token) {
      await cacheToken(token)
      window.location.href =
        import.meta.env.VITE_ASSP_URL + import.meta.env.BASE_URL + '#' + to.path
      return true
    } else {
      return false
    }
  } else if (isFeishu()) {
    let token = ''
    if (to.query?.loginUserType === 'agent') {
      token = await getTokenFromFeishuByRequestAccessAgent()
    } else {
      token = await getTokenFromFeishuByRequestAccessOppein()
    }
    if (token) {
      await cacheToken(token)
      await useStore.getLoginInfo()
      return true
    } else {
      return false
    }
  } else {
    await useStore.getLoginInfo()
  }
  return true
}
