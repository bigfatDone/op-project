import {isMiniProgramWebView} from "./format";

export const callUniApiFormPromise = function (uniApiFunc, config={}) {
    return new Promise((resolve, reject) => {
        const _config = Object.assign({
            success: (res) => resolve(res),
            fail: (error) => reject(error),
        },config)
        return uniApiFunc(_config)
    })
}

export const uniNavigateTo = (config) => {
    if (config.url) {
        let url = '';
        // #ifdef MP-WX-PLUGIN
        url += 'plugin-private://wx5f094b7e59912d3e'
        // #endif
        config.url = url.includes('plugin-private') ? url + config.url : config.url
    }
    return uni.navigateTo(config)
}

export const uniNavigateBack = function (config={}) {
    let back = uni.navigateBack
    // #ifdef MP-WX-PLUGIN
    back = wx.navigateBack
    // #endif
    back(config)
}

export function compatibleBack(isClose = false) {
    const pages = getCurrentPages()
    console.log(pages[0].route)
    const len = pages.length || 1
    if(len === 1) {
        uni.redirectTo({ url: '/'})
    } else if (len>1) {
        uni.navigateBack()
    } else {
        if (isClose) {
            try {
                (pages && pages[0] && pages[0].$getAppWebview && typeof pages[0].$getAppWebview === "function") ? pages[0].$getAppWebview().close() : uni.navigateBack();
            } catch(e) {
                if (wx && wx.miniProgram) {
                    wx.miniProgram.navigateBack()
                }
            }
        } else {
            uni.navigateBack({ delta: len < 2 ? 1 : len - 1})
        }
    }
}

// 设置是否在小程序webview时候隐藏navigation bar
export function setHideNavigationBar() {
    const pageHeadEl = document?.getElementsByTagName('uni-page-head')?.[0]?.style || false
    if(isMiniProgramWebView() && pageHeadEl) {
        pageHeadEl.display = 'none'
    }
}


export function isMiniprogram() {
    return window.__wxjs_environment === 'miniprogram'
}
export function isMiniprogramH5() {
    return uni.getSystemInfoSync().uniPlatform === 'web' && window && window.__wxjs_environment === 'miniprogram'
}
