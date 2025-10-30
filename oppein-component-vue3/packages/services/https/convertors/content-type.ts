import { stringify } from 'qs'
import type { AxiosRequestHeaders } from 'axios'

/*
 * convert object to json
 */
export function json(data: Record<string, any>, headers: AxiosRequestHeaders) {
  headers['Content-Type'] = 'application/json'

  return JSON.stringify(data)
}

/*
 * convert object to urlencoded
 */
export function url(data: Record<string, any>, headers: AxiosRequestHeaders) {
  headers['Content-Type'] = 'application/x-www-form-urlencoded'

  return stringify(data)
}

/*
 * convert object to formdata
 */
export function form(data: Record<string, any>, headers: AxiosRequestHeaders) {
  headers['Content-Type'] = 'multipart/form-data'

  const formData = new FormData()
  for (const key in data) {
    formData.append(key, data[key])
  }

  return formData
}
