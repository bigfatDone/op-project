import { AjaxConfig, request } from '@oppein-component-plus/services'
import type { ListData, ListResponse } from '@oppein-component-plus/services/types'
import type { CategoryItem } from '/@/views/store/storeManage/type.ts'

const ajax = () => new AjaxConfig()

// 自行按需替换类型

export const fetchStoreManageRecords = (data: any) =>
  request<ListData<any>>(ajax().post('/ucenter/api/ucenter/physicalShop/queryPageV2').format('json'), data)

export const fetchPhysicalShopView = (params: any) =>
  request<ListData<any>>(ajax().get('/ucenter/api/ucenter/physicalShop/view').format('json'), params)

export const getShopInfoChangeLogList = (params: any) =>
  request<ListResponse<any[]>>(ajax().get('/ucenter/api/ucenter/physicalShop/getShopInfoChangeLogList').format('json'), params)

export const getBaseFormConfigDetail = (params: any) =>
  request<any>(ajax().get('/ucenter/api/ucenter/shop/baseFormConfig/detail').format('json'), params)

export const physicalShopUpdate = (params: any) =>
  request<string>(ajax().post('/ucenter/api/ucenter/physicalShop/update').format('json'), params)

export const physicalShopInfoExport = (params: any): Promise<any> =>
  request<Blob>(ajax().post('/ucenter/api/ucenter/physicalShop/info/export').format('json').setResponseType('blob'), params)

export const physicalShopUpdateStatus = (params: any): Promise<any> =>
  request<Blob>(ajax().post('/ucenter/api/ucenter/physicalShop/updateStatus').format('json').setResponseType('blob'), params)

export const getMarketManageRightDetailInfoList = (params: any) =>
  request<ListData<any>>(ajax().get('/ucenter/api/user/market/getMarketManageRightDetailInfoList.json').format('json'), params)

export const getAllBrandOrCategoryListToTree = (params = {}) =>
  request<CategoryItem[]>(ajax().get('/ucenter/api/ucenter/brandCategory/getAllBrandOrCategoryListToTree.json').format('json'), params)

export const getRegionConfigureVoList = (params = {}) =>
  request<any[]>(ajax().get('/ucenter/api/ucenter/region/getRegionConfigureVoList.json').format('json'), params)

export const getRegionConfigureVo = (params = {}) =>
  request<any>(ajax().get('/ucenter/api/ucenter/region/getRegionConfigureVo.json').format('json'), params)

export const processConfigHasAuth = (params = {}) =>
  request<boolean>(ajax().get('/ucenter/api/ucenter/processConfig/hasAuth').format('json'), params)

export const getShopDecorateRecordPage = (params = {}) =>
  request<ListData<any>>(ajax().post('/ucenter/api/ucenter/shop/decorateRecord/page').format('json'), params)

export const getShopBaseFormConfigDetail = (params = {}) =>
  request<any>(ajax().get('/ucenter/api/ucenter/shop/baseFormConfig/detail').format('json'), params)

export const decorateRecordExport = (params = {}): Promise<any> =>
  request<Blob>(ajax().post('/ucenter/api/ucenter/shop/decorateRecord/export').format('json').setResponseType('blob'), params)
export const decorateRecordDelete = (params = {}) =>
  request<any[]>(ajax().post('/ucenter/api/ucenter/shop/decorateRecord/delete').format('json'), params)
export const decorateRecordCreate = (params = {}) =>
  request<any>(ajax().post('/ucenter/api/ucenter/shop/decorateRecord/create').format('json'), params)
export const decorateRecordUpdate = (params = {}) =>
  request<any>(ajax().post('/ucenter/api/ucenter/shop/decorateRecord/update').format('json'), params)
export const decorateRecordAccept = (params = {}) =>
  request<any>(ajax().post('/ucenter/api/ucenter/shop/decorateRecord/accept').format('json'), params)

export const samplePage = (params = {}) => request<any>(ajax().post('/ucenter/api/ucenter/shop/sample/page').format('json'), params)
export const sampleCreate = (params = {}) => request<any>(ajax().post('/ucenter/api/ucenter/shop/sample/create').format('json'), params)
export const sampleUpdate = (params = {}) => request<any>(ajax().post('/ucenter/api/ucenter/shop/sample/update').format('json'), params)
export const sampleDelete = (params: any) =>
  request<any>(ajax().post(`/ucenter/api/ucenter/shop/sample/delete?id=${params.id}`).format('json'))
export const sampleExport = (params = {}): Promise<any> =>
  request<Blob>(ajax().post('/ucenter/api/ucenter/shop/sample/export').format('json').setResponseType('blob'), params)
