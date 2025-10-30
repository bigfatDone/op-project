import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)
// 代客报修相关
export const getQueryServiceOrderList = ajax().get('/personalcenter/workorder/queryServiceOrderList') // 新增报修记录表查询
export const getQueryWorkOrderPage = ajax().get('/personalcenter/workorder/queryWorkOrderPage') // 报修记录表查询

//报修标准品
export const getListProductClassify = ajax().get('/personalcenter/commodity/listProductClassify') // 报修标准品类型查询
export const getQueryCommodityByPageFromES = ajax().post('/bsplatform/commodity/queryCommodityByPageFromES') // 报修标准品列表查询

export const getWorkOrderDetail = ajax().get('/personalcenter/workorder/getWorkOrderDetail') // 报修记录详情
export const getListStandardProduct = ajax().get('/personalcenter/customizedOrder/listStandardProduct') // 获取服务单发起过的报修列表

export const addWorkOrderList = ajax().post('/personalcenter/workorder/addWorkOrderList') // 发起报修
export const preAddWorkOrderList = ajax().post('/personalcenter/workorder/preAddWorkOrderList') // 保存报修

// export const getDictListByConToPost = ajax().post('/ucenterapi/internal/dict/getDictListByConToPost') // 获取uc字典
export const getDictListByConToPost = ajax().get('/mtdsbase/internal/cache/getMtdsBaseDictCOTreeListByRegexpLeftCode') // 获取uc字典
