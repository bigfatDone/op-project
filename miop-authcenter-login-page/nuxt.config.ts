import IconsResolver from "unplugin-icons/resolver";
import Components from "unplugin-vue-components/vite";
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import browserslist from 'browserslist'
import { resolveToEsbuildTarget } from 'esbuild-plugin-browserslist'
import fs from 'fs'
import { fileURLToPath } from 'node:url'

// https://v3.nuxtjs.org/docs/directory-structure/nuxt.config

// const lifecycle = process.env.npm_lifecycle_event;
function getBuildTarget(browsers: string[]) {
return resolveToEsbuildTarget(browserslist(browsers), {
    printUnknownTargets: false
})
}
// @ts-ignore
export default defineNuxtConfig({
    runtimeConfig: {
        public: {
            BASE_URL: '',
            GATEWAY_BASE_URL: '',
            OSS_URL: '',
            OSS_PATH: '',
            CUSTOMER_SERVICE_PATH: '',
            ENV: '',
            LOCATION_URL: '',
            appName: '欧派集团营销统一认证中心！',
            appCode: "",
            subAppCode: ""
        }
    },
    // devServer: {
    //     https: {
    //         key: fs.readFileSync(fileURLToPath(new URL('./cert.key', import.meta.url)),{encoding: 'utf-8'}),
    //         cert: fs.readFileSync(fileURLToPath(new URL('./cert.crt', import.meta.url)),{encoding: 'utf-8'})
    //     }
    // },
    // meta
    app: {
        head: {
            title: "欧派集团营销统一认证中心,欢迎您登录！",
            meta: [
                { name: "viewport", content: "width=device-width, initial-scale=1" },
                { name: "robots", content: "noindex,nofollow" },
            ],
            link: [{ rel: "icon", type: "image/x-icon", href: "oppein.ico" }],
        }
    },
    // css
    css: ['~/assets/scss/index.scss', '~/assets/scss/custom.scss'],

    plugins: [
        '~/plugins/pinia-plugin-persist.client'
    ],
    // build
    build: {
        transpile: ['element-plus/es'],
        // transpile: lifecycle === "build" ? ["element-plus"] : [],
    },

    typescript: {
        strict: true,
        shim: false,
    },

    vite: {
        plugins: [
            Components({
                dts: true,
                resolvers: [IconsResolver({}), ElementPlusResolver()],
            }),
        ],
        build: {
            target: getBuildTarget([
                '> 0.2% and not dead',
                'defaults',
                'chrome > 78'
              ])
        }
    },

    // build modules
    modules: [
        "nuxt-lodash",
        '@vueuse/nuxt',
        '@pinia/nuxt',
        "nuxt-windicss",
        '@nuxtjs/color-mode',
        '@vant/nuxt'
    ],
    vant: {
        /** Options */
    },
    // auto import components
    components: true,

    // vueuse
    vueuse: {
        ssrHandlers: true,
    },
})
