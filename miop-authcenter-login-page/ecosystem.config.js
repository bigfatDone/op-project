// const exec_mode = process.platform === 'win32' ? 'fork' : 'cluster'
// const instances = process.platform === 'win32' ? '1' : 'max'
module.exports = {
    apps: [
        {
            name: 'MIOP_AUTH_CENTER_LOGIN_PAGE',
            exec_mode: 'fork',
            instances: '1',
            script: './.output/server/index.mjs',
            min_uptime: "60s", // 应用运行少于时间被认为是异常启动
            max_restarts: 10, // 最大异常重启次数
            restart_delay: 60, // 异常重启情况下，延时重启时间
            env: {
                // 环境参数，当前指定为开发环境
                NODE_ENV: "development",
                PORT: "7003",
                NUXT_PUBLIC_BASE_URL: "https://authcenteruat.oppein.com",
                NUXT_PUBLIC_GATEWAY_BASE_URL: "https://apigatewayuat.oppein.com",
                NUXT_PUBLIC_OSS_URL: "https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com",
                NUXT_PUBLIC_OSS_PATH: "https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/STATIC/Authcenter/assets/",
                NUXT_PUBLIC_CUSTOMER_SERVICE_PATH: "https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/PUMA/PUMAPC002/customerService/uat/v1.0.0/jsSDK.js",
                NUXT_PUBLIC_LOCATION_URL: "https://iamuat.oppein.com",
                NUXT_PUBLIC_ENV: "uat"
            },
            env_sit: {
                // 环境参数，当前指定为开发环境
                NODE_ENV: "sit",
                PORT: "7003",
                NUXT_PUBLIC_BASE_URL: "https://authcentersit.oppein.com",
                NUXT_PUBLIC_GATEWAY_BASE_URL: "https://apigatewaysit.oppein.com",
                NUXT_PUBLIC_OSS_URL: "https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com",
                NUXT_PUBLIC_OSS_PATH: "https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/STATIC/Authcenter/assets/",
                NUXT_PUBLIC_CUSTOMER_SERVICE_PATH: "https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/PUMA/PUMAPC002/customerService/sit/v1.0.0/jsSDK.js",
                NUXT_PUBLIC_LOCATION_URL: "https://iamsit.oppein.com",
                NUXT_PUBLIC_ENV: "sit"
            },
            env_ver: {
                // 环境参数,当前为测试环境
                NODE_ENV: "ver",
                PORT: "7003",
                NUXT_PUBLIC_BASE_URL: "https://authcenterver.oppein.com",
                NUXT_PUBLIC_GATEWAY_BASE_URL: "https://apigatewayver.oppein.com",
                NUXT_PUBLIC_OSS_URL: "https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com",
                NUXT_PUBLIC_OSS_PATH: "https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/STATIC/Authcenter/assets/",
                NUXT_PUBLIC_CUSTOMER_SERVICE_PATH: "https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/PUMA/PUMAPC002/customerService/ver/v1.0.0/jsSDK.js",
                NUXT_PUBLIC_LOCATION_URL: "https://iamver.oppein.com",
                NUXT_PUBLIC_ENV: "ver"
            },
            env_production: {
                // 环境参数,当前指定为生产环境
                NODE_ENV: "production", //使用production模式 pm2 start ecosystem.config.js --env production
                PORT: "7003",
                NUXT_PUBLIC_BASE_URL: "https://authcenter.oppein.com",
                NUXT_PUBLIC_GATEWAY_BASE_URL: "https://apigateway.oppein.com",
                NUXT_PUBLIC_OSS_URL: "https://mtdsosscdn.oppein.com",
                NUXT_PUBLIC_OSS_PATH: "https://mtdsosscdn.oppein.com/STATIC/Authcenter/assets/",
                NUXT_PUBLIC_CUSTOMER_SERVICE_PATH: "https://mtdsosscdn.oppein.com/PUMA/PUMAPC002/customerService/v1.0.0/jsSDK.js",
                NUXT_PUBLIC_LOCATION_URL: "https://iam.oppein.com",
                NUXT_PUBLIC_ENV: "pro"
            },
        }
    ],
}
