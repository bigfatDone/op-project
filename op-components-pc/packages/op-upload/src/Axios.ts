import { AxiosResponse } from 'axios'
import axios from './request'

const handleRespone = Symbol('handleRespone')

type AxiosOptions = {
  baseURL: string
  token: string
  appCode: string
  subAppCode: string
  uploadType?: UploadType
}

type UploadType = 'POST_OBJECT' | 'SDK'

export enum AuthType {
  PUBLIC = 0,
  WRITE,
  READ
}

class Axios {
  public baseURL: string
  public token: string
  public appCode: string
  public subAppCode: string
  public ossSignature = '/attachment/attachment/ossSignature' // 公有直传获取令牌接口
  public ossToken = '/attachment/attachment/ossToken'
  public ossPrivateTokenW = '/attachment/attachment/ossToken/private/w'
  public ossPrivateTokenR = '/attachment/attachment/ossToken/private/r'
  public unifiedNumbering = '/unified-numbering/global/id'
  public uploadType: UploadType | undefined = 'SDK'

  constructor(options: AxiosOptions) {
    const { baseURL, token, appCode, subAppCode } = options
    this.baseURL = baseURL
    this.token = token
    this.appCode = appCode
    this.subAppCode = subAppCode
    this.uploadType = options.uploadType || 'SDK'
  }

  setBaseURL(baseURL: string) {
    this.baseURL = baseURL
  }

  setToken(token: string) {
    this.token = token
  }

  __get(url: string) {
    if (!this.token) return
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    return axios.get(url, {
      baseURL: this.baseURL,
      headers: {
        'Oauth2-AccessToken': this.token,
        SubAppCode: this.subAppCode,
        AppCode: this.appCode
      }
    })
  }

  _getTokenUrl(type: AuthType) {
    switch (type) {
      case AuthType.WRITE:
        return this.ossPrivateTokenW
      case AuthType.READ:
        return this.ossPrivateTokenR
      case AuthType.PUBLIC:
      default:
        return this.uploadType === 'SDK' ? this.ossToken : this.ossSignature
    }
  }

  // 获取临时令牌和配置信息
  getOSSToken(authType: AuthType) {
    const url = this._getTokenUrl(authType)
    return this.__get(url)
      ?.then((r: AxiosResponse) => {
        const res = this[handleRespone](r)
        return res.data
      })
      .catch((e: AxiosResponse) => e.data)
  }
  // 生成唯一ID
  getUnifiedNumbering() {
    return this.__get(this.unifiedNumbering)
      ?.then((r: AxiosResponse) => {
        const res = this[handleRespone](r)
        return res.data
      })
      .catch((e: AxiosResponse) => e.data)
  }
  // 处理返回体
  [handleRespone](res: AxiosResponse) {
    if (res.data.code !== '100000') {
      // TODO: 考虑是否对接统一授权页面
      console.error(res.data)
    }
    return res
  }
}

export type { AxiosOptions, AxiosResponse }
export default Axios
