export const brandFilter = (value) => {
    switch (value) {
        case 'brand_oppein':
            return '欧派'
        case 'brand_oboli':
            return '欧铂丽'
        case 'brand_oboni':
            return '欧铂尼'
        case 'brand_baunis_starhomes':
            return '铂尼思Baunis'
        case 'brand_baunis':
            return '铂尼思'
        case 'brand_owell':
            return '奥维'
        case 'brand_starhomes':
            return 'STARHOMES'
        case 'brand_oboladi':
            return '欧铂拉迪'
        case 'brand_fitzcarl':
            return '菲思卡尔'
        case 'brand_miform':
            return 'miform'
        default:
            return ''
    }
}

// 品类
export const categoryFilter = (value, cover) => {
    if (cover && cover[value]) {
        return cover[value]
    }
    switch (value) {
        case 'category_chugui':
            return '橱柜'
        case 'category_shangchu':
            return '商橱'
        case 'category_weiyu':
            return '卫浴'
        case 'category_yigui':
            return '衣柜'
        case 'category_jinshumenchuang':
            return '金属门窗'
        case 'category_mumen':
            return '木门'
        case 'category_qiangshi':
            return '软装'
        case 'category_bigFamily':
            return '大家居'
        case 'category_bancai':
            return '板材'
        case 'category_zhuangjiamen':
            return '装甲门'
        case 'category_zhucaijicheng':
            return '主材集成'
        case 'category_youcai':
            return '优材'
        case 'category_zhuangxiu':
            return '装修'
        case 'brand_oboni':
            return '欧铂尼'
        default:
            return ''
    }
}


export const orderStatusFilter = function (key) {
    const _orderStatus = {
        NOT_REPLY: "未回复",
        REPLIED: "已回复",
        BE_EVALUATED: "待评价",
        CANCELED: "已取消",
        FINISHED: "已完结"
    };
    return _orderStatus[key];
}

export const __DEV__ = import.meta.env.VITE_USER_NODE_ENV === "development"

export const ATTACHMENT_TYPE = {
    IMAGE: "IMAGE",
    VIDEO: "VIDEO",
    AUDIO: "AUDIO",
}
export const ATTACHMENT_TYPE_LOWER_CASE = {
    IMAGE: "image",
    VIDEO: "video",
    AUDIO: "audio",
}
