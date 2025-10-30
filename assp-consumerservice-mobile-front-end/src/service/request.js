import {useUserStore} from "../stores/user";

export const request = function (method='GET', url, data, headers) {
    const userStore = useUserStore()
    const header = Object.assign({
        "Oauth2-AccessToken": userStore.token,
        AppCode: import.meta.env.VITE_APP_CODE,
        SubAppCode: import.meta.env.VITE_SUB_APP_CODE,
        platform: 'mp-weixin',
        appid: uni.getAppBaseInfo()?.host?.appId || 'wx218cf83de337f0dc'
    }, headers)
    try {
        return new Promise((resolve, reject) => {
            try {
                uni.request({
                    url: import.meta.env.VITE_BASE_URL + url, //仅为示例，并非真实接口地址。
                    data,
                    method,
                    header,
                    success: (res) => {
                        if (res && res.data && res.data.code == '110001') {
                            uni.showModal({
                                title: '温馨提示',
                                content: "登录失效，请跳转登录后再次扫码！",
                                confirmColor: '#ff771c',
                                showCancel: false,
                                success: function (val) {
                                    if (wx && wx.miniProgram) {
                                        wx.miniProgram.navigateTo({ url: "/pages/mine/login?callbackType=navigateTo&callbackUrl="+ encodeURIComponent(window.location.href) })
                                    }
                                    // wx.miniProgram.navigateTo({ url: '/pages/userCenter/Index'})
                                }
                            })
                        }
                        resolve(res.data)
                    },
                    fail: (res) =>  {
                        console.log('------------', res)
                        reject(res.data)
                    },
                    complete: (res) => {
                        // console.log('complete', res.data)
                    }
                });
            } catch (e) {
                reject({
                    message: e.message,
                    status: false
                })
            }
        })
    } catch (e){
        console.log(e)
    }
}

export const __POST = function (url, data) {
    return request('POST', url, data)
}
export const __GET = function (url, data) {
    return request('GET', url, data)
}
export const __PUT = function (url, data) {
    return request('PUT', url, data)
}

