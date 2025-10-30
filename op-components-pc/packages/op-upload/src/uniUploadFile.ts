import Axios, { AuthType, AxiosOptions } from './Axios'
export class UniUploadFile extends Axios {
  constructor(options: AxiosOptions) {
    super(options)
  }

  async uploadFile(file: any, business: any, header = {}) {
    if (!business) {
      throw Error('确实文件所属模块参数：business')
    }
    const { data: ossTokenInfo } = await this.getOSSToken(0)
    const { data: _unifiedNumbering } = await this.getUnifiedNumbering()
    if (!ossTokenInfo) return
    const formData = {
      key: `${this.appCode}/${this.subAppCode}/${business}/${_unifiedNumbering || new Date().valueOf()}.${
        (typeof file === 'string' ? file : file.name).split('.')[1]
      }`,
      ossAccessKeyId: ossTokenInfo.appKey,
      signature: ossTokenInfo.signature,
      policy: ossTokenInfo.policy,
      'x-oss-security-token': ossTokenInfo.securityToken
    }

    return new Promise((resolve, reject) => {
      uni.uploadFile({
        url: ossTokenInfo.host,
        filePath: typeof file === 'string' ? file : file.url,
        name: 'file',
        formData,
        header,
        success: (res: any) => {
          if (res && res.errMsg === 'uploadFile:ok') {
            resolve({
              ossKey: formData.key,
              url: ossTokenInfo.host + '/' + formData.key,
              name: file.name
            })
          }
          resolve(false)
        },
        fail: (e) => {
          reject(false)
        }
      })
    })
  }
}
