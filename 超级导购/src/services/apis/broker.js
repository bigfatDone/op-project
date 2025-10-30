import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)

// 商场-合作中介列表(分页)
export const brokerMarketPage = ajax().post('/broker/broker/org/brokerMarketPage')
// 查看 合作详情
export const getBrokerDetail = ajax().get('/broker/broker/{brokerId}/detail')
// 企业统计信息
export const companyStatistics = ajax().get('/broker/company/countStatistics')
// 企业中介列表统计数据
export const pageStatistics = ajax().post('/broker/company/broker/pageStatistics')
// 中介统计信息
export const brokerStatistics = ajax().get('/broker/broker/countStatistics')
// 商场 - 取消合作
export const cancelCooperation = ajax().post('/broker/broker/org/cancelCooperation')
// 商场 - 处理取消申请
export const handleCancel = ajax().post('/broker/broker/org/handleCancel')
// 待办 - 分页查询当前登录人的代办信息
export const getBrokerTodoPage = ajax().post('/broker/todo/page')
// 待办 - 已读代办
export const todoRead = ajax().post('/broker/todo/read')
// 带单 - 查询分页
export const getBringOrerPage = ajax().post('/broker/customer/pageForOrg')
export const getCommissionConfigListInfo = ajax().get('/broker/commission/config/list/info')
// 查询结算配置列表通过带单客户ID
export const getCommissionConfigListByCustomerId = ajax().get('/broker/commission/config/listByCustomerId')
export const getCommissionConfigListByCustomerIdInfo = ajax().get('/broker/commission/config/listByCustomerId/info')
// 分页查询佣金规则列表
export const getCommissionConfigPage = ajax().post('/broker/commission/config/page')
// 查询佣金配置详情
export const getCommissionConfigInfo = ajax().get('/broker/commission/config/info')
// 申请佣金结算
export const applySettlementBatch = ajax().post('/broker/customer/settle/apply/saveBatch')
// 配置佣金
export const saveBatchCommissionConfig = ajax().post('/broker/commission/config/saveBatch')
// 商场接收客户
export const receiveBringOrderCustomer = ajax().post('/broker/customer/org/receiveCustomer')
// 带单同步CRM建档
export const createCrmCustomerByBroker = ajax().post('/broker/customer/createCrmCustomer')
// 商场驳回客户
export const rejectBringOrderCustomer = ajax().post('/broker/customer/org/rejectCustomer')
// 商场分配客户
export const allocateOrderCustomer = ajax().post('/broker/customer/org/allocateCustomer')
// 查询客户详情
export const getBrokerCustomerInfo = ajax().get('/broker/customer/info')
// 查询客户结算列表（待结算）
export const getCustomerSettleListByCustomerId = ajax().get('/broker/customer/settle/listByCustomerId')
// 查询客户结算列表（待确认/已结算）
export const getCustomerSettleApplyListByCustomerId = ajax().get('/broker/customer/settle/apply/listByCustomerId')
// 商场确认佣金结算申请
export const confirmCustomerSettleApply = ajax().post('/broker/customer/settle/apply/confirm')
// 获取带单客户关联服务号下的任务列表
export const getBrokerOrderNodeTaskList = ajax().get('/broker/customer/getOrderNodeTaskList')
// 商场 - 佣金统计信息
export const getBrokerCommissionStatistics = ajax().post('/broker/org/commissionStatistics')
// 佣金统计信息 - 分页查询客户结算（待确认/已结算）列表-商场端
export const getCommissionSettleApplyPage = ajax().get('/broker/customer/settle/apply/pageByOrgId')
// 分页查询中介的佣金结算信息-一般用于查待结算pageByOrg
export const getCommissionSettlePageByOrg = ajax().post('/broker/customer/settle/pageByOrg')
// 分页查询客户结算（待确认/已结算）列表pageByOrg
export const getBrokerCustomerCommissionSettleApplyPage = ajax().get('/broker/customer/settle/apply/pageByOrgId')
// 获取商场组织信息
export const getBrokerOrgInfo = ajax().get('/broker/org/{orgId}')
// 佣金模板列表（分页）
export const getCommissionTempPage = ajax().post('/broker/commission/temp/page')
// 分页查询当前商场的合作企业列表
export const getCompanyPage = ajax().post('/broker/company/page')
// 查询当前商场的合作企业列表
export const getCompanyList = ajax().post('/broker/company/list')
// 查询企业中介个人详情
export const companyBrokerInfo = ajax().get('/broker/company/broker/info')
// 查询信息
export const getAssociationInfo = ajax().get('/broker/commission/association/info')
// 根据企业ID/部门ID/个人ID 查询佣金比例（包含商场人员备注等信息）
export const getCommissionNodeRatioInfo = ajax().get('/broker/commission/association/getCommissionNodeRatio/info')
// 新增/修改佣金模板
export const saveCommissionTempInfo = ajax().post('/broker/commission/temp/save')
// 佣金模板详情
export const getCommissionTempInfo = ajax().get('/broker/commission/temp/{id}')
// 删除佣金模板
export const deleteCommissionTemp = ajax().delete('/broker/commission/temp/{id}')
// 分享佣金模板
export const getTempShareId = ajax().get('/broker/commission/temp/{id}/share')
// 查询客户的操作记录
export const getBrokerCustomerBehavior = ajax().get('/broker/customer/behavior/{customerId}')
// 会员小程序自定义客户确认弹窗接口
// 列表查询
export const confirmConfigList = ajax().post('/broker/page/config/list')
// 详情
export const confirmConfigInfo = ajax().get('/broker/page/config/info')
// 保存/修改
export const confirmConfigSave = ajax().post('/broker/page/config/save')
export const confirmConfigUpdate = ajax().post('/broker/page/config/update')
// 企业/部门/个人 新增/修改佣金比例(不含模板佣金修改)
export const commissionUpdate = ajax().post('/broker/commission/association/update')
// 删除
export const confirmConfigDelete = ajax().post('/broker/page/config/delete')
export const confirmConfigSetDefault = ajax().post('/broker/page/config/setDefault')

// 自定义配置
export const getFieldsConfigInfo = ajax().get('/broker/customer/fields/config/info')
export const getFieldsConfigList = ajax().get('/broker/customer/fields/config/list')
export const saveFieldsConfig = ajax().post('/broker/customer/fields/config/save')
export const updateFieldsConfig = ajax().post('/broker/customer/fields/config/update')
export const getFConfigCustomerInfo = ajax().get('/broker/customer/fields/config/getByOrgId')

// 获取潜客详情
export const getPotentialDetail = ajax().get('/broker/potential/{id}')
// 更新客户报备
export const updateCustomerReport = ajax().post('/broker/customer/update')
// 导出列表-商场端
export const exportCustomerByOrg = ajax().post('/broker/customer/exportByOrg')
// 导出列表-商场端
export const exportCooperateByOrg = ajax().post('/broker/broker/exportByOrg')
// 保存装修合同金额
export const saveContractDecorateAmount = ajax().post('/broker/customer/saveContractDecorateAmount')
// 保存定制合同金额
export const saveContractCustomAmount = ajax().post('/broker/customer/saveContractCustomAmount')
// 客户号码解密
export const brokerTelDecrypt = ajax().get('/broker/customer/tel/decrypt')
// 商场-删除合作个人
export const deleteBroker = ajax().post('/broker/broker/org/deleteBroker')
// 商场-删除带单客户
export const deleteCustomer = ajax().post('/broker/customer/org/deleteCustomer')
// 商场-失效带单客户
export const invalidCustomer = ajax().post('/broker/customer/org/invalidCustomer')

// 企业中介列表
export const companyBrokerPage = ajax().post('/broker/company/broker/page')

/**
 * 商场介绍 - 新增商场介绍
 *   POST /market/intro/save
 *   接口ID：310689346
 *   接口地址：https://app.apifox.com/link/project/6037383/apis/api-310689346
 * */
export const brokerMarketIntroSave = ajax().post('/broker/market/intro/save')

/**
 * 商场介绍 - 分页查询
 *   GET /market/intro/page
 *   接口ID：310689344
 *   接口地址：https://app.apifox.com/link/project/6037383/apis/api-310689344
 * */
export const brokerMarketIntroPage = ajax().post('/broker/market/intro/page')

/**
 * 商场介绍 - 查询详情信息
 *   GET /market/intro/info
 *   接口ID：310689343
 *   接口地址：https://app.apifox.com/link/project/6037383/apis/api-310689343
 * */
export const brokerMarketIntroInfo = ajax().get('/broker/market/intro/info')

/**
 * 商场介绍 - 更新
 *   POST /market/intro/update
 *   接口ID：310689347
 *   接口地址：https://app.apifox.com/link/project/6037383/apis/api-310689347
 * */
export const brokerMarketIntroUpdate = ajax().post('/broker/market/intro/update')

// 客户订阅消息开关
export const handlewechatMsgToggle = ajax().post('/broker/customer/wechatMsgToggle')
// 修改企业与商场的合作状态
export const updateCooperation = ajax().post('/broker//company/org/company/updateCooperation')
// 商场-修改个人身份中介的商场邀请人
export const changeBrokerInviterForOrg = ajax().post('/broker/broker/changeBrokerInviterForOrg')

/**
 * 客户看板 数据概括
 * POST /report/customerDataSummarize
 * 接口ID：315279425
 * 接口地址：https://app.apifox.com/link/project/6037383/apis/api-315279425
 * */
export const customerDataSummarize = ajax().post('/broker/report/customerDataSummarize')
/**
 * 客户转化看板
 * POST /report/customerTransform
 * 接口ID：315279426
 * 接口地址：https://app.apifox.com/link/project/6037383/apis/api-315279426
 */
export const customerTransform = ajax().post('/broker/report/customerTransform')
/**
 * 龙虎榜门店排名
 * POST /report/storeRanking
 * 接口ID：315279427
 * 接口地址：https://app.apifox.com/link/project/6037383/apis/api-315279427
 */
export const storeRanking = ajax().post('/broker/report/storeRanking')
/**
 * 龙虎榜导购排名
 * POST /report/shoppingGuideRanking
 * 接口ID：315279428
 * 接口地址：https://app.apifox.com/link/project/6037383/apis/api-315279428
 */
export const shoppingGuideRanking = ajax().post('/broker/report/shoppingGuideRanking')
/**
 * 龙虎榜中介排名
 * POST /report/brokerRanking
 * 接口ID：315279429
 * 接口地址：https://app.apifox.com/link/project/6037383/apis/api-315279429
 */
export const brokerRanking = ajax().post('/broker/report/brokerRanking')

/**
 * 分页查询模板
 *   POST /commission/association/temp/page
 *   接口ID：325141343
 *   接口地址：https://app.apifox.com/link/project/6037383/apis/api-325141343
 */
export const commissionAssociationTempPage = ajax().post('/broker/commission/association/temp/page')

/**
 * 查询信息
 *   GET /commission/association/info
 *   接口ID：299104586
 *   接口地址：https://app.apifox.com/link/project/6037383/apis/api-299104586
 */
export const commissionAssociationInfo = ajax().get('/broker/commission/association/info')

/**
 * 企业佣金修改模板
 *   POST /commission/association/temp/update
 *   接口ID：325141344
 *   接口地址：https://app.apifox.com/link/project/6037383/apis/api-325141344
 */
export const commissionAssociationTempUpdate = ajax().post('/broker/commission/association/temp/update')

/**
 * 新增
 *   POST /commission/association/save
 *   接口ID：299104588
 *   接口地址：https://app.apifox.com/link/project/6037383/apis/api-299104588
 */
export const commissionAssociationSave = ajax().post('/broker/commission/association/save')

/**
 * 删除
 *   POST /commission/association/temp/delete
 *   接口ID：325673557
 *   接口地址：https://app.apifox.com/link/project/6037383/apis/api-325673557
 */
export const commissionAssociationTempDelete = ajax().post('/broker/commission/association/temp/delete')

/**
 * 根据商场id查询列表
 *   GET /org/param/list
 *   接口ID：331280472
 *   接口地址：https://app.apifox.com/project/6037383/apis/api-331280471
 */
export const getAllSwitchList = ajax().get('/broker/org/param/org/list')

/**
 * 根据商场id查询佣金触发节点关联MTDS的开关
 *   GET /org/param/getEnableByType
 *   接口ID：331280472
 *   接口地址：https://app.apifox.com/project/6037383/apis/api-331280472
 */
export const getCommissionSwitch = ajax().get('/broker/org/param/getEnableByType')

/**
 * 佣金触发节点关联MTDS的开关新增
 *   POST /org/param/save
 *   接口ID：331280473
 *   接口地址：https://app.apifox.com/project/6037383/apis/api-331280473
 */
export const saveCommissionSwitch = ajax().post('/broker/org/param/save')

/**
 * 新增
 * POST /customer/order/node/save
 * 接口ID：331322323
 * 接口地址：https://app.apifox.com/link/project/6037383/apis/api-331322323
 */
export const orderNodeSave = ajax().post('/broker/customer/order/node/save')

/**
 * 客户数据统计
 */
export const getStatistics = ajax().post(`/broker/index/statistics`)

/**
 * 获取商场等级规则
 * GET /level/rule/selectByOrg
 * 接口ID：343890808
 * 接口地址：https://app.apifox.com/link/project/6037383/apis/api-343890808
 */
export const levelSelectByOrg = ajax().get('/broker/level/rule/selectByOrg')

/**
 * 保存/修改等级规则
 * POST /level/rule/save
 * 接口ID：343890807
 * 接口地址：https://app.apifox.com/link/project/6037383/apis/api-343890807
 */
export const levelRuleSave = ajax().post(`/broker/level/rule/save`)

/**
 * 保存商场预算配置
 * POST /quotationConfig/save
 * 接口ID：342509516
 * 接口地址：https://app.apifox.com/link/project/6037383/apis/api-342509516
 */
export const quotationConfigSave = ajax().post(`/broker/quotationConfig/save`)

/**
 * 查询商场预算单价配置
 * GET /quotationConfig/getByOrgId
 * 接口ID：342509515
 * 接口地址：https://app.apifox.com/link/project/6037383/apis/api-342509515
 */
export const getQuotationConfig = ajax().get('/broker/quotationConfig/getByOrgId')
