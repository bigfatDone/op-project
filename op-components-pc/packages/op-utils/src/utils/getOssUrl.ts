import { EnvMode } from '@src/types/envMode'
import { currentEnvMode, getEnvMode } from './currentEnvMode'

const OssPath: Record<EnvMode, string> = {
  uat: 'opyx-mtds-test.oss-cn-shenzhen-internal.aliyuncs.com',
  ver: 'opyx-mtds-test.oss-cn-shenzhen-internal.aliyuncs.com',
  pro: 'mtdsosscdn.oppein.com'
}
/**
 * 获取阿里云文件的完整地址
 * @param url
 */
export function getOssUrl(arg: {
  url?: string
  // 是否压缩
  compress?: boolean
  compressParams?: {
    /**
     * m_lfit:保持宽高比，且宽高比都不超过
     * m_mfit：保持宽高比，有一边可以超过
     */
    mode?: 'm_lfit' | 'm_mfit'
    width?: number
    height?: number
  }
  envMode?: EnvMode
}) {
  if (!arg.url) return ''
  const envMode = getEnvMode(arg.envMode)
  const ossPath = OssPath[envMode]
  const url = new URL(arg.url, `https://${ossPath}`)
  url.protocol = 'https'
  url.host = ossPath
  if (arg.compress) {
    const mode = arg.compressParams?.mode || 'm_lfit'
    const width = arg.compressParams?.width || 100
    const height = arg.compressParams?.height || 100
    url.searchParams.set('x-oss-process', `image/resize,${mode},h_${height},w_${width}`)
  }
  return url.toString()
}
