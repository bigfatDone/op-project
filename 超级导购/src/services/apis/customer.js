import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)

// 根据条件拉取活动列表 适用于报名活动查询
export const activityListByCondition = ajax().post('/ma/orderActivityApi/listByCondition')

// 获取当前登录用户-数据权限范围
export const getUserScope = ajax().get('/crm/user/getUserScope')

// 获取字典层级列表
export const getDictHierarchyCacheList = ajax().get('/mtdsbase/internal/dictHierarchy/getDictHierarchyCacheList')

// 新增/修改-保存跟进记录
export const saveServiceFollowup = ajax().post('/crm/serviceFollowup/saveFollowup')

// 潜客分页查询
export const potentialPage = ajax().post('/crm/potentialCustomer/page')

// 视频号列表
export const videochannel = ajax().get('/superguide/videochannel/all')

// 客户列表分页查询
export const serviceNoPage = ajax().post('/crm/customer/selectPage')

// 服务号-基本信息
export const selectCustomerService = ajax().get('/crm/customer/selectCustomerService')
// 根据服务号id查询服务单列表
export const serviceOrderList = ajax().get('/crm/order/page')
// 查询服务号下的服务单分配情况
export const assignInfoByService = ajax().get('/crm/order/assignInfo/byCustomer/{customerId}')
// 检查门店流程(分配设计狮)
export const checkShopWorkflow = ajax().post('/crm/workflow/checkShopWorkflow')
// 批量分配设计师
export const submitDesigner = ajax().post('/crm/order/submitDesigner/batch')
// 查询客户标签（包括潜客）
export const findLabelList = ajax().get('/crm/customerLabel/findLabelList')
// 互动轨迹列表
export const interactiveTrackList = ajax().post('/behaviorcenter/behavior/trace/pageCriteriaQuery')
// 互动轨迹列表（新）
export const followupTrackList = ajax().get('/broker/customer/followup/list')
// 新增进轨迹数据
export const saveFollowupTrack = ajax().post('/broker/customer/followup/save')
// 互动轨迹详情-客户收藏列表。
export const getCustomerCollectionList = ajax().get('/personalcenter/favorite/page')
// 根据客户点赞、收藏数据 得到本地楼盘标签
export const getFloorByCollectData = ajax().get('/superguide/floor/getFloorByCollectData')
// 查询服务单关联报备信息
export const selectOrderReportPage = ajax().get('/crm/order/selectOrderReportPage')
// 服务号-查询房屋需求信息
export const selectServiceHouse = ajax().get('/crm/serviceHouse/selectServiceHouse')
// 查询服务号关联的 设计方案分页列表
export const getDesignScheme = ajax().get('/crmapi/internal/design/scheme/page')
export const deleteDesignScheme = ajax().post('/crmapi/internal/design/scheme/delete')
export const editDesignScheme = ajax().post('/crmapi/internal/design/scheme/update')
// 分页查询量尺记录
export const measurePageList = ajax().post('/superguide/measureGauge/pageByCustomer')
// 根据服务号判断是否还有没有分配设计师的订单
export const hasNoDesignerOrder = ajax().get('/crm/service/hasNoDesignerOrder')
// 服务号-申请列表
export const findApplyListForServiceId = ajax().get('/crm/apply/findApplyListForServiceId')
// 申请审批进度-删除申请
export const deleteApplyStatus = ajax().get('/crm/apply/delete')
// 申请审批进度-撤回申请
export const recallApplyStatus = ajax().post('/crm/apply/recall')
// 服务单补单
export const supplementOrder = ajax().post('/crm/order/supplementOrder')

// 服务号-跟进记录列表（跟进页面的历史：包含服务号、潜客、报备的）
export const getServiceFollowup = ajax().get('/crm/serviceFollowup/getServiceFollowup') // 导购、业务员
export const getBusinessFollowup = ajax().post('/customerabutment/crmOrder/selectFollowup') // 商场客服

export const getPointsActivityRecordPage = ajax().post('/pointscenter/pointsActivity/getPointsActivityRecordPage') // 服务号-专属福利（积分活动中奖记录分页列表）
export const getMallCustomerOrdersRecordPage = ajax().post('/mtdsmall/open-api/v1/order/customerPage') // 服务号-会员中心积分商城的订单列表
// 服务号-优惠宝活动订单列表
export const getCustomerOrderListByCustomer = ajax().post('/sr-promotion/app/promotion/order/info/getCustomerOrderListByCustomer')
export const getOrderInfoById = ajax().get(`/sr-promotion/app/promotion/order/info/getOrderInfoById`)

// 服务号-送货安装
export const deliveryDispatch = ajax().get('/crm/install/deliveryDispatch') // 获取送货进度
export const deliveryImage = ajax().get('/crm/install/deliveryImage') // 获取送货图片
export const installDispatch = ajax().get('/crm/install/installDispatch') // 获取安装进度
export const installImage = ajax().get('/crm/install/installImage') // 获取安装图片

export const originateValidate = ajax().post('/customerabutment/grabOrder/originateValidate') // 跨商场校验

// 获取当前客户第一个绑定的潜客
export const getPotentialCustomerBind = ajax().get('/crm/potentialCustomer/getBound')
// 企业微信客户标签查询
export const findLabelListWxcp = ajax().get('/cfs/wxcp/labels')
// 获取电商订单详情
export const selectCrmByServiceId = ajax().post('/customerabutment/crmOrder/selectCrmByServiceId')

// 查询服务单的基本信息
export const orderSimpleInfo = ajax().get('/crm/order/orderSimpleInfo')
// 服务单-合同签订数据
export const contractSignInfo = ajax().get('/crm/orderContractSign/orderId/{orderId}')
// 获取子品类、订单性质
export const contractCategory = ajax().post('/mtdsretail/linkage/contractCategory')

export const autoFollowup = ajax().post('/crm/serviceFollowup/autoFollowup') // 自动跟进(前端埋点) tel：打电话;wx：发微信消息;sms：发短信
export const checkRecordIsExist = ajax().get('/customercenter/customer/source/checkRecordIsExist') // 客户渠道登记记录校验是否存在
export const saveMtdsCustomerFollowUp = ajax().post('/wechat-promotion/customerFollowUp/saveMtdsCustomerFollowUp') // 消费者项目组-跟进记录表
export const saveMtdsCustomerFollowUp2 = ajax().post('/fission-service/customerFollowUp/saveMtdsCustomerFollowUp') // 消费者项目组-跟进记录表
export const saveServiceActionLog = ajax().post('/crm/service/saveServiceActionLog') // 客户列表-点击手机短信时新增员工操作记录

export const serviceNoReadSave = ajax().post('/crm/common/read/save') // 客户列表-保存已读状态
export const selectNewCustomerCount = ajax().get('/crm/home/selectNewCustomerCount') // 查询新增客户数据统计接口
export const getNewCustomerCount = ajax().post('/crm/customer/selectNewCustomerCount') // 查询新增新客户数据统计接口
export const getNewPotentialCustomerCount = ajax().post('/crm/potentialCustomer/selectNewCustomerCount') // 查询新增潜客客户数据统计接口
export const reportReadSave = ajax().post('/crm/common/read/save') // 报备列表-保存已读状态

export const getDictHierarchyCacheChildrenListByTypeAndComposeValues = ajax().get(
  '/mtdsbase/internal/dictHierarchy/getDictHierarchyCacheChildrenListByTypeAndComposeValues'
) // 获取客户来源渠道

// 获取客户来源渠道
export const getDictHierarchyCacheByTypeAndComposeValues = ajax().get(
  '/mtdsbase/internal/dictHierarchy/getDictHierarchyCacheByTypeAndComposeValues'
)

// 获取商场白名单
export const checkWhitelist = ajax().get('/mtdsbase/internal/whitelist/checkWhitelistByBusinessTypeAndBusinessId')

// 根据业务类型获取所有白名单配置code
export const getWhitelistCode = ajax().get('/mtdsbase/internal/whitelist/getWhitelistFilterCodeByBusinessType')

export const handbagProjectPage = ajax().get('/reportcenter/projectBag/selectProjectPage') //  拎包项目

export const pageUnboundList = ajax().post('/asp-project/open-api/v1/proj/page-unbound') // 装管家项目列表

export const customerVerifyPhone = ajax().get('/crm/customer/v2/customerVerify') // 装管家项目列表

export const getDepartmentById = ajax().get('/ucenterapi/internal/department/getDepartmentById') // 装管家项目列表

export const thirdRefererList = ajax().get('/crm/thirdReferer/page') // 第三方推荐列表

export const oldIntroduceCustomerList = ajax().get('/crm/customer/selectList') //老介新列表

export const findValidActivity = ajax().post('/crm/activity/findValidActivity') //老介新列表

export const createCustomerService = ajax().post('/crm/customer/createCustomerService') //新增建档
export const updateCustomerService = ajax().post('/crm/customer/updateCustomerService') //保存服务号

export const reportPage = ajax().get('/crm/report/page') //业务员报备列表
export const reportInfo = ajax().get('/crm/report/detailReport') // 业务员报备详细信息
export const deleteReport = ajax().post('/crm/report/deleteReport') //删除报备
export const reportTelVerify = ajax().get('/crm/report/reportVerify') // 校验报备手机号
export const createReport = ajax().post('/crm/report/createReport') // 新增报备
export const updateReport = ajax().post('/crm/report/updateReport') // 编辑报备
export const reportSales = ajax().post('/crm/report/reportSales') // 业务员报备

export const createThird = ajax().post('/crm/thirdReferer/create') // 新建第三方推荐人

export const createGroupInfoByserveId = ajax().get('/crm/wxcpGroup/createGroupInfo') //获取相关客户群信息（根据客户/潜客）
export const sendCreateGroupInfo = ajax().post('/crm/wxcpGroup/sendCreateGroupInfo?bizId={bizId}') //发送创建客户群消息

// 潜客相关内容
export const potentialCustomerDetail = ajax().get('/crm/potentialCustomer/detail') // 查询潜客基本信息
export const identityDetail = ajax().get('/customercenter/identityDetail') // 根据身份identityId转customerId
export const potentialCustomerDelete = ajax().post('/crm/potentialCustomer/delete') // 删除潜客
export const potentialUnbind = ajax().post('/crm/potentialCustomer/unbind') // 解绑
export const potentialCustomerBind = ajax().post('/crm/potentialCustomer/bind') // 关联客户
export const potentialCustomerExpandInfo = ajax().get('/crm/potentialCustomer/expandInfo') // 获取潜客拓展信息(建档时的信息)
export const getListBound = ajax().get('/crm/potentialCustomer/listBound') // 查询已关联潜客
export const getUserPoints = ajax().get('/pointscenter/points/getUserPoints') // 根据用户id 查询个人积分信息

// 服务单批量失单
export const batchLoseOrder = ajax().post('/crm/order/batchLoseOrder') //服务单批量失单
export const invalidService = ajax().post('/crm/service/invalid') // 失效/批量失效
export const deletePotentialCustomer = ajax().post('/crm/potentialCustomer/delete') // 删除潜客
export const inherit = ajax().post('/crm/potentialCustomer/inherit') // 潜客继承
export const pageInheritedFriend = ajax().get('/crm/potentialCustomer/pageInheritedFriend') // 待选择绑定客户

export const getContractSignOrder = ajax().get('/crm/service/getContractSignOrder') // 	查询服务单-合同签订待办人为当前登录人的服务单

export const getAccessInstanceTask = ajax().get('/crm/instanceTask/tasks') // 	查询任务列表-合同签订待办人为当前登录人的任务列表

export const sendContractConfirmSms = ajax().post('/crm/orderContractSign/sendContractConfirmSms') // 	合同验证码补发短信
export const checkContractVerificationCode = ajax().post('/crm/orderContractSign/checkContractVerificationCode') // 	合同验证码确认

// 查询服务单合同确认信息
export const getContractConfirmInfo = ajax().get('/crm/orderContractSign/getContractConfirmInfo/{orderId}')

export const getMeasureDictList = ajax().get('/crm/measureEcommerce/getDictList') // 	查询量尺配置字典
// 	查询服务号下已完成量尺锁客的服务单【最新一条】
export const getSubmittedOrderMeasure = ajax().get('/crm/measureEcommerce/getSubmittedOrderMeasure/{serviceId}')
export const getMeasureDraft = ajax().get('/crm/measureEcommerce/queryDraft') //查询量尺草稿信息
export const saveMeasure = ajax().post('/crm/measureEcommerce/save') // 保存量尺信息
// 查询服务号下的可办理量尺的服务单列表
export const getOrderMeasureRelationList = ajax().get('/crm/measureEcommerce/getOrderMeasureRelationList/{serviceId}')
// 查询服务号下的已提交但未办理量尺的服务单列表
export const getMeasureTodoList = ajax().get('/crm/measureEcommerce/getTodoList/{serviceId}')
export const getCheckEnable = ajax().post('/crm/service/checkEnable') //	根据服务号判断是否可派尺、量尺、办理合同

// 查询潜在客户关联关系
export const getPotentialCustomerRelation = ajax().get('/crm/potentialCustomer/getPotentialCustomerRelation')

// 一键已读客户
export const readAllCustomer = ajax().post('/crm/customer/readAll')
// 一键已读潜客
export const readAllPotentialCustomer = ajax().post('/crm/potentialCustomer/readAll')

// 服务单批量修改设计师
export const multiUpdateOrder = ajax().put('/crm/order/multiUpdateOrder')
// 批量修改服务号
export const batchUpdate = ajax().post('/crm/service/batchUpdate')
// 批量删除业务员
export const batchDeleteReportUser = ajax().post('/crm/report/batchDeleteReportUser')
// 查询服务单关联业务员信息
export const selectOrderReportRelationList = ajax().get('/crm/report/selectOrderReportRelationList')
// 校验业务员和客户号码是否匹配
export const reportRelationVerify = ajax().get('/crm/report/reportRelationVerify')
// 批量修改业务员
export const updateReportRelation = ajax().post('/crm/report/updateReportRelation')
// 批量修改业务员
export const batchUpdateReportRelation = ajax().post('/crm/report/batchUpdateReportRelation')

// ----- 电商核销 Start -----
// 电商核销列表
export const getECommercePage = ajax().post('/crm/purchaseOrder/page')
// 拍付订单详情
export const getECommerceDetail = ajax().get('/crm/purchaseOrder/{id}')
// 拍付订单 & 服务单列表
export const getECommerceServiceOrderList = ajax().get('/crm/purchaseOrder/serviceOrderList')
// 拍付订单 & 核销提交
export const saveVerification = ajax().post('/crm/purchaseOrder/verification')
// ----- 电商核销 End ----

// 根据服务号判断可选择的执行流程
export const startWorkflowList = ajax().post('/crm/service/startWorkflowList')

// 获取是否有新消息标识
export const haveNewMsg = ajax().get('/cfs/im/msg/haveNewMsg')
// 取消新消息标识
export const readNewMsg = ajax().post('/cfs/im/msg/readNewMsg')

// 查询分页-查询小区列表
export const getCommunityPage = ajax().get('/crm/community/page')
// 查询分页-assp点将列表
export const djBaseInfoQuery = ajax().post('/crm/assp-portal/djApplyBase/djBaseInfoQuery')

// 查询是否传单
export const productionOrderQueryQueryList = ajax().post('/mtdsretailouter/productionOrderQuery/queryList')

// 抢单池
// 抢单池列表
export const getPoolPage = ajax().get('/crm/service-slack/pool/page')
// 抢单
export const poolGain = ajax().post('/crm/service-slack/pool/gain')
// 分配客户
export const poolAssign = ajax().post('/crm/service-slack/pool/assign')
// 失效
export const poolInvalid = ajax().post('/crm/service-slack/pool/invalid')
// 抢单池数量统计
export const poolStatistics = ajax().get('/crm/service-slack/pool/statistics')
// 获取抢单记录
export const poolLog = ajax().get('/crm/service-slack/pool/{serviceId}/log')
// 编辑客户地址
export const updateCustomerAddress = ajax().post('/crm/customer/updateCustomerAddress')
// 客户号码解密
export const crmTelDecrypt = ajax().get('/crm/customer/tel/decrypt')

// 动态跟进
// 分页列表
export const updatesFollowupSelectPage = ajax().get('/crm/customer/followup/selectPage')
// 保存
export const updatesFollowupSave = ajax().post('/crm/customer/followup/save')
// 修改
export const updatesFollowupEdit = ajax().post('/crm/customer/followup/edit')
// 删除
export const updatesFollowupDelete = ajax().post('/crm/customer/followup/delete')
// 详情
export const updatesFollowupSelectInfo = ajax().get('/crm/customer/followup/selectInfo')

// 更新进店状态
export const updateServiceArriveStatus = ajax().post('/crm/service/updateArriveStatus')
// 查询有收款的品类
export const selectCategoryAmount = ajax().get('/crm/customer/followup/selectCategoryAmount')
