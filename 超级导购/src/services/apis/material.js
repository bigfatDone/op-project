import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)

// ----素材库----（好物用同样的接口）

// 文章分页查询
export const materialArticlePage = ajax().post('/superguide/material/article/page')

// 文章详情查询
export const materialArticleDetail = ajax().get('/superguide/material/article/detail/{categoryId}/{articleId}')

// 多规格数据查询
export const listSpecificationById = ajax().get('/mcs/productArticle/listSpecificationById')
export const getCommodityDetail = ajax().get('/mcs/productArticle/{id}/getCommodityDetail')

// 文章详情查询2
export const getArticleInfoByArticleId = ajax().get('/superguide/material/article/info/{articleId}')

// 获取文章详情list
export const getArticleInfoList = ajax().post('/superguide/material/article/info/list')

// 获取案例详情list
export const getCaseInfoList = ajax().post('/superguide/case/v2/list')

// 文章详情分页查询
export const getArticleDetailPage = ajax().post('/superguide/material/article/detailPage')

// 查询文章的目录路径
export const selectArticleCatalogPath = ajax().get('/mcs/article/selectArticleCatalogPath')

// 	淘汰品一级目录
export const getObsoleteProductClassify1 = ajax().get('/superguide/manual/getObsoleteProductClassify1')

// 获取二级目录
export const getClassify2 = ajax().post('/superguide/manual/getClassify2')

// 素材库 --重构--

// 根据ID查询多个类目
export const materialCategoryDetails = ajax().get('/superguide/material/category/details')

// 厨房功能件类目树查询
export const kitchengadgetcategory = ajax().get('/superguide/material/category/kitchengadgetcategory')

// ----沟通技巧----（话术库）

// 话术类别-需要根据dict获取

// 话术列表
export const selectSalesLanguagePage = ajax().get('/superguide/salesLanguage/selectSalesLanguagePage')

// 话术详情
export const selectSalesLanguageInfo = ajax().get('/superguide/salesLanguage/selectSalesLanguageInfo')

// 保存话术
export const saveSalesLanguage = ajax().post('/superguide/salesLanguage/saveSalesLanguage')

// 变更导购话术是否收藏、是否置顶
export const updateSalesLanguageView = ajax().post('/superguide/salesLanguage/updateSalesLanguageView')

// 用户行为统计-话术库操作统计
export const salesLanguageCountAction = ajax().post('/superguide/salesLanguage/countAction')

// 删除话术-导购工具中只能删除个人话术
export const deleteSalesLanguage = ajax().post('/superguide/salesLanguage/deleteSalesLanguage')

// 获取企业微信关联的小程序列表
export const listCorpRelaMiniApp = ajax().get('/appcenter/wx/cp/listCorpRelaMiniApp')

// 获取分类
export const productCategory = ajax().get('/superguide/material/category/detail/{categoryId}')

// 获取商品的图文描述html
export const getCmsInfo = ajax().get('/cms/anonymous/cms/info/findCmsInfoById')

// 获取配置项
export const priceConfig = ajax().get('/superguide/cfg/item')
// 保存配置项
export const savePriceConfig = ajax().patch('/superguide/cfg')

// 上新文章列表
export const getArticleActivityListById = ajax().get('/mcs/articleActivity/detail/{articleActivityId}')
