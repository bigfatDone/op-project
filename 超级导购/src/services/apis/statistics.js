import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)
// 客户看板-数据概览
export const getCustomerBoard = ajax().post('/superguide/customerStatistics/getCustomerBoard')
// 客户看板-月度统计
export const monthlyCustomerReport = ajax().post('/superguide/customerStatistics/monthlyCustomerReport')
// 客户分析-数据概览
export const getCustomerAnalysis = ajax().post('/superguide/customerStatistics/getCustomerAnalysis')
// 客户分析-转化看板
export const getChannelCustomerAnalysis = ajax().post('/superguide/customerStatistics/getChannelCustomerAnalysis')
// 龙虎榜-客户明细
export const getRankingDetails = ajax().post('/superguide/customerStatistics/getRankingDetails')
// 龙虎榜-导购排行
export const getGuideRanking = ajax().post('/superguide/customerStatistics/getGuideRanking')
// 龙虎榜-设计师排行
export const getDesignerRanking = ajax().post('/superguide/customerStatistics/getDesignerRanking')
// 龙虎榜-门店排行
export const getShopRanking = ajax().post('/superguide/customerStatistics/getShopRanking')
// 查询用户组织架构
export const selectOrganizationList = ajax().get('/superguide/organization/selectOrganizationList')
// 	明细导出
export const exportDetails = ajax().post('/superguide/customerStatistics/exportDetails')
// 客户明细
export const getDetails = ajax().post('/superguide/customerStatistics/getDetails')
