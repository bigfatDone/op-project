/*
 * @Description:
 * @Author: 邹应洋
 * @Email: zouyingyang@qq.com
 * @Date: 2022-07-07 21:22:05
 * @LastEditTime: 2025-10-10 16:13:50
 * @LastEditors: Please set LastEditors
 */

import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)

// 案例查询标签查询
export const getCaseTags = ajax().get('/superguide/case/tags')

// 定制柜类标签列表查询
export const listTagCustomProducts = ajax().get('/superguide/tag/listTagCustomProducts')

// 案例分页查询
export const getCasePage = ajax().post('/superguide/case/page')

// 案例列表查询 http://10.10.6.163:8112/app/mtds-super-guide?apiId=7C710610BBEF216B8E8483D79CDB1FF8
export const getCaseList = ajax().post('/superguide/case/list')

// 案例名称联动查询
export const queryLinkageCase = ajax().get('/superguide/case/queryLinkage')

// 案例详情查询V2版本
export const getCaseDetailV2 = ajax().get('/superguide/case/v2/detail/{caseId}')

// 案例详情-相关标签查询
export const getCaseDetailTags = ajax().get('/superguide/case/tags/{caseId}')

// 案例标签详情查询
export const getTagDetail = ajax().get('/superguide/case/tag/detail/{groupCode}/{code}')

// 案例行为上报
export const behaviorCreate = ajax().post('/superguide/behavior/create')

// 案例行为取消
export const behaviorCancel = ajax().post('/superguide/behavior/cancel')

// 本地案例查询标签查询
export const getLocalCaseTags = ajax().get('/superguide/localCase/tags')

// 本地案例分页查询
export const getLocalCasePage = ajax().post('/superguide/localCase/page')

// 推荐案例列表(白名单)
export const anonymousRecommendCases = ajax().get('/superguide/anonymous/recommendCases')
// 推荐案例列表
export const recommendCases = ajax().get('/superguide/case/v2/recommendCases')

// 本地案例重构
export const localCaseSave = ajax().post('/superguide/localCase/save') // 创建/修改本地案例
export const localCaseDetail = ajax().get('/superguide/localCase/detail/{id}') // 本地案例详情
export const localCaseDelete = ajax().get('/superguide/localCase/deleted') // 删除本地案例
export const localCaseBatchAuditStatus = ajax().post('/superguide/localCase/batchAuditStatus') // 案例批量审核
// 2023年2月28日 需要去掉审核环节
export const localCaseSaveAndPass = ajax().post('/superguide/localCase/saveAndPass') // 案例保存并审核通过上架

export const localCaseActivityList = ajax().post('/superguide/localCaseActivity/list') // 案例活动列表查询
export const queryAuditConfig = ajax().get('/superguide/localCase/queryAuditConfig') // 新增本地案例审核配置

// 分页查询工艺字典值
export const productDictionaryValuePage = ajax().post('/bsplatform/productDictionaryValue/pageCriteriaQuery')

export const getSearchHots = ajax().get('/superguide/search/hots') // 热门搜索
export const getRelationTag = ajax().get('/superguide/case/tag/relation/{groupCode}/{code}') // 关联标签
export const getRelationTags = ajax().post('/superguide/case/tag/relations') // 关联标签

// 根据行政区划获取样板房跟小区图库数
export const getSampleCount = ajax().get('/superguide/sample/count')

// 本地案例找小区
export const getFloorPage = ajax().post('/superguide/floor/page') // 本地案例找小区

// 全局案例搜索
export const fullSearch = ajax().post('/superguide/search/fullSearch')

// 全文搜索猜你喜欢
export const fullSearchYourLikes = ajax().post('/superguide/search/fullSearch/guessYourLikes')

// 全局搜索标签列表
export const overallTagList = ajax().get('/superguide/tag/list')
export const hotKeywords = ajax().get('/superguide/search/hotKeywords')
export const mcsCatalogSearch = ajax().get('/mcs/catalog/search') // 根据关字搜索目录名称
export const searchDiscovers = ajax().get('/superguide/search/searchDiscovers')
export const getCaseListV2 = ajax().post('/superguide/case/v2/page')
export const getCoverImagePage = ajax().post('/superguide/case/v2/coverImagePage')
export const pageRecommendation = ajax().post('/superguide/case/v2/pagerecommendation') // 本地案例推荐随机分页查询
export const getPrizeCase = ajax().post('/superguide/case/v2/prizeCase') // 本地案例全案设计大赛参赛案例列表
// 获奖案例线别查询
export const prizeCaseLine = ajax().post('/superguide/case/v2/prizeCaseLine')
// 本地案例获取对应活动是否可投票
export const canVoteByActivityId = ajax().get('/superguide/anonymous/canVoteByActivityId')
// 三事业部
export const sanshiyebucanVoteByActivityId = ajax().get('/superguide/canVoteByActivityId')

// 客户案例关联关系创建
export const associateCreate = ajax().post('/superguide/customerCaseRelation/create')
// 客户案例关联关系查询
export const listByCustomerId = ajax().get('/superguide/customerCaseRelation/listByCustomerId')
// 客户案例关联关系查询(业务类型分组)
export const getListGroupByCustomerId = ajax().get('/superguide/customerCaseRelation/listGroupByCustomerId')

// 根据当前案例获取推荐数据
export const guessYourLikesCase = ajax().get('/superguide/case/v2/guessYourLikes')

// 根据当前文章素材获取推荐数据
export const guessYourLikesMaterial = ajax().get('/superguide/material/article/guessYourLikes')

// 消息订阅
export const messageSubscription = ajax().post('/superguide/subscription?topic={topic}')
// 消息是否订阅
export const getMessageSubscription = ajax().get('/superguide/subscription')

// 文章内容-查询多详情
export const selectProductArticlePage = ajax().post('/mcs/productArticle/selectProductArticlePage')

// 	获取本地案例的审批意见
export const getAuditDetail = ajax().get('/superguide/localCase/getAuditDetail')

// 找户型
export const getCommunityPage = ajax().post('/superguide/floorPlan/communityPage')
// 小区户型查询
export const getByCommunityQuery = ajax().post('/superguide/floorPlan/pageByCommunityQuery?communityId={communityId}')

// 获取案例数-基于全国地图
export const getCountByRegionOnCountryMap = ajax().post('/superguide/case/v2/getCountByRegionOnCountryMap')
export const getRegionCoordinate = ajax().get('/superguide/regionCoordinate/find')

// 根据文章id查询关联的文章
export const findRelationArticles = ajax().get('/mcs/article/findRelationArticles')

// #region 查询大屏轨迹相关

// 查询客户旅程记录列表
export const getCustomerJourneyRecords = ajax().post('/superguide/bulletin/board/customerJourney/record/list')

// 分页查询客户的旅程记录行为列表
export const getCustomerJourneyBehaviors = ajax().post('/superguide/bulletin/board/customerJourney/behavior/page')

// #endregion

// ai问答（输入文本）
export const aiDialogueTextApi = ajax().post('/superaiagent/dialogue/text')

// 用户反馈
export const aiDialogueUsefulApi = ajax().post('/superaiagent/dialogue/user/feedback')
