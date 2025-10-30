import type { ListData } from '@oppein-component-plus/services'
import { AjaxConfig, request } from '@oppein-component-plus/services'
import { cloneDeep } from 'lodash-es'

const ajax = () => new AjaxConfig()

export interface ProductionOrderQuery {
  pageNo: number
  pageSize: number
  productionOrderContractNo?: string
  leftMatchProductionOrderContractNo?: string
  customerTel?: string
  servicenum?: string
  orgNo?: string
}
export function getChatAIPageByCriteria(data: ProductionOrderQuery) {
  const params = {
    ...data,
    deleted: 0,
    descs: ['createDt', 'no'],
  }
  return request<ListData<any>>(ajax().post('/apiplatform/productionOrder/chatAI/mscs/pageByCriteria').format('json'), params)
}
export function getOrderDetail(params: any) {
  return request<any>(ajax().get('/apiplatform/productionOrder/chatAI/orderDetail').format('json'), params)
}
export function getChatAIList(data: any) {
  return request<ListData<any>>(ajax().post('/apiplatform/productionOrder/chatAI/pageByCriteria').format('json'), data)
}
export function getLogistics(data: any) {
  return request<ListData<any>>(ajax().post('/mtdsretail/orderLogistics/queryPage').format('json'), data)
}

// 通过mtds接口获取详细信息
export function getDetailInfoList(data: any, type: 'GCD' | 'LSD' | 'WMD' = 'LSD') {
  const { businessId, pageSize, pageNo } = data
  const params: any = {
    pageSize,
    sidx: 'operate_dt',
    sord: 'desc',
  }
  if (type === 'GCD' || type === 'WMD') {
    params.businessId = businessId
    params.pageNum = pageNo
    return request<ListData<any>>(ajax().post('/production-order/engineering/salesEngineeringOrderProgress/getPage').format('json'), params)
  } else {
    params.productionOrderId = businessId
    params.pageNo = pageNo
    return request<ListData<any>>(ajax().post('/mtdsretail/progress/query').format('json'), params)
  }
}

// 通过mtds接口获取未发物流信息
export function getUnshippedLogistics(data: any) {
  const params = {
    scenarioFlag: 'productionOrderLogisticsNotDeliveredQueryOrder',
    ...data,
  }
  return request<any>(ajax().post('/mtdsretail/orderLogistics/queryNotDelivered').format('json'), params)
}

// 获取交付中心的工厂预计交期时间
interface FactoryExpectedDeliveryDate {
  lx: string
  orderSelfNum: string
  planEndDate: string
}
export async function getFactoryExpectedDeliveryDate(orderNo: string): Promise<FactoryExpectedDeliveryDate[] | null> {
  const res = await request<FactoryExpectedDeliveryDate[]>(
    ajax().get('/apiplatform/productionOrder/chatAI/jiaofu/orderDetail').format('json'),
    {
      orderId: orderNo,
    }
  )

  if (res.status) {
    return res.data
  } else {
    return null
  }
}

export interface ProductionOrder {
  apSchedulingDate: number
  asSchedulingDate: number
  billStatus: string
  brand: string
  category: string
  createTime: number
  cusName: string
  cusPhone: string
  customAddress: string
  dueDate: string
  dueDateTimestamp: number
  importDelayReason: string
  importDueDate: string
  importDueDateTimestamp: number | null
  mscsOrderNum: string
  orderAllStatusName: string
  orderAuditRemark: string
  orderClass: string
  orderType: string
  partialDeliveryTime: number | null
  payTime: string
  priceAuditor: string
  priceReviewDate: number
  productClass: string
  productSite: string
  productionOrderContractNo: string
  serviceOrderNum: string
  servicenum: string
  shipmentDate: string
  shipmentTime: number
  stockInTime: number
  techAuditor: string
  technicalReviewDate: number
  uploadTime: number

  [key: string]: any
}

export interface GroupedResult {
  [statusName: string]: {
    [categoryName: string]: number
  }
}

const keys = {
  underTechnicalReview: '技术审核中',
  priceUnderReview: '价格审核中',
  toBeScheduled: '待排产',
  inProduction: '生产中',
  warehousing: '已入库',
  theFactoryHasBeenShipped: '工厂已出库',
}

export const Categories: string[] = [
  'category_chugui',
  'category_yigui',
  'category_mumen',
  'category_weiyu',
  'category_jinshumenchuang',
  'category_qiangshi',
  'category_shangchu',
  'category_bancai',
  'category_zhuangjiamen',
  'category_zhucaijicheng',
  'category_dajiaju',
  'category_zhuangxiu',
  'category_youcai',
  'category_zhinengjiaju',
]

const statusNames: { [statusName: string]: string[] } = {
  [keys.underTechnicalReview]: ['台面技审', '技术审核中', '炸单中', '编程审核中', '技术审核通过', '技审不通过', '已退回', '接单'],
  [keys.priceUnderReview]: ['价格审核中', '价格审核不通过', '技术审核'],
  [keys.toBeScheduled]: ['待排产', '排产待确定', '排产中', '扣款通过', '价格审核通过', '价格审核'],
  [keys.inProduction]: ['已排期', '生产中', '已排AS'],
  [keys.warehousing]: ['已入库'],
  [keys.theFactoryHasBeenShipped]: ['工厂已出库', '已发货'],
  其他: ['其他'],
}

const specifiedCategories = new Set(Object.values(statusNames).flat())

export interface Category {
  categoryName: string
  category: string
}

export function sortItemsByCategory(items: ProductionOrder[]): ProductionOrder[] {
  // 创建一个类别的索引以加快查找速度
  const categoryIndex: { [key: string]: number } = Categories.reduce(
    (acc, category, index) => {
      acc[category] = index
      return acc
    },
    {} as { [key: string]: number }
  )

  return items.sort((a, b) => {
    const indexA = categoryIndex[a.category] === undefined ? Infinity : categoryIndex[a.category]
    const indexB = categoryIndex[b.category] === undefined ? Infinity : categoryIndex[b.category]

    return indexA - indexB // 返回排序
  })
}

export function groupAndCountByStatus(orders: ProductionOrder[]): any[] {
  if (!orders || !Array.isArray(orders)) return []
  orders = cloneDeep(orders)
  // 不需要固定统计类别统一为其他
  orders.map((order) => {
    if (!specifiedCategories.has(order.orderAllStatusName)) {
      order.orderAllStatusName = '其他'
    }
    return order
  })
  // 存储状态和类别的计数
  const groupedCounts: { [statusName: string]: { [categoryName: string]: number } } = {}
  // 初步统计
  orders.forEach((order) => {
    const { orderAllStatusName: statusName, category } = order

    // Initialize if statusName doesn't exist
    if (!groupedCounts[statusName]) {
      groupedCounts[statusName] = {}
    }

    // Initialize category count
    if (!groupedCounts[statusName][category]) {
      groupedCounts[statusName][category] = 0
    }

    // Increment count for the specific category
    groupedCounts[statusName][category] += 1
  })

  // 生成最终输出格式
  const result: GroupedResult[] = []

  // 所有可能的状态名称
  const uniqueStatusNames = Object.keys(groupedCounts)

  uniqueStatusNames.forEach((status) => {
    const item: GroupedResult = { statusName: status as any }

    // 确保每个状态下列出所有类别，包括没有数据的类别
    const categories = new Set(orders.map((order) => order.category)) // 获取所有类别
    categories.forEach((category) => {
      item[category] = groupedCounts[status][category] || (0 as any) // 如果没有计数，设置为0
    })
    result.push(item)
  })

  // 按制定状态组分组
  const _group: any = {}
  for (const statusNameKey in statusNames) {
    if (!_group[statusNameKey]) {
      _group[statusNameKey] = []
    }
    result.forEach((item: any) => {
      if (statusNames[statusNameKey].includes(item.statusName)) {
        _group[statusNameKey].push(item)
      }
    })
    // 按产品类别统计
    _group[statusNameKey] = countByCategory(_group[statusNameKey])
  }

  // 整合成数组排列
  const _arr = []
  for (const _groupKey in _group) {
    const _groupItem = _group[_groupKey]
    // 补充空数据
    Object.keys(_groupItem).forEach((key) => {
      _groupItem[key] = _groupItem[key] || null
    })
    if (JSON.stringify(_groupItem) !== JSON.stringify({}))
      _arr.push({
        statusName: _groupKey,
        ..._groupItem,
      })
  }

  return _arr
}

function countByCategory(categoryData: any[]) {
  const result: any = {}
  categoryData.forEach((item) => {
    for (let key in item) {
      if (key !== 'statusName') {
        // 初始化结果对象
        if (!result[key]) {
          result[key] = 0
        }
        // 累加
        result[key] += item[key]
      }
    }
  })
  return result
}
