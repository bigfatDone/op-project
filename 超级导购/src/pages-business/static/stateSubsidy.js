import { OP_UC_MP_APPID } from '@/utils/_var'
import { handleShareCommonData, objectToQuery } from '@/utils/tools'
import env from '@/utils/env'

// 将枚举数据格式化为下拉选项
export const formatDict = (dictData = [], options = {}) => {
  const isNumber = options?.isNumber || false
  return dictData.reduce(
    (prev, cur) => {
      const _value = isNumber ? +cur.value : cur.value
      prev.push({
        label: cur.label,
        value: _value
      })
      return prev
    },
    [
      {
        label: '全部',
        value: ''
      }
    ]
  )
}

/**
 * 补贴单分享综合操作
 * @param {*} query 业务参数
 * @param {*} isECommerce 是否电商
 * @returns
 */
export const stateSubsidyShare = (query = {}, isECommerce = false) => {
  // const businessType = query?.businessType
  // 业务类型说明，默认为空，为空时走普通分享逻辑，在C端根据补贴单状态走流程
  // resign：重新发起合同签约逻辑
  // cancellation：合同作废签约逻辑
  // delivery：送货单签约逻辑
  const extraData = handleShareCommonData(
    {
      ...query,
      shareTitle: query?.shareTitle || '专享补贴'
    },
    false
  )

  const sharePath = isECommerce ? 'pages-business/state-subsidy/e-commerce/index' : 'pages-business/state-subsidy/index'
  const consoleStyle = 'color: #fff; background: #2d2d2d; padding:5px; border-radius: 4px;'
  console.info(`%c小程序分享 sharePage： ${sharePath}`, consoleStyle)
  console.info(`%c小程序分享 extraData： ${objectToQuery(extraData)}`, consoleStyle)
  console.info(`%c小程序分享 extraData： ${JSON.stringify(extraData)}`, consoleStyle)
  return new Promise((resolve) => {
    uni.navigateToMiniProgram({
      appId: OP_UC_MP_APPID,
      path: sharePath,
      extraData,
      envVersion: env.envVersion,
      success: () => {
        resolve({ status: true })
      },
      fail: () => {
        resolve({ status: false })
      }
    })
  })
}

// 十六进制颜色值转rgb
export const hexToRgb = (hex) => {
  const bigint = parseInt(hex.slice(1), 16)
  const r = (bigint >> 16) & 255
  const g = (bigint >> 8) & 255
  const b = bigint & 255
  return { r, g, b }
}

/**
 * 获取补贴单SN码
 * @param {*} data 补贴单数据
 * @returns
 */
export const getSubsidyOrderSnList = (itemList = []) => {
  return (
    itemList.map((item) => {
      // 获取SN码
      const snList_ = []
      if (item.num > 1) {
        const snCodes = (item.sn && item.sn.split(',')) || []
        for (let i = 0; i < item.num; i++) {
          snList_.push({ id: item.id, sn: (snCodes.length && snCodes[i]) || null })
        }
      } else {
        snList_.push({ id: item.id, sn: item.sn })
      }
      return {
        ...item,
        snList: snList_
      }
    }) || []
  )
}
