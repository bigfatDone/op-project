// eslint-disable-next-line
/// <reference path="../node_modules/axios-interceptor/dist/types/main.d.ts" />


// 类型
export type { Inventory, SelfOperatedProduct } from './utils/getUnifySelectData'
export type { UnifySelectData } from './utils/getUnifySelectData'
export type { ReqGetUserMenuListByUserIdResponseItem } from './request/ucenterapi/uc/internal/common/getUserMenuListByUserId/get'
export type { PlatformType } from './types/platformType'
export type { MtdsPageResponse } from './types/responseType'

// 未整理

export { routeInterceptorCheckPermissionFactory } from './utils/routeInterceptorCheckPermissionFactory'
export { checkMenuPermissionSync, getPermissionList } from './utils/checkMenuPermission'

export { bodyHeight, bodyWidth } from './utils/bodySize'
export { VueHashUrl } from './utils/vueHashUrl'

export type { EnvMode } from './types/envMode'

export type { OpResponseType } from './types/responseType'

export { usePagination } from './utils/usePagination'

export { reqGetMAActivityTypeCacheCOList } from './request/mtdsbase/internal/cache/getMAActivityTypeCacheCOList/post'

export { getActivityTypeLabel } from './utils/getActivityLabel'

export { getDict, getDictSync } from './utils/getDict'
export { getDictLabelSync } from './utils/getDictLabel'

export { reqGetCurrentUser } from './request/ucenterapi/uc/internal/common/getCurrentUser/get'

export { selfAxios } from './axios/selfAxios'

export { initSelfAxios } from './axios/initSelfAxios'

// 工具类
//// 白名单
export { checkSpecial } from './utils/checkSpecial/checkSpecial'
export {
  customerOrderCheckSpecialByOrderIds,
  customerOrderCheckSpecial,
  opCustomerOrderCheckSpecialBySource
} from './utils/checkSpecial/customerOrderCheckSpecial'

//// 已经废弃
export { checkRelationOrder } from './utils/checkRelationOrder'

//// 文件路径
export { getOssUrl } from './utils/getOssUrl'
export { fileCanOnlinePreview, getOnlinePreviewUrl } from './utils/getOnlinePreviewUrl'
//// 下载
export { opDownloadFile } from './utils/down'
export { opBatchDownloadFiles } from './utils/down'
export { downloadByData, getFilenameByResponseHeaders, downloadByUrl, downloadByOnlineUrl } from './utils/file/download'

export { windowHeight, windowWidth } from './utils/windowSize'
export { currentUserIsGroup } from './utils/currentUserIsGroup'

// 接口
export { reqGetBelongOrderClassify } from './request/designapi/design/getBelongOrderClassify/get'
export { reqSelectOrgMarketManageRightByFictitiousShopId } from './request/ucenterapi/internal/org/selectOrgMarketManageRightByFictitiousShopId/get'

// 标准品相关
export { getProductDetail } from './utils/getUnifySelectDetailByIds'
export { reviseProductsDeliveryMethod, checkProductsDeliveryMethod } from './utils/reviseUnifySelectInventoryDelivery'
export { reqProductRelation } from './request/mtdsretail/linkage/productRelation/post'
export { getUnifySelectData, getUnifySelectAttrValue } from './utils/getUnifySelectData'
export { getUnifySelectInventory, getCheckFromUnifySelectInventory, isCaxaInventory } from './utils/getUnifySelectData'
export { transFormInventory } from './business/unifySelectInventory/unifySelectInventory'
export { getStandardProductChannelOptions } from './business/unifySelectInventory/unifySelectInventory'
export { getUnifySelectInventoryMaxQuantity } from './business/unifySelectInventory/getUnifySelectInventoryMaxQuantity'
export { getUnifySelectAttr } from './utils/getUnifySelectData'
export {
  getUnifySelectInventoryDeliveryMethodsOptions,
  getUnifySelectInventoryDeliveryMethodsRecords,
  getUnifySelectInventoryDeliveryMethodsBatchDeliveryMethods
} from './business/unifySelectInventory/deliveryMethod'
export { getUnifySelectInventoryActivityCommodityList } from './business/unifySelectInventory/activity/getCommodityList'
export { getUnifySelectInventoryActivityRequestCheckParams } from './business/unifySelectInventory/activity/getRequestCheckParams'
export { getUnifySelectInventoryOrg } from './business/unifySelectInventory/activity/getOrg'
export { getUnifySelectInventoryJoinDetailCheckTypes } from './business/unifySelectInventory/activity/getJoinDetailCheckTypes'
export { getUnifySelectInventoryRegActivities } from './business/unifySelectInventory/activity/getRegActivities'
export { getUnifySelectInventoryRegActivityStocks } from './business/unifySelectInventory/activity/getRegActivityStocks'
export { getUnifySelectInventoryMarketRank } from './business/unifySelectInventory/activity/getMarketRank'
export { getUnifySelectInventoryActivityRequestCheckParamsSomeParams } from './business/unifySelectInventory/activity/getUnifySelectInventoryActivityRequestCheckParamsSomeParams'
export { getUnifySelectInventoryJoinDetailCheckResultItem } from './business/unifySelectInventory/activity/getJoinDetailCheckResultItem'
export { getPhoneNumber } from './utils/decryptTel'
export { getPhoneByServiceId } from './utils/getPhoneByServiceId'
export { checkResponseType, ResponseType } from './utils/checkResponseType'
export { useCheckResponseType } from './use/useCheckResponseType'
