import env from '@/utils/env'
import { OP_UC_MP_NAME, OP_UC_MP_APPID, OP_OBOLI_MP_NAME, OP_OBOLI_MP_APPID, OP_OBONI_MP_NAME, OP_OBONI_MP_APPID } from '@/utils/_var'
import { request } from '@/services'
import { objectToQuery, handleShareCommonData } from '@/utils/tools'
import { getCurrentPageParam } from '@/utils/uniapi'

// envVersion	string 非必须 要打开的小程序版本。正式版为 RELEASE，体验版为 TRIAL，开发版为 DEVELOP，不传默认正式版
const envVersion = env.envVersion.toLocaleUpperCase()

/**
 * 创建当前文章关联小程序码
 *
 */
export function qrCodeCreate(query = {}, options = {}) {
  const pageParam = getCurrentPageParam()
  const isOboli = query?.isOboli === 'yes' || pageParam?.marketClassify === 'ouboli' || query?.brandCode === 'OBL'
  const isOboni = query?.isOboni === 'yes' || pageParam?.marketClassify === 'ouboni' || query?.brandCode === 'OBN'
  const shareData = handleShareCommonData(query, true, { isOboli })
  shareData?.shareType === 'customerFavorite' && (shareData.shareType = 'caseList')
  let sharePage = 'pages/discover/Find'
  query?.fromPage === 'findpage' && (sharePage = 'pages/discover/Find')
  let shareName = OP_UC_MP_NAME
  let _appId = OP_UC_MP_APPID
  if (isOboli) {
    shareName = OP_OBOLI_MP_NAME
    _appId = OP_OBOLI_MP_APPID
    sharePage = 'pages/ouboli/case/Index'
    shareData.toApplication = 'ihome-mp'
    shareData.hideFootMenu = 'no'
    shareData.isMpShare = 'no'
  }
  if (isOboni) {
    shareName = OP_OBONI_MP_NAME
    _appId = OP_OBONI_MP_APPID
    sharePage = 'pages/main/home/index'
    shareData.toApplication = 'ouboni-mp'
  }

  const consoleStyle = 'color: #fff; background: #2d2d2d; padding:5px; border-radius: 4px;'
  console.info(`%c小程序分享 跳转应用： ${shareName}`, consoleStyle)
  console.info(`%c生成海报分享 sharePage： ${sharePage}`, consoleStyle)
  console.info(`%c生成海报分享 extraData： ${objectToQuery(shareData)}`, consoleStyle)
  console.info(`%c生成海报分享 extraData： ${JSON.stringify(shareData)}`, consoleStyle)

  const originalScene = JSON.stringify(shareData)
  const data = {
    encrypt: true,
    appid: _appId,
    page: sharePage,
    originalScene,
    envVersion,
    width: 500,
    autoColor: true,
    isHyaline: true,
    lineColorR: 1,
    lineColorG: 1,
    lineColorB: 1,
    ...options
  }
  // 接口文档 http://10.10.1.244:3000/project/43/interface/api/3946
  return request('common/qrCodeCreate', data).then((res) => {
    return res.data || { qrcodeUrl: '' }
  })
}
