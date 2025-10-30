export type * from './api'
export interface BaseResponse<T> {
  code: string
  data: T
  message: string
  status: boolean
}
export type PaginationApiParams<T> = T & {
  // 是否分页查询
  // pageQuery?: boolean,
  // 当前页，默认 1
  pageNo?: string
  // 每页显示条数，默认 10
  pageSize?: string
}
export interface ListData<T> {
  current: number
  pages: number
  records: T[]
  size: number
  total: number
}

export interface ListResponse<T> {
  data: ListData<T>
  status: boolean
  message: string
  code: string
}
