import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)

// CMS轮播图数据 - 白名单
export const getCmsInfoPage = ajax().get('/superguide/anonymous/getCmsInfoPage')
export const selectArticlePage = ajax().post('/mcs/article/selectArticlePage')

// 检测行为是否存在
export const getBehaviorExist = ajax().post('/superguide/behavior/exist')

// 获取cms数据
export const cmsQueryCommonInfoById = ajax().get('/cms/cms/info/queryCommonInfoById')
// 获取cms数据 - 白名单
export const getCmsQueryCommonInfoAnonymousById = ajax().post('/superguide/anonymous/queryCommonInfoById')
// 	检查是否弹窗 - 白名单
export const checkPopup = ajax().post('/superguide/anonymous/checkPopup')

// 检测用户是否有权限
export const cmsIsLookPermForInfo = ajax().get('/cms/cms/info/isLookPermForInfo')

// 获取上新数据接口
export const checkHasNewData = ajax().get('/superguide/case/v2/hasNewData')

// 操作记录-保存
export const saveOperation = ajax().post('/crm/operation/log/save')

// 操作记录-查询-是否存在
export const getOperation = ajax().get('/crm/operation/log/exist')

// cms获取分类栏目详情
export const getTreeByRootId = ajax().get('/cms/cms/infoCategory/getTreeByRootId')

// 是否展示【欧派营销支持】弹窗
export const showWxServiceNoPopup = ajax().get('/superguide/shouldshowwxserviceno')

// 扫码帮助
export const getCodeHlep = ajax().get('/superguide/anonymous/material/article/codeHlep')

// 购买软件相关
export const softwarePay = {
  existPay: ajax().get('/superguide/softwarePay/existPay'), // 是否付费/是申请还是开通
  queryPriceByOrgId: ajax().get('/superguide/softwarePay/queryPriceByOrgId'), // 申请开通
  apply: ajax().get('/superguide/softwarePay/apply'), // 获取软件价格
  open: ajax().post('/superguide/softwarePay/open'), // 立即开通
  getPayInvite: ajax().get('/superguide/softwarePay/getPayInvite'), // 获取邀请
  sendMobileCode: ajax().post('/superguide/softwarePay/sendMobileCode'), // 发送邀请开通验证码
  inviteOpen: ajax().post('/superguide/softwarePay/inviteOpen') // group邀请开通校验
}

// 校验用户是否可以抢红包
export const checkUserCanReceiveRedEnvelope = ajax().post('/sr-promotion-base/promotion/common/checkUserCanReceiveRedEnvelope')
// 用户抢红包
export const receiveRedEnvelope = ajax().post('/sr-promotion-base/promotion/common/receiveRedEnvelope')

// 获取首页上新状态
export const selectArticleActivityByModuleCode = ajax().post('/mcs/articleActivity/selectByModuleCode')
// 	查询首页上新弹窗封面图
export const selectArticleActivityCoverImage = ajax().get('/mcs/articleActivity/selectCoverImage')

// 	随机推荐词库
export const getSearchKeywordRecommend = ajax().get('/superaiagent/keyword/recommend/list')
