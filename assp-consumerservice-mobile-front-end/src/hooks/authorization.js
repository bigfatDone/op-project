import {callUniApiFormPromise} from "../utils/uni";
import {__GET, __POST} from "../service/request";
import CustomerCenter from "../apis/customercenter";
import {useUserStore} from "../stores/user";
import Customercenter from "../apis/customercenter";

function getCurrentCustomer() {
    return __GET(Customercenter.getCurrentCustomer, {})
}
export function useAuthorization(query) {
    const userStore = useUserStore()
    if (query && query.token) {
        // 缓存token和刷新用户信息
        userStore.setToken(query.token)
        getCurrentCustomer().then((_userInfo) => userStore.refreshUserInfo(_userInfo.data))
    } else {
        // #ifndef MP-WEIXIN
        if (uni.getSystemInfoSync().uniPlatform !== "web") {
            callUniApiFormPromise(uni.login).then(async (res) => {
                const { code, data, status } = await __POST(CustomerCenter.oauthLogin, { authResult: res })
                if (status) {
                    // 缓存token和刷新用户信息
                    await userStore.setToken(data)
                    await userStore.refreshUserInfo(await getCurrentCustomer())
                }
            }).catch(e => {
                uni.showToast({ title: e.errMsg})
            })
        }
        // #endif
    }
}
