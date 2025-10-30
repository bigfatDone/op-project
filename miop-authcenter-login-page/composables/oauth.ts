import {FetchResponse} from "~/composables/fetch";
import {LoginResponse, MarketStatus, Shop, IdentityType, LoginInfo, CheckRepeatAccount, OauthResult} from "~/composables/type";
import {Position} from "acorn";

export const OAuth = {
    // 发送验证码
    getVerifyCode: (mobile: string | number):Promise<FetchResponse<object>> =>
        fetchRaw<object>('/ucenterapi/anonymous/userLogin/verifyCode', { mobile }),

    sendSmsCode: (data: object):Promise<FetchResponse<object>> =>
        fetchRaw<object>('/ucenterapi/anonymous/internal/common/sendSmsCode', {}, data, "POST"),

    // 登陆
    login: (data: Record<string, any>):Promise<FetchResponse<LoginResponse>> => {
        // 手机号验证码
        let _data = {
            identifier: data.identifier,
            credential: data.credential,
            identityType: data.identityType,
        }
        // 账号密码
        if(IdentityType.ACCOUNT === data.identityType) {
            _data = {
                identifier: `${data.account}@${data.organization}`,
                credential: data.credential,
                identityType: data.identityType,
            }
        }
        // return fetchRaw('/oauth/mobile/login', {}, _data, "post", {
        return fetchRaw('/ucenterapi/anonymous/userLogin/mobile/login', {}, _data, "POST")
    },

    // 申请账号
    applyAccount: (data: object):Promise<FetchResponse<object>> =>
        fetchRaw('/ucenterapi/anonymous/userLogin/applyAccount', {  }, data, "POST"),

    // 校验商场
    checkMarket: (orgNo: string):Promise<FetchResponse<MarketStatus>> =>
        fetchRaw(`/ucenterapi/anonymous/userLogin/${orgNo}/checkMarket`, {  }, {}, "GET"),

    // 获取账号申请记录
    getApply: (params: object):Promise<FetchResponse<object|any>> =>
        fetchRaw(`/ucenterapi/anonymous/userLogin/getApply`, params, {}, "GET"),

    getAccountLoginVerify: (headers: object):Promise<FetchResponse<object|any>> =>
        fetchRaw(`/ucenterapi/internalMtdsWeb/login/getAccountLoginVerify`, {}, {}, "GET", headers),

    // 验账号手机号重复性(账号激活前调一遍这个接口)
    checkRepeatAccountActivatedByMobile: (mobile: string, mobileAreaCode: string, header: object):Promise<FetchResponse<CheckRepeatAccount>> =>
        fetchRaw(`/ucenterapi/internalMtdsWeb/login/checkRepeatAccountActivatedByMobile`, { mobile, mobileAreaCode }, {}, "GET", header),

    // 激活账号
    updateAccountActivatedStatus: (data: object, header: object):Promise<FetchResponse<object>> =>
        fetchRaw(`/ucenterapi/internalMtdsWeb/login/updateAccountActivatedStatus`, {  }, data, "POST", header),
        // fetchRaw(`/ucenterapi/internalMtdsWeb/login/activateAccount`, {  }, data, "POST", header),

    // 发送短信提醒admin启用账号
    remindEnableAccount: (data: object):Promise<FetchResponse<object>> =>
        fetchRaw(`/ucenterapi/anonymous/userLogin/remindEnableAccount`, {}, data, "POST"),

    // 获取门店列表信息
    getShopListByMarket: (params: object):Promise<FetchResponse<Shop[]>> =>
        fetchRaw(`/ucenterapi/anonymous/userLogin/getShopListByMarket`, params, {}, "GET"),

    // 获取岗位列表列表信息
    getPositionTypeList: ():Promise<FetchResponse<Position[]>> =>
        fetchRaw(`/ucenterapi/anonymous/userLogin/getPositionTypeList`, {}, {}, "GET"),

    // 第三方登录
    thirdPartyLogin: (data: {
        tpPlatform: string,
        tpPlatformId: string,
        tpAuthCode: string,
    }):Promise<FetchResponse<OauthResult>> =>
        fetchRaw(`/oauth/thirdParty/login`, {}, data, "POST", {
            'Content-Type': 'application/x-www-form-urlencoded',
        }),

    getOaToken(token: string) {
        return fetchAuthorize(`auth/getCastgt`, {}, 'get',{
            'Oauth2-AccessToken': token,
        })
    },
    // 获取当前主用户下账号列表
    getUserQueryAccountPosition: (headers: object):Promise<FetchResponse<object|any>> =>
        fetchRaw(`/ucenterapi/internalMtdsWeb/user/queryAccountPosition`, {}, {}, "GET", headers),

    checkExistByMobile: (data: object):Promise<FetchResponse<object>> =>
        fetchRaw<object>('/ucenterapi/anonymous/feishu/checkExistByMobile', data, {}, "GET"),
}
