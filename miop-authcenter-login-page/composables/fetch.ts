import { useLoginStore } from "~~/stores/login";
import axios from "axios";
import {keyToLowerCase} from "~/utils/tools";

export interface responseRes {
    status: boolean,
    data?: any,
    message?: string
    code: string
}

export interface FetchResponse<T> {
    status: boolean,
    data?: T,
    message?: string
    code: string
}

export function fetchRaw<T>(url: string, params = {}, data = {}, method="GET", headers = {}): Promise<FetchResponse<T>> {
    const query = keyToLowerCase(useRoute()?.query || {})
    const config = useRuntimeConfig()
    const loginStore = useLoginStore()
    const _headers = {
        'Content-Type': 'application/json',
        'AppCode': query?.appcode || loginStore.loginQuery?.AppCode || config.public.appCode,
        'SubAppCode': query?.subappcode || loginStore.loginQuery?.SubAppCode || config.public.subAppCode,
        ...headers
    }
    return axios(url, {
        baseURL: config.public.GATEWAY_BASE_URL,
        headers: _headers as any,
        method: method as any,
        params,
        data,
    }).then(r => r.data).catch(e => e.data)
}

export const fetchAuthorize = async (url: string, data: object, method: string = 'post', headers?: object) => {
    const config = useRuntimeConfig()
    const res: any = await axios(url, {
        method: method,
        baseURL: config.public.BASE_URL,
        headers: {
            'content-type': 'application/x-www-form-urlencoded',
            'X-Requested-With': 'XMLHttpRequest',
            ...headers
        }, // 前端手动跳转
        data: data
    })
    const contextpath = res && res.headers && res.headers.get('contextpath') || false
    return {...res, contextpath }
}

// 检查手机号
export function checkMobile(value: string) {
    return /^1(3|4|5|6|7|8|9)\d{9}$/.test(value);
}

// 发送验证码 https://authcenter.oppein.com/oauth/verifyCode?mobile=xxx
export function getVerifyCode(mobile: string | number):Promise<responseRes> {
    const config = useRuntimeConfig()
    return $fetch('/oauth/verifyCode', {
        baseURL: config.public.BASE_URL,
        headers: {'Content-Type': 'application/json'},
        params: {mobile}
    })
}
// 忘记密码，账户模式，发送验证码
export function sendSmsCode(body: object):Promise<responseRes> {
    const config = useRuntimeConfig()
    const loginStore = useLoginStore()
    const headers = { 'AppCode': loginStore.loginQuery?.AppCode || '', 'SubAppCode': loginStore.loginQuery?.SubAppCode || ''}
    return $fetch('/ucenterapi/anonymous/internal/common/sendSmsCode', {
        baseURL: config.public.GATEWAY_BASE_URL,
        method: 'post',
        headers: Object.assign({'Content-Type': 'application/json'}, headers),
        body
    })
}
// 忘记密码，账户模式，修改密码
export function setForgetAccountPassword(body: object):Promise<responseRes> {
    const config = useRuntimeConfig()
    const loginStore = useLoginStore()
    const headers = { 'AppCode': loginStore.loginQuery?.AppCode || '', 'SubAppCode': loginStore.loginQuery?.SubAppCode || ''}
    return $fetch('/ucenterapi/anonymous/internal/common/forgetAccountPassword', {
        baseURL: config.public.GATEWAY_BASE_URL,
        method: 'post',
        headers: Object.assign({'Content-Type': 'application/json'}, headers),
        body
    })
}
// 忘记密码，手机号，修改密码
export function setForgetAccountMobilePassword(body: object):Promise<responseRes> {
    const config = useRuntimeConfig()
    const loginStore = useLoginStore()
    const headers = { 'AppCode': loginStore.loginQuery?.AppCode || '', 'SubAppCode': loginStore.loginQuery?.SubAppCode || ''}
    return $fetch('/ucenterapi/anonymous/internal/common/forgetAccountMobilePassword', {
        baseURL: config.public.GATEWAY_BASE_URL,
        method: 'post',
        headers: Object.assign({'Content-Type': 'application/json'}, headers),
        body
    })
}
/**
 * 二维码模块
 */
// 获取小程序短连接
export function getMiniprogramUrlScheme(body: object): Promise<responseRes> {
 const config = useRuntimeConfig()
 const loginStore = useLoginStore()
    const headers = { 'AppCode': loginStore.loginQuery?.AppCode || '', 'SubAppCode': loginStore.loginQuery?.SubAppCode || ''}
 const parmas = {
    expireType: 'DAY',
    expireTime: '1',
    expireInterval: '1'
 }
 return $fetch('/appcenter/anonymous/wx/ma/urlLink/temporary/create', {
    baseURL: config.public.GATEWAY_BASE_URL,
    headers: Object.assign({'Content-Type': 'application/json'}, headers),
    method: 'post',
    body: {
        ...parmas,
        ...body
    }
 })
}
// 初始化二码信息
export function initLoginQrCode(body: object):Promise<responseRes> {
    const config = useRuntimeConfig()
    return $fetch('/oauth/loginQrCode/init', {
        baseURL: config.public.BASE_URL,
        method: 'post',
        headers: {'Content-Type': 'application/json'},
        body
    })
}
// 获取用户使用协议文章内容
export function fetchArticle(id: string):Promise<responseRes> {
    const config = useRuntimeConfig()
    console.log(config)
    return $fetch(`/cms/anonymous/cms/info/findCmsInfoById?id=${id}`, {
        baseURL: config.public.GATEWAY_BASE_URL,
        method: 'get',
        headers: {'Content-Type': 'application/json', AppCode: "MTDS", SubAppCode: "MTDS0001"}
    })
}
// 监听二维码
export async function WatchLoginQrCode(uuid: string) {
    const config = useRuntimeConfig()
    const res = await useFetch<responseRes>(`/oauth/loginQrCode/${uuid}/polling`, {
        method: 'get',
        baseURL: config.public.BASE_URL,
    })
    if(res.data.value?.data?.status === 'READY') {
        window.location.href = config.public.BASE_URL +  `/oauth/loginQrCode/${uuid}/polling`
        return null
    }
    return res.data.value

}
export type AccountForm = {
    orgNo: string;
    account: string | number;
    authenticationCode?: string | number;
    type: string;
}
export type MobileForm = {
    userMobile: string | number;
    authenticationCode?: string | number;
    type: string;
}
