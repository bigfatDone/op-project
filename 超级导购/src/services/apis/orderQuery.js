import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)

// 获取当前登录用户-数据权限范围
export const getUserScope = ajax().get('/crm/user/getUserScope')

// 分页查询订单
export const page = ajax().post('/mtdsretailouter/productionOrder/queryPage')

// 查看订单详情
export const detail = ajax().get('/mtdsretailouter/productionOrder/view')

// 获取订单的obj文件
export const getObjAttachment = ajax().get('/asp-deliver/open-api/v1/mtds-order/obj-attachment')

// 根据 关联订单ID 获取客户订单标准品明细列表
export const productQueryPage = ajax().get('/designordercenterapi/internal/customerOrderDetail/getCustomerOrderDetailStandardListByOrderId')

// 列表查询订单物流信息
export const orderLogisticsQueryList = ajax().post('/mtdsretailouter/orderLogistics/queryList')

// 根据条件分页查询订单进度记录
export const productionProgressQueryPage = ajax().post('/mtdsretailouter/productionProgress/queryPage')

// 查询服务单（多个）下的工厂订单
export const factoryOrderList = ajax().post('/mtdsretailouter/productionOrderQuery/selectProductionOrderByServiceOrderIds')

// 关联订单ID 获取客户订单明细附件列表
export const getCustomerOrderAttachmentList = ajax().get(
  '/designordercenterapi/internal/customerOrderDetail/getCustomerOrderDetailAttachmentListByOrderId'
)
