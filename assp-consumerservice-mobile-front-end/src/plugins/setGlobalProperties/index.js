import {uniNavigateTo} from "../../utils/uni";
import {ATTACHMENT_TYPE, ATTACHMENT_TYPE_LOWER_CASE, orderStatusFilter} from "../../utils/constant";
import {dateFormat, fullOssUrl, isMiniProgramWebView} from "../../utils/format";

const setGlobalProperties = {}

setGlobalProperties.install = (app) => {
    app.config.globalProperties.uniNavigateTo = uniNavigateTo;
    app.config.globalProperties.orderStatusFilter = orderStatusFilter;
    app.config.globalProperties.uniSetClipboardData = (data) => uni.setClipboardData({ data });
    app.config.globalProperties.dateFormat = dateFormat;
    app.config.globalProperties.fullOssUrl = fullOssUrl;
    app.config.globalProperties.isMiniProgramWebView = isMiniProgramWebView;
    app.config.globalProperties.ATTACHMENT_TYPE = ATTACHMENT_TYPE;
    app.config.globalProperties.ATTACHMENT_TYPE_LOWER_CASE = ATTACHMENT_TYPE_LOWER_CASE;
    app.config.globalProperties.assets =  (() => {
        const list = ['evaluation', 'process', 'quality', 'service', 'quality-mini', 'service-mini', 'shop']
        const obj = {
            banner: [
                `${import.meta.env.VITE_OSS_URL}/miniprogram/assp-consumer-service/banner/1.jpg?t=${new Date().valueOf()}`
            ]
        }
        list.map((name) => {
            obj[name] = `${import.meta.env.VITE_OSS_URL}/miniprogram/assp-consumer-service/${name}.png`
        })
        return  obj
    })()
}

export default setGlobalProperties