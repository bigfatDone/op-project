import {useRuntimeConfig} from "nuxt/app";
import {ID_INJECTION_KEY} from "element-plus";
import { fullPathByOSS } from '#imports';
import { useLoginStore } from "~~/stores/login";
export default defineNuxtPlugin(async(nuxtApp: any) => {
    const config = useRuntimeConfig()

    const loginStore = useLoginStore();

    const theme = loginStore.loginQuery?.theme || 'default'

    const prePath =`theme/${theme}` 
    
    // 这里是处理主题图片
    const assets = {
        advertBg:`${prePath}/bg.png`,
        logo: `${prePath}/logo.png`,
        chromeLogo: `theme/public/chrome-logo.svg`,
        ewm: `theme/public/ewm.png`,
        mtdsApp: `theme/public/mtds-app-${config.public.ENV ? config.public.ENV : 'uat'}.png`,
        icpIcon: `theme/public/icp.png`,
        ChromeStandalone_60:''
    }
    
    for (const assetsKey in assets) {
        // @ts-ignore
        assets[assetsKey] = fullPathByOSS(assets[assetsKey], loginStore.clientConfig.version)
    }
    // @ts-ignore
    assets['ChromeStandalone_60'] = config.public.OSS_URL + '/browser/ChromeSetup.exe'
    nuxtApp.vueApp.provide(ID_INJECTION_KEY, {
        prefix: Math.floor(Math.random() * 10000),
        current: 0,
    });
    return {
        provide: {
            assets,
        }
    }
})
