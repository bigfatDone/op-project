import { AjaxConfig, request } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

export async function getRegionCountryListByPid() {
  return await request<any, any>(ajax().post('/ucenterapi/internal/region/getRegionCountryListByPid').format('json'))
}

export async function getRegionListByPid(params: any) {
  return await request<any, any>(ajax().get('/ucenterapi/anonymous/internal/region/getRegionListByPidToAnonymous').format('json'), params)
}

export async function getUCRegionById(params: any) {
  return await request<any, any>(ajax().get('/ucenterapi/anonymous/internal/region/getRegionByIdToAnonymous').format('json'), params)
}
