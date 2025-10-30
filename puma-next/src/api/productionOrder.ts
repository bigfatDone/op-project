import request from '/@/utils/request'

export function getChatAIPageByCriteria(data: any) {
  return request({
    url: `/apiplatform/productionOrder/chatAI/pageByCriteria`,
    method: 'post',
    data,
  })
}

export interface ProductionOrder {
  actQuantity: number | null
  activityType: string
  amount: number | null
  amountItemFile: string
  append: any | null // 根据实际情况补充类型
  basinInstallMode: string
  batchNo: string
  brand: string
  brandName: string
  category: string
  categoryName: string
  createDt: number
  creator: string
  creatorId: string
  currentNodeCode: string
  deleted: number
  deliveryType: string
  designContractNo: string
  designSource: string
  designer: string
  designerId: string
  designerTel: string
  exemptAudit: any | null // 根据实际情况补充类型
  expectDeliveryDt: number
  firstPrincipal: string
  firstPrincipalId: string
  firstSyncDt: number
  franchiserCode: string
  franchiserShopCode: string
  homeCategory: string
  id: string
  isCustomerBasin: number
  isDecideFirst: any | null // 根据实际情况补充类型
  isGroup: any | null // 根据实际情况补充类型
  isHide: number
  isMain: any | null // 根据实际情况补充类型
  isReplaceTransmit: number
  isReturn: number
  isSyncEs: any | null // 根据实际情况补充类型
  lastUpdateDt: number
  lastUpdator: string
  lastUpdatorId: string
  mscsActualCost: string
  mscsOrderName: string
  mscsPayTime: any | null // 根据实际情况补充类型
  no: string
  old: number
  orderCategory: string
  orderCategoryName: string
  orderChannel: string
  orderOrigin: string
  orderRecycle: number
  orderSource: string
  orderType: string
  orderTypeName: string
  orgId: string
  planDeliveryDt: any | null // 根据实际情况补充类型
  planEndDate: any | null // 根据实际情况补充类型
  principal: string
  principalId: string
  principalTel: string
  productCategory: string
  productCategoryName: string
  productChannel: string
  productOrderStyle: string
  productRequirement: string
  productionBase: string
  productionOrderContractNo: string
  productionOrderGroup: string
  progressName: string
  projectContractNumber: string
  projectNo: string
  purchaseOrderItem: string
  purchaseOrderNumber: string
  quantity: number
  receiveAddress: string
  receiver: string
  receiverId: string
  receiverRegion: string
  receiverTel: string
  relationId: string
  relationNo: string
  relationShopNo: string
  remark: string
  repeatOrder: number
  repeatSync: number
  serviceOrderId: string
  shopCode: string
  shopConfirmationNotes: string
  shopId: string
  spaceProduct: string
  specialButton: number
  status: string
  statusName: string
  syncDt: number
  syncStatus: number
  workflowId: string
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

const statusNames: { [statusName: string]: string[] } = {
  [keys.underTechnicalReview]: ['台面技审', '技术审核中', '炸单中', '编程审核中', '技术审核通过', '技审不通过', '已退回'],
  [keys.priceUnderReview]: ['价格审核中', '价格审核不通过'],
  [keys.toBeScheduled]: ['待排产', '排产待确定', '排产中', '扣款通过', '价格审核通过'],
  [keys.inProduction]: ['已排期', '生产中'],
  [keys.warehousing]: ['已入库'],
  [keys.theFactoryHasBeenShipped]: ['工厂已出库'],
  // "其他": ["已传单", "未传单"]
}

export function groupAndCountByStatus(orders: ProductionOrder[]): any[] {
  // 存储状态和类别的计数
  const groupedCounts: { [statusName: string]: { [categoryName: string]: number } } = {}
  // 初步统计
  orders.forEach((order) => {
    const { statusName, categoryName } = order

    // Initialize if statusName doesn't exist
    if (!groupedCounts[statusName]) {
      groupedCounts[statusName] = {}
    }

    // Initialize category count
    if (!groupedCounts[statusName][categoryName]) {
      groupedCounts[statusName][categoryName] = 0
    }

    // Increment count for the specific category
    groupedCounts[statusName][categoryName] += 1
  })

  // 生成最终输出格式
  const result: GroupedResult[] = []

  // 所有可能的状态名称
  const uniqueStatusNames = Object.keys(groupedCounts)

  uniqueStatusNames.forEach((status) => {
    const item: GroupedResult = { statusName: status as any }

    // 确保每个状态下列出所有类别，包括没有数据的类别
    const categories = new Set(orders.map((order) => order.categoryName)) // 获取所有类别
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
    _arr.push({
      statusName: _groupKey,
      CHU_GUI: _group[_groupKey]['橱柜'] || null,
      YI_GUI: _group[_groupKey]['衣柜'] || null,
      MU_MEN: _group[_groupKey]['木门'] || null,
      WEI_YU: _group[_groupKey]['卫浴'] || null,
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
