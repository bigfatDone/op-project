import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)
import env from '@/utils/env'
// ----- 培训直播 -----
// 	直播预约
export const liveAppointment = ajax().post('/superguide/live/appointment')
// 	查询是否预约
export const liveExistByInfoId = ajax().get('/superguide/live/existByInfoId')
// 	根据cms直播类目id查询直播列表（白名单）
export const findLiveListByCategoryIdNotAnonymous = ajax().post('/superguide/anonymous/findLiveListByCategoryId')
// 	根据cms直播类目id查询直播列表（非白名单）
export const findLiveListByCategoryId = ajax().post('/superguide/live/findLiveListByCategoryId')
// 	根据cms直播类目id查询最近未开始/已结束的直播
export const findRecentlyLiveByCategoryId = ajax().post('/superguide/anonymous/findRecentlyLiveByCategoryId')
// 判断登录人是否在直播的推送范围
export const currentUserExistLivingRange = ajax().post('/superguide/live/currentUserExistLivingRange')

// 根据根目录id查询树结构
export const getTreeByRootId = ajax().get('/mcs/catalog/getTreeByRootId')
// 根据根目录id	查询目录树-过滤权限
export const selectCatalogTreePerm = ajax().get('/mcs/catalog/selectCatalogTreePerm')
// 获取目录详细信息
export const selectCatalogInfo = ajax().get('/mcs/catalog/selectCatalogInfo')
// 根据根目录id	查询目录标签
export const selectLabelRelation = ajax().get('/mcs/label/selectLabelRelation')
//  标签管理（新）.标签组&标签组-列表
export const selectLabelGroupList = ajax().get('/mcs/label/selectLabelGroupList')
// 	标签-编码查询
export const selectTagListByCodes = ajax().post('/mcs/tag/selectTagListByCodes')
// 文章内容-分页列表
export const selectArticlePage = ajax().post('/mcs/article/selectArticlePage')
// 文章内容-详情
export const selectArticleInfo = ajax().get('/mcs/article/selectArticleInfo')
// 保存小程序消息订阅
export const saveSubscribe = ajax().post('/mcs/message/wechat/saveSubscribe')
// 	文章内容-新文章数查询
export const selectNewArticleCount = ajax().get('/mcs/article/selectNewArticleCount')
// 	文章目录-	查询关联
export const selectCatalogMenu = ajax().post('/mcs/catalogMenu/selectCatalogMenu')
//  行为轨迹-查询行为统计数据
export const queryCounterByList = ajax().post('/mcs/behavior/queryCounterByList')
// 	行为轨迹-保存
export const saveBehavior = ajax().post('/mcs/behavior/saveBehavior')
// 	行为轨迹-取消
export const cancelBehavior = ajax().post('/mcs/behavior/cancelBehavior')
// 集团资讯&查询文章归属目录
export const selectArticleBelongCatalog = ajax().get('/mcs/oppein/information/selectArticleBelongCatalog')
// 集团资讯&业务标签值
export const selectLabelGroupInfo = ajax().get('/mcs/label/selectLabelGroupInfo')
// 通过编码查询销技文章
export const selectCmsInfoByCodeList = ajax().post('/mcs/label/selectCmsInfoByCodeList')
// 查询目录标签
export const selectLabelRelationGroup = ajax().get('/mcs/label/selectLabelRelationGroup')

// ----- 年终报告 2023 Start -----
// 获取年终报告
export const getYearEndReport = ajax().get('/superguide/yearEndReport/get/{mobile}')
// 获取幸运签
export const getLuckySign = ajax().get('/superguide/yearEndReport/getLuckySign')
// ----- 年终报告 2023 End -----

// ----- 月度报表 Start -----
// 查询指定商场当月月报
export const getCurMonthReport = ajax().get('/superguide/doris/monthReport/getMarketCurrentMonthReport')
// 查询商场月报列表数据
export const getListByOrg = ajax().get('/superguide/doris/monthReport/listByOrg')
// 查询商场月报列表数据
export const getGroupCurrentMonthReport = ajax().post('/superguide/doris/monthReport/getGroupCurrentMonthReport')
// ----- 月度报表 End -----

// ----- 小区管理 Start -----
// 小区管理-新增/编辑
export const saveCommunity = ajax().post('/crm/community')
// 小区管理-查询分页
export const selectCommunityPage = ajax().get('/crm/community/page')
// 小区管理-删除
export const delectCommunity = ajax().delete('/crm/community/{id}')
// ----- 小区管理 End -----

// ----- 集团产品库 Start -----
// 产品库首页
export const getPLMBrandTree = ajax().get('/superguide/plm/catalog/tree/auth')
// 获取当前商场渠道编码
export const getAllProductChannelList = ajax().get('/superguide/user/allProductChannelList')
// 字典
export const getTextConfigs = ajax().get(`${env.plmGateway}/Basic/GetTextConfigs`)

// ----- 集团产品库 End -----

// 新增客户家访
export const homeVisitsCreate = ajax().post('/crm/homeVisits/create')
// 编辑客户家访
export const homeVisitsUpdate = ajax().post('/crm/homeVisits/update')
// 分页查询客户家访
export const homeVisitsSelectPage = ajax().post('/crm/homeVisits/selectPage')
// 	查询客户家访详情
export const homeVisitsSelectDetail = ajax().get('/crm/homeVisits/detail')
// 	删除客户家访
export const homeVisitsDelete = ajax().post('/crm/homeVisits/delete')

// 新增家配套餐
export const jiapeiCreate = ajax().post('/crm/jiapei/package/create')
// 编辑家配套餐
export const jiapeiUpdate = ajax().post('/crm/jiapei/package/update')
// 分页查询家配套餐
export const jiapeiSelectPage = ajax().post('/crm/jiapei/package/selectPage')
// 	查询家配套餐详情
export const jiapeiSelectDetail = ajax().get('/crm/jiapei/package/detail')
// 	删除家配套餐
export const jiapeiDelete = ajax().post('/crm/jiapei/package/delete')
// 检测结果
export const jiapeicheckResult = ajax().get('/crm/jiapei/package/checkResult')
// 我的积分奖励
export const pointMyPage = ajax().post('/crm/point/my/page')
// 我的积分奖励
export const pointMyCount = ajax().post('/crm/point/my/count')
// 	获取京东开放平台token
export const getJDAccessToken = ajax().get('/crm/point/getAccessToken')
// 	获取京东BBC授权组件
export const getJDComponentUrl = ajax().get('/crm/point/getComponentUrl')

// 分页查询客户家访提案
export const proposalSelectPage = ajax().post('/crm/homeVisits/proposal/selectPage')
// 	查询客户家访提案详情
export const proposalSelectDetail = ajax().get('/crm/homeVisits/proposal/detail')
// 新增家配套餐
export const proposalCreate = ajax().post('/crm/homeVisits/proposal/create')
// 编辑客户家访提案
export const proposalUpdate = ajax().post('/crm/homeVisits/proposal/update')
// 	删除家配套餐
export const proposalDelete = ajax().post('/crm/homeVisits/proposal/delete')

// ----- AI出图 Start -----
// 获取AI绘图配置新
export const selectAiDrawConfig = ajax().get('/mcs/business/param/selectAiDrawConfig')
// 保存导购AI绘图
export const aiDrawSchemeSave = ajax().post('/crm/ai/draw/scheme/save')
// 获取AI绘图page
export const getAiDrawSchemeList = ajax().get('/crm/ai/draw/scheme/page')
// 获取AI绘图page
export const getAiDrawSchemeInfo = ajax().get('/crm/ai/draw/scheme/info')
// 重新发起AI绘图
export const retryAiDrawScheme = ajax().get('/crm/ai/draw/scheme/again/draw')
// 图片超分接口
export const getImageUpscale = ajax().post('/crm/ai/draw/scheme/image/upscale')
// 保存AI高清图记录
export const saveAiDrawHighImage = ajax().post('/crm/ai/draw/high/save')
// 	图片美化接口
export const getImageBeautify = ajax().post('/crm/ai/draw/scheme/image/beautify')
// 保存AI效果图反馈结果
export const saveFeedback = ajax().post('/crm/ai/draw/feedback/save')

// AI绘图-万物识别api
export const aiImageIdentify = ajax().post('/crm/ai/draw/scheme/image/identify')
// AI绘图-可替换列表
export const aiImageReplaceList = ajax().post('/mcs/ai/training/selectAiTraining/detailPage')
export const aiImageReplaceListByIdList = ajax().post('/mcs/ai/training/selectAiTraining/detail')
// AI绘图-换家具api
export const aiImageReplaceAction = ajax().post('/crm/ai/draw/scheme/image/change/furniture')
// 图片换搭(不需要识别接口)
export const aiImageReplaceAction2 = ajax().post('/crm/ai/draw/scheme/image/change/collocation')
// AI绘图-图片消除
export const aiImageRemoveAction = ajax().post('/crm/ai/draw/scheme/image/eliminate')
// 获取硬装换搭配置
export const selectHardInstallationConfig = ajax().get('/mcs/business/param/selectHardInstallationConfig')
// 硬装换搭
export const aiHardInstallationAction = ajax().post('/crm/ai/draw/scheme/image/hardInstallation/change/collocation')
// 保存AI绘图方案分享
export const aiSaveShare = ajax().post('/crm/ai/draw/scheme/share/save')
// 保存收藏信息
export const saveCollect = ajax().post('/crm/collect/save')
// 取消收藏
export const cancelCollect = ajax().get('/crm/collect/cancel')
// 收藏分页查询
export const getCollectList = ajax().post('/crm/collect/page')
// 查询收藏详情
export const getCollectDetail = ajax().get('/crm/collect/detail')
// 查绘图明细根据id
export const getSelectById = ajax().get('/crm/ai/draw/scheme/item/selectById')
// ----- AI出图 End -----
