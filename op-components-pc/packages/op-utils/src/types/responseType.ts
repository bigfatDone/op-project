import { ResponseStatus } from './responseStatus'

/**
 * mtds接口响应数据的结构
 */
export interface OpResponseType<Data> {
  code: ResponseStatus
  data: Data
  message: string
  status: boolean
}
export type MtdsPageParams<Data> = Data & {
  /** //是否分页查询 */
  // pageQuery?: boolean,
  /** //当前页，默认 1 */
  pageNo?: string
  /** //每页显示条数，默认 10 */
  pageSize?: string
}
export interface MtdsPageResponse<Data> {
  current: number
  pages: number
  records: Data[]
  size: number
  total: number
}
