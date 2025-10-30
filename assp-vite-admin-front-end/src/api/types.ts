export interface asspQueryParams {
  groupRelation: 'AND' | 'OR'
  params: Record<string, any>
  querys: Array<{
    property: string
    value: string | number | boolean
    group: string
    operation: string
    relation: string
  }>
  sorter: Array<{
    direction: 'ASC' | 'DESC'
    property: string
  }>
}

export interface ASSPListData<T> {
  page: number
  pageSize: number
  rows: T[]
  total: number
}

export interface ASSPResponse<T = any> {
  code: string | null
  message: string | null
  state: boolean
  value: T
}
