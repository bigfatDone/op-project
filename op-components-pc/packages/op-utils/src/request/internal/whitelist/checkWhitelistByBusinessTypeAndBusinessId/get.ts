import { selfAxios } from '@src/axios/selfAxios'
export interface GetCheckWhitelistByBusinessTypeAndBusinessIdParams {
  businessType: string | number
  businessId: string | number
}

export interface GetCheckWhitelistByBusinessTypeAndBusinessIdResponse {
  status?: boolean
  message?: string
  code?: string
  tid?: string
  debug?: {}
  data: boolean
}

/**
 * checkWhitelistByBusinessTypeAndBusinessId
 */
export async function getCheckWhitelistByBusinessTypeAndBusinessId(params: GetCheckWhitelistByBusinessTypeAndBusinessIdParams) {
  const { data } = await selfAxios.get<GetCheckWhitelistByBusinessTypeAndBusinessIdResponse>(
    `/mtdsbase/internal/whitelist/checkWhitelistByBusinessTypeAndBusinessId`,
    {
      params: params,
      _cache: true
    }
  )
  return data?.data
}
