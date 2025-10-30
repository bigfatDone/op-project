import dayjs from "dayjs";

export const dateFormat = (date, type='YY/MM/DD HH:ss') => dayjs(date).format(type);
export const dateFormatFull = (date, type='YYYY-MM-DD HH:mm:ss') => {
    if(!date) {
        return ""
    }
    return dayjs(date).format(type);
}

export const fullOssUrl = function (path) {
    return `${import.meta.env.VITE_OSS_URL}${path}`
}

export const isMiniProgramWebView = function () {
    const { ua , uniPlatform } = uni.getSystemInfoSync()
    const _ua = (ua || uniPlatform || '').toUpperCase();
    return _ua.includes('MINIPROGRAM') || false;
}
