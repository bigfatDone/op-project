import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)
// 根据品牌、品类获取产品渠道
export const getDictProductChannelList = ajax().post('/ucenterapi/internal/dict/selectDictExtendListByType')

// 获取价格手册渠道
export const getSelectChannelList = ajax().get('/sales-quotation/priceBook/selectChannelList')
// 获取价格手册目录列表
export const getSelectCatalogueList = ajax().get('/sales-quotation/priceBook/selectCatalogueList')
// 	获取价格手册元件列表【分页】
export const getSelectElementPage = ajax().get('/sales-quotation/priceBook/selectElementPage')
// 经销商价格及套餐信息维护校验
export const VerifyPriceAndPromotion = ajax().get('/sales-quotation/priceBook/VerifypriceAndPromotion')

// 品牌品类排序
export const getBrandCategorySortList = ajax().get('/superguide/brandCategory/getBrandCategorySortList')
