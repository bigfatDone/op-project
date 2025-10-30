import { uniAppGetPlatform, uniAppH5InitWxwork } from '..'
import { uniAppH5InitWexin } from './uniAppH5InitWexin'
/**
 * 初始化wx
 * @returns
 */
export function uniAppH5InitWx(arg: { corpId?: string; appId: string }) {
  const { corpId, appId } = arg
  const h5Platform = uniAppGetPlatform()
  if (h5Platform === 'web-wexin') {
    return uniAppH5InitWexin(appId)
  }
  if (h5Platform === 'web-wxwork') {
    if (!corpId) throw new Error('企微 wx 注册失败，缺少 corpId 参数')
    return uniAppH5InitWxwork({ corpId, agentId: appId })
  }
  throw new Error('h5环境既不是企微也不是微信')
}
