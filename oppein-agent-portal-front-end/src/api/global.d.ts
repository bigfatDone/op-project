export interface ListData<T> {
  current: number
  size: number
  total: number
  pages: number
  records: T[]
}
