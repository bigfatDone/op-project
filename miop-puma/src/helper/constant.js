export const coverPic = '?x-oss-process=image/resize,m_lfit,w_600,h_400,limit_0/auto-orient,0/quality,Q_100/format,jpg'
export const videoSnapshot = '?x-oss-process=video/snapshot,t_1000,f_jpg,w_0,h_0,m_fast'
export const apiGateway = process.env.VUE_APP_API_GATEWAY
export const appCode = process.env.VUE_APP_APP_CODE
export const subAppCode = process.env.VUE_APP_SUB_APP_CODE
const clientId = process.env.VUE_APP_CLIENT_ID
const clientSecret = process.env.VUE_APP_CLIENT_SECRET
// const authcenterUrl = process.env.VUE_APP_AUTHCENTER_URL
// const clientUrl = process.env.VUE_APP_CLIENT_URL
export const AUTH_PAGE = process.env.VUE_APP_AUTH_PAGE
const _ENV = process.env.VUE_APP_ENV

// const domain = _ENV === 'pro' ? `${authcenterUrl}/oauth/authorize` : AUTH_PAGE
export const loginParams = `${AUTH_PAGE}?response_type=token&scope=read,write&AppCode=${appCode}&SubAppCode=${subAppCode}&client_id=${clientId}&redirect_uri=${window.origin}&theme=puma`

export const getAuthPageUrl = (redirectUrl) => {
  const uri = new URL(redirectUrl || AUTH_PAGE)
  uri.searchParams.set('AppCode', appCode)
  uri.searchParams.set('SubAppCode', subAppCode)
  uri.searchParams.append('theme', 'default')
  uri.searchParams.append('client_id', '4e49e40d-2249-452c-8940-5c6729329013')
  uri.searchParams.append('response_type', 'code')
  uri.searchParams.append('scope', 'read,write')
  uri.searchParams.append('state', '123456')
  uri.searchParams.append('err_code', 'null')
  uri.searchParams.append('redirect_uri', `${apiGateway}/oauth/callback`)
  uri.searchParams.set('client_redirect_uri', window.location.origin + window.location.pathname)
  return uri.toString()
}
export const DicType = {
  ROOT_market_classify: 'ROOT_market_classify',
  ROOT_brand: 'ROOT_brand',
  ROOT_category: 'ROOT_category',
}

// options
export const booleanOptions = [
  { label: '是', value: true },
  { label: '否', value: false },
]
