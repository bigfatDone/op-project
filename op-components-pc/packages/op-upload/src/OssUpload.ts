import path from 'path'
import Axios, { AuthType, AxiosOptions } from './Axios'
import OSS, { Options } from 'ali-oss'

export interface ExtInfo {
  sysPlatform: string
  businessType: string
  ext?: any
}

export const isExtInfoType = function (extInfo: any): extInfo is ExtInfo {
  return Object.keys(extInfo).includes('sysPlatform') && Object.keys(extInfo).includes('businessType')
}

export interface UploadOptions extends AxiosOptions {
  time?: number // 过期时间
}
export interface OssOptions extends Options {
  expiration: number
}

export interface SignatureUrlOption {
  expires: number // 默认1800s
  process: string // 图片处理参数
}

export class OssUpload extends Axios {
  __OSS: any
  ossOption: OssOptions | undefined
  // tempCheckpoint: any
  time: number

  constructor(options: UploadOptions) {
    const { time, ...axiosOptions } = options
    super(axiosOptions)
    this.time = time || 36000 // 默认缓存10分钟
  }

  /**
   * @description 实例化OSS SDK
   * @param ossOption <OssOptions>
   * @param authType <AuthType>   公有：PUBLIC = 0, 私有上传：WRITE = 1, 私有查看：READ = 2
   * @return OSS instance
   * */
  async instantiateOSS(ossOption?: OssOptions, authType = AuthType.PUBLIC) {
    // 缓存OSSToken
    if (!this.ossOption || this.ossOption.expiration - new Date().getTime() < this.time || authType === AuthType.READ) {
      const { data, status, message } = await this.getOSSToken(authType)
      if (!status) {
        return new Error('实例化OSS失败！' + message ? message : '')
      }
      this.ossOption = {
        endpoint: data.endpoint.replace(/^http:/, 'https:'),
        bucket: data.bucket,
        secure: true, // 是否https
        stsToken: data.securityToken,
        accessKeyId: data.appKey,
        accessKeySecret: data.appSecret,
        expiration: data.expiration
      }
      // 获取签名URL需要强制刷新令牌、bucket，并且直接返回实例
      this.__OSS = new OSS(this.ossOption)
    }
    if (!this.__OSS) {
      this.__OSS = new OSS(ossOption || <Options>this.ossOption)
    }
    return this.__OSS
  }

  /**
   * @description 获取保存文件路径，根据业务参数拼接文件存放目录
   * @param origFileName <string> 原文件名，
   * @param extInfo <object> 业务系统描述目录参数， 示例{businessType: 'Public', sysPlatform: 'MTDS'}
   * @return path <string> 文件存放目录绝对路径
   * */
  async getFilePath(origFileName: string, extInfo: ExtInfo | any) {
    if (!extInfo) {
      throw new Error("缺少业务参数作为文件存放目录依据，参考例如：{businessType: 'Public', sysPlatform: 'MTDS'}")
    }
    let path = ''
    if (isExtInfoType(extInfo)) {
      if (!extInfo.sysPlatform) {
        throw new Error('缺少业务参数：sysPlatform')
      }
      if (!extInfo.businessType) {
        throw new Error('缺少业务参数：businessType')
      }
      path = `${extInfo.sysPlatform}/${extInfo.businessType}`
    } else if (typeof extInfo === 'object' && Object.keys(extInfo).length) {
      for (const extInfoKey in extInfo) {
        path += `${extInfo[extInfoKey]}/`
      }
    } else if (typeof extInfo === 'string') {
      path = extInfo
    } else {
      throw new Error("暂时不支持此类型参数，参考例如：{businessType: 'Public', sysPlatform: 'MTDS'}")
    }
    const resp = await this.getUnifiedNumbering()
    if (!resp || !resp.data || !resp.status) {
      throw new Error('获取唯一id失败')
    }
    const suffixArr = origFileName.split('.')
    const suffix = suffixArr[suffixArr.length - 1]
    return `${path}/${resp.data}.${suffix}`
  }

  /**
   * @description 获取签名图片url, 获取图片默认为私有可读令牌，
   * @param path<string>
   * @param option <SignatureUrlOption> {
   *    expires: <number> 过期时间，默认1800s
   *    process: <string> 图片处理参数
   *   }
   * @return url <string>
   * */
  getSignatureUrl(path: string, option?: SignatureUrlOption) {
    return new Promise(async (resolve, reject) => {
      try {
        // 通过临时令牌实例化OSS
        const instance = await this.instantiateOSS(undefined, AuthType.READ)
        const url = instance.signatureUrl(path, option)
        resolve(url)
      } catch (error) {
        reject({ status: false, message: '获取！', error })
        console.error('error: %j', error)
      }
    })
  }
  // Buffer
  putBuffer(fileBuffer: any, extInfo: ExtInfo | string | object, authType: AuthType, signatureUrlOption?: SignatureUrlOption) {
    return new Promise(async (resolve, reject) => {
      try {
        // 通过临时令牌实例化OSS
        const instance = await this.instantiateOSS(this.ossOption, authType)
        // 通过业务参数拼接文件路径，业务参数必须
        const filePath = await this.getFilePath(fileBuffer.name, extInfo)
        // 开始简单上传
        const resp = await instance.put(filePath, fileBuffer.file)
        if (resp.res.status === 200 && resp.res.statusCode === 200) {
          const result = resp
          if (authType === AuthType.WRITE) {
            result.signatureUrl = await this.getSignatureUrl(result.name, signatureUrlOption)
          }
          return resolve(result)
        }
        reject({ status: false, message: '上传失败！' })
      } catch (error) {
        reject({ status: false, message: '上传失败！', error })
        console.error('error: %j', error)
      }
    })
  }

  /**
   * @name uploadFile
   * @description 简单上传
   * @param fileRaw<any> 文件流对象，
   * @param extInfo<ExtInfo|object|string> 业务系统描述目录参数， 示例{businessType: 'Public', sysPlatform: 'MTDS'}
   * @param authType<AuthType>   公有：PUBLIC = 0, 私有上传：WRITE = 1, 私有查看：READ = 2
   * @param signatureUrlOption <SignatureUrlOption> {
   *    expires: <number> 过期时间，默认1800s
   *    process: <string> 图片处理参数
   *   }
   * @return response <AxiosResponse> 上传结果，如果是私有文件，signatureUrl则非null
   * */
  // 简单上传
  async uploadFile(fileRaw: any, extInfo: ExtInfo | string | object, authType: AuthType, signatureUrlOption?: SignatureUrlOption) {
    // console.warn(extInfo, authType, signatureUrlOption)
    return new Promise(async (resolve, reject) => {
      try {
        // 通过临时令牌实例化OSS
        await this.instantiateOSS(this.ossOption, authType)
        // 通过业务参数拼接文件路径，业务参数必须
        const filePath = await this.getFilePath(fileRaw.file.name, extInfo)
        // 开始简单上传
        const resp = await this.__OSS.put(filePath, fileRaw.file)
        if (resp.res.status === 200 && resp.res.statusCode === 200) {
          const result = this.formattingResult(fileRaw, resp)
          if (authType === AuthType.WRITE) {
            result.signatureUrl = await this.getSignatureUrl(result.name, signatureUrlOption)
          }
          return resolve(result)
        }
        reject({ status: false, message: '上传失败！' })
      } catch (error) {
        reject({ status: false, message: '上传失败！', error })
        console.error('error: %j', error)
      }
    })
  }

  // 分片上传
  async multipartUpload(
    fileRaw: any,
    extInfo: ExtInfo,
    cb: (info: any) => void,
    checkpointId: string,
    authType = AuthType.PUBLIC,
    signatureUrlOption?: SignatureUrlOption
  ) {
    const filePath = await this.getFilePath(fileRaw.file.name, extInfo)
    // TODO: checkPointId需要优化，要考虑是否用md5确定唯一性
    const _checkpointId = checkpointId || 'checkpoint_' + filePath.replace(/\//gi, '_')
    const checkpointStr = window.localStorage.getItem(_checkpointId)
    let multipartUploadResult = {
      partSize: 102400 * 5,
      parallel: 8,
      progress: (p: number, cpt: any) => {
        if (!cpt) {
          return
        }
        // 断点记录点。浏览器重启后无法直接继续上传，您需要手动触发上传操作。
        if (cpt) {
          window.localStorage.setItem(_checkpointId, JSON.stringify(cpt))
        }
        const fileInfo = this.formattingResult(fileRaw)
        const checkpointFileInfo = Object.assign(fileInfo, {
          uploadId: cpt ? cpt.uploadId : '',
          checkpointId: _checkpointId,
          percentage: p,
          name: filePath
        })
        if (cb) {
          cb(checkpointFileInfo)
        }
      }
    }
    if (checkpointStr) {
      multipartUploadResult = Object.assign(multipartUploadResult, { checkpoint: JSON.parse(checkpointStr) })
    }
    try {
      const instance = await this.instantiateOSS(this.ossOption, authType)
      const resp = await instance.multipartUpload(filePath, fileRaw.file, multipartUploadResult)
      const result = this.formattingResult(fileRaw, resp)
      if (authType === AuthType.WRITE) {
        result.signatureUrl = await this.getSignatureUrl(result.name, signatureUrlOption)
      }
      window.localStorage.removeItem(_checkpointId)
      return result
    } catch (e) {
      // TODO
      console.error(e)
    }
  }

  // 暂停分片上传

  formattingResult(fileRaw: any, resp?: any): object | any {
    const baseInfo = {
      status: false,
      uid: fileRaw.file.uid,
      file: fileRaw,
      filename: fileRaw.file.name,
      size: fileRaw.file.size,
      signatureUrl: null
    }
    if (resp) {
      const suffixArr = resp.name.split('.')
      const suffix = suffixArr[suffixArr.length - 1]
      return Object.assign(baseInfo, {
        status: true,
        name: resp.name,
        url: resp.res.requestUrls[0].split('?')[0],
        suffix: suffix
      })
    }
    return baseInfo
  }

  /**
   * @description 获取签名图片url, 获取图片默认为私有可读令牌，
   * @param name<string> osskey
   * @param fileName<string> 下载后的文件名
   * @param authType<number> 下载文件类型：0 公有文件，1 私有文件
   * @return 浏览器下载
   * */
  async downloadPath(name: string, fileName: string, authType = AuthType.PUBLIC): Promise<string> {
    const _path = name.replace(/\+/gi, '%20')
    const ossOption = authType === AuthType.WRITE ? undefined : this.ossOption
    const _authType = authType === AuthType.WRITE ? AuthType.READ : AuthType.PUBLIC
    const _instance = await this.instantiateOSS(ossOption, _authType)
    return _instance.signatureUrl(decodeURIComponent(_path), {
      expires: 3600,
      response: {
        'content-disposition': 'attachment; filename="' + fileName + '"'
      }
    })
  }
}
