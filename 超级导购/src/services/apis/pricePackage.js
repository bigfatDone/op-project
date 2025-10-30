import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)
// 套餐-查询套餐详情
export const packagesQueryDetail = ajax().get('/superguide/packages/queryDetail/{packageId}')
// 产品-查询产品详情
export const getPackagesProductDetail = ajax().get('/superguide/packagesProduct/selectGoodsDetail')

// 方案-方案保存(保存草稿/正式)
export const packagesPlanSave = ajax().post('/superguide/packagesPlan/save')
// 方案-关联客户
export const packagesPlanBindCustomer = ajax().post('/superguide/packagesPlan/bindCustomer')

// --- 客户详情页面
// 方案-查询当前客户的套餐方案
export const selectPackagePlanPage = ajax().get('/superguide/packagesPlan/selectPackagePlanPage')

// --- 我的方案列表页面
// 方案-查询导购我的套餐方案列表
export const selectPackagePlanPageOnCurrentUser = ajax().get('/superguide/packagesPlan/selectPackagePlanPageOnCurrentUser')
// 方案-删除套餐方案
export const deletedPackagePlan = ajax().post('/superguide/packagesPlan/deletedPackagePlan')

// --- 购物车页面
// 方案-查询当前登录用户的方案加购详情(草稿)
export const queryPackagePlanDetailDraftOnCurrentUser = ajax().get('/superguide/packagesPlan/queryDraftOnCurrentUser')
// 方案-根据方案ID查询当前登录用户的方案详情
export const queryPackagePlanDetailById = ajax().get('/superguide/packagesPlan/queryDetail/{planId}')
// 方案-删除套餐方案中的产品
export const deletedPackagePlanInGoods = ajax().post('/superguide/packagesPlan/deletedPackagePlanInGoods')
// 	方案-方案详情编辑(编辑特殊对象如：名品/好礼)
export const editPackagePlanInGoodsById = ajax().post('/superguide/packagesPlan/detail/edit')

// 		查询对比套餐列表
export const listQuotationPackage = ajax().get('/superguide/quotationPackage/listQuotationPackage')
// 	查询智能套餐入口列表
export const listPortal = ajax().get('/superguide/quotationPackage/listPortal')
// 	保存需求
export const quotationDemandSave = ajax().post('/superguide/quotationDemand/save')
// 	查询需求信息-通过方案ID
export const quotationDemandGetInfo = ajax().get('/superguide/quotationDemand/getInfo/{planId}')
// 	查询全案套餐预算报价初始化数据
export const quotationDemandGetInitInfo = ajax().get('/superguide/quotationDemand/getInitInfo')
// 	保存报价方案
export const quotationPlanSave = ajax().post('/superguide/quotationPlan/save')
// 关联客户
export const quotationPlanBindCustomer = ajax().post('/superguide/quotationPlan/bindCustomer')
// 	删除报价方案
export const quotationPlanDelete = ajax().delete('/superguide/quotationPlan/delete?id={id}')
// 	我的报价方案（分页）
export const quotationPlanPageMine = ajax().post('/superguide/quotationPlan/pageMine')
// 	报价方案列表（分页）
export const quotationPlanPage = ajax().post('/superguide/quotationPlan/page')
// 	更新报价方案
export const quotationPlanUpdate = ajax().post('/superguide/quotationPlan/update')
// 		查询报价方案信息
export const quotationPlanById = ajax().get('/superguide/quotationPlan/{id}')
// 	实时生成计算客户需求-套餐参数明细对比
export const generateDemandCompare = ajax().post('/superguide/quotationCompare/generateDemandCompare')
// 	获取报价方案套餐对比信息
export const listByPlanId = ajax().post('/superguide/quotationCompare/listByPlanId')
// 	查询需求套餐对比明细总价格（超出套餐价+套餐价）
export const getDemandComparePrice = ajax().post('/superguide/quotationCompare/getDemandComparePrice')
// 	保存需求（客户需求）
export const quotationBudgetDemandSave = ajax().post('/superguide/quotationBudgetDemand/save')
// 	查询需求信息-通过方案ID
export const quotationBudgetDemandByPlanId = ajax().get('/superguide/quotationBudgetDemand/getInfo/{planId}')

// 自定义套餐

// 分页查询套餐模板
export const getCustomPackageList = ajax().post('/crm/customPackage/selectPage')
// 获取套餐模板
export const getCustomPackageDetail = ajax().get('/crm/customPackage/detail')
// 保存套餐方案
export const customPackageSave = ajax().post('/crm/customPackageInstance/save')
// 删除套餐方案
export const customPackageDelete = ajax()
  .delete('/crm/customPackageInstance/delete')
  .setHeaders({ 'content-type': 'application/x-www-form-urlencoded' })
// 保存方案关联关系
export const customPackageSaveRelation = ajax().post('/crm/customPackageInstance/saveRelation')
// 分页查询套餐方案列表
export const customPackageList = ajax().post('/crm/customPackageInstance/selectPage')
// 获取套餐方案详情
export const getCustomPackageInstanceDetail = ajax().get('/crm/customPackageInstance/detail')
// 查询关联的方案列表 By 客户ID
export const getCustomPackageListByCustomerId = ajax().get('/crm/customPackageInstance/getByCustomerId')
// 	获取自定义页面内容
export const getCustomPageInfo = ajax().post('/crm/customPage/getInfo')
// 	获取自定义页面列表
export const getCustomPageList = ajax().post('/crm/customPage/selectPage')
