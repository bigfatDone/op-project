import { getOauth2AccessToken } from '/@/utils/query.ts'

export function openMTDSOrderLink(no: string) {
  const searchParams = new URLSearchParams()
  searchParams.append('Oauth2-AccessToken', getOauth2AccessToken())
  searchParams.append('search', `searchKeyWord>${no}`)
  const url = `${import.meta.env.VITE_APP_MTDS2_FRONT}/#/child/microapp-handbill/project-order/all-order?${searchParams.toString()}`
  window.open(url, '_blank')
}
