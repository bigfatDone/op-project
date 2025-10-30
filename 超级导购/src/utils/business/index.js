import { isJSON } from '@/utils/tools'
import { jumpTo, switchTab, requestSubscribeMessage } from '@/utils/uniapi'
import { Toast } from '@/utils/dialog'
import env from '@/utils/env'

// MCS通用跳转
// data - mcs 内容详情
// subscribeMessage 是否允许开启订阅 是则匹配expandInfo.wxTmplIds
export const jumpCommonByMcs = async ({ data, subscribeMessage = true, query = {} }) => {
  if (!data) {
    console.error('MCS通用跳转：数据为空')
    return
  }

  // 文章内拓展数据（expandInfo）字段配置
  const _expandInfo = isJSON(data?.expandInfo) ? JSON.parse(data?.expandInfo || '{}') : {}
  if (subscribeMessage && _expandInfo?.wxTmplIds) {
    await requestSubscribeMessage(_expandInfo?.wxTmplIds)
  }

  const _mpAppid = data?.wechatAppid
  const _mpPage = data?.wechatUrl
  const _mpType = data?.wechatOpenType

  // 跳转到H5公共嵌入页面
  if (data?.linkType === 'H5' && data?.h5url) {
    console.log('MCS通用跳转 data.h5url', data.h5url)
    jumpTo({
      name: 'h5',
      params: {
        page: encodeURIComponent(`${data.h5url}`),
        title: data.title || '超级导购工具'
      }
    })
    jumpTo({ url: data.h5url })
    return
  }

  console.log('MCS通用跳转 _mpPage', _mpPage)
  // 小程序跳转
  if (data?.linkType === 'wechatapp' && _mpAppid && _mpPage) {
    // 内部跳转
    if (_mpAppid === env.appid && _mpPage) {
      const tatBar = ['/pages/home/index', '/pages/findpage/index', '/pages/my/index']
      // 判断是否tabBar
      if (tatBar.includes(_mpPage)) {
        switchTab({ url: _mpPage, params: query })
        return
      }
      jumpTo({ url: _mpPage, params: query })
      return
    }
    const otherMpPage = _mpPage
    const openMiniProgramOptions = {
      appId: _mpAppid,
      path: otherMpPage,
      envVersion: env.envVersion,
      extraData: query,
      success: () => {},
      fail: (error) => {
        console.error(`${_mpType} error`, error)
        Toast('小程序打开失败')
      }
    }
    if (_mpType === 'half') {
      uni.openEmbeddedMiniProgram(openMiniProgramOptions)
    } else {
      uni.navigateToMiniProgram(openMiniProgramOptions)
    }
    return
  } else if (data?.linkType === 'mcsDetail') {
    // mcs通用模板通用详情页跳转
    jumpTo({ url: '/pages-common/mcs-detail/index', params: { articleId: data.id } })
  }
}
