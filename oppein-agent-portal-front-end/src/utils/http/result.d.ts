export interface ResSuccess<T> {
  code: number | string
  status: true
  message: string
  data: T
  state: boolean
}

export interface ResError {
  code: number | string
  status: false
  message: string
  tid: string
  state: boolean
}

export type ResData<T> = ResSuccess<T> | ResError
