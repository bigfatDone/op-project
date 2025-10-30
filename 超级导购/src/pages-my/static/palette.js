/*
 * @Description: 名片生成海报的json数据
 * @Author: 邹应洋
 * @Email: zouyingyang@qq.com
 * @Date: 2022-10-17 21:46:35
 * @LastEditTime: 2023-08-03 16:46:36
 * @LastEditors: 邹应洋
 */

import { handlePath, objectToQuery } from '@/utils/tools'
import { request } from '@/services'
import { handleShareCommonData } from '@/utils/tools'
import { OP_UC_MP_APPID, OP_OBOLI_MP_APPID } from '@/utils/_var'
import env from '@/utils/env'
const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/my/calling-card`
const imageConfig = {
  mobileIcon: `${imageOssPath}/mobileIcon.png`, // 电话icon
  addressIcon: `${imageOssPath}/addressIcon.png`, // 地址icn
  posterBackBg: `${imageOssPath}/posterBackBg.png` // 名片海报背面背景图
}

const getTemplate1 = (data, qrcodeRes) => {
  const bgColor = '#fff'
  return {
    width: '702rpx',
    height: '1067rpx',
    background: bgColor,
    boxShadow: '0px 17px 34rpx -21rpx rgba(0, 0, 0, 0.1)',
    position: 'relative',
    views: [
      {
        id: 'image_2',
        type: 'image',
        url: handlePath(data.avatar),
        css: {
          mode: 'aspectFill',
          width: '702rpx',
          height: '702rpx',
          position: 'absolute',
          top: '0',
          left: '0'
        }
      },
      {
        id: 'text_1',
        type: 'text',
        text: data.name,
        css: [
          {
            fontSize: '36rpx',
            fontWeight: '500',
            color: '#000',
            lineHeight: '1',
            position: 'absolute',
            top: '758rpx',
            left: '50rpx'
          }
        ]
      },
      {
        id: 'rect_1',
        type: 'rect',
        css: [
          {
            color: '#fff',
            position: 'absolute',
            top: '762rpx',
            left: `${70 + data.name.length * 40}rpx`,
            width: `${48 + data.position.length * 26}rpx`,
            height: '40rpx',
            borderWidth: '2rpx',
            borderStyle: 'solid',
            borderColor: '#979797',
            borderRadius: '24rpx'
          }
        ]
      },
      {
        id: 'text_2',
        type: 'text',
        text: data.position,
        css: [
          {
            fontSize: '26rpx',
            fontWeight: '400',
            color: '#666',
            lineHeight: '1',
            position: 'absolute',
            top: '764rpx',
            left: `${70 + 24 + data.name.length * 40}rpx`
          }
        ]
      },
      {
        id: 'image_4',
        type: 'image',
        url: imageConfig.mobileIcon,
        css: {
          mode: 'aspectFill',
          width: '20rpx',
          height: '20rpx',
          position: 'absolute',
          top: '846rpx',
          left: '52rpx'
        }
      },
      {
        id: 'text_4',
        type: 'text',
        text: data.mobile,
        css: [
          {
            fontSize: '26rpx',
            fontWeight: '400',
            color: '#666',
            lineHeight: '1',
            position: 'absolute',
            top: '840rpx',
            left: '82rpx'
          }
        ]
      },
      {
        id: 'image_5',
        type: 'image',
        url: imageConfig.addressIcon,
        css: {
          mode: 'aspectFill',
          width: '20rpx',
          height: '20rpx',
          position: 'absolute',
          top: '896rpx',
          left: '52rpx'
        }
      },
      {
        id: 'text_5',
        type: 'text',
        text: data.address,
        css: [
          {
            fontSize: '26rpx',
            fontWeight: '400',
            color: '#666',
            width: '317rpx',
            height: '74rpx',
            maxLines: '2',
            lineHeight: '30rpx',
            position: 'absolute',
            top: '890rpx',
            left: '82rpx'
          }
        ]
      },

      {
        id: 'image_3',
        type: 'image',
        url: handlePath(data.qrcode),
        css: {
          mode: 'aspectFill',
          width: '170rpx',
          height: '170rpx',
          position: 'absolute',
          top: '760rpx',
          right: '52rpx'
        }
      },
      {
        id: 'text_6',
        type: 'text',
        text: '扫码添加好友',
        css: [
          {
            fontSize: '24rpx',
            fontWeight: '400',
            color: '#666',
            lineHeight: '1',
            position: 'absolute',
            top: '944rpx',
            right: '65rpx'
          }
        ]
      },
      {
        id: 'text_7',
        type: 'text',
        text: `${data.orgGroupName} | ${data.orgName}`,
        css: [
          {
            fontSize: '24rpx',
            fontWeight: '400',
            color: '#666',
            lineHeight: '1',
            position: 'absolute',
            top: '1010rpx',
            left: '0',
            width: '100%',
            textAlign: 'center'
          }
        ]
      }
    ]
  }
}

const getTemplate7 = (data, qrcodeRes) => {
  let qrcode = null
  if (qrcodeRes.qrcodeUrl) {
    qrcode = `${env.ossUrl}/${qrcodeRes.qrcodeUrl}`
  }
  const shareContent = data.cardShareContent.replaceAll('|', ' | ')
  return {
    width: '702rpx',
    height: '1067rpx',
    background: '#fff',
    boxShadow: '0px 17px 34rpx -21rpx rgba(0, 0, 0, 0.1)',
    position: 'relative',
    views: [
      {
        id: 'image_2',
        type: 'image',
        url: imageConfig.posterBackBg,
        css: {
          mode: 'aspectFill',
          width: '702rpx',
          height: '472rpx',
          position: 'absolute',
          top: '0',
          left: '0'
        }
      },
      {
        id: 'rect_1',
        type: 'rect',
        css: [
          {
            color: '#fff',
            position: 'absolute',
            top: '369rpx',
            left: '255rpx',
            width: '205rpx',
            height: '205rpx',
            borderRadius: '100rpx'
          }
        ]
      },
      {
        id: 'image_qrcode',
        type: 'image',
        url: handlePath(qrcode),
        css: {
          mode: 'aspectFill',
          position: 'absolute',
          top: '374rpx',
          left: '260rpx',
          width: '195rpx',
          height: '195rpx',
          zIndex: '1'
        }
      },
      {
        id: 'text_1',
        type: 'text',
        text: '扫码查看海量案例',
        css: [
          {
            fontSize: '24rpx',
            fontWeight: '400',
            color: '#666',
            lineHeight: '1',
            position: 'absolute',
            top: '591rpx',
            left: '0',
            width: '702rpx',
            textAlign: 'center'
          }
        ]
      },
      {
        id: 'text_2',
        type: 'text',
        text: `${data.orgGroupName}`,
        css: [
          {
            fontSize: '36rpx',
            fontWeight: '600',
            color: '#333',
            lineHeight: '1',
            position: 'absolute',
            top: '658rpx',
            left: '0',
            width: '702rpx',
            textAlign: 'center'
          }
        ]
      },
      {
        id: 'share_text_1',
        type: 'text',
        text: shareContent,
        css: [
          {
            fontSize: '30rpx',
            fontWeight: '400',
            color: '#333',
            position: 'absolute',
            top: '730rpx',
            left: '0',
            width: '702rpx',
            height: '208rpx',
            lineHeight: '52rpx',
            maxLines: '5',
            textAlign: 'center'
          }
        ]
      },
      {
        id: 'text_7',
        type: 'text',
        text: `${data.orgName} | ${data.name}`,
        css: [
          {
            fontSize: '24rpx',
            fontWeight: '400',
            color: '#666',
            lineHeight: '1',
            position: 'absolute',
            top: '985rpx',
            left: '0',
            width: '702rpx',
            textAlign: 'center'
          }
        ]
      }
    ]
  }
}

const templateConfig = {
  template1: {
    fnKey: getTemplate1
  },
  template2: {
    fnKey: getTemplate1
  },
  template3: {
    fnKey: getTemplate1
  },
  template4: {
    fnKey: getTemplate1
  },
  template5: {
    fnKey: getTemplate1
  },
  template6: {
    fnKey: getTemplate1
  },
  template7: {
    fnKey: getTemplate7
  }
}

export function getTemplate(data, qrcodeRes = {}) {
  const key = data.tmplType
  const template = templateConfig[key] && templateConfig[key]['fnKey'](data, qrcodeRes)
  if (!template) {
    return ''
  }
  return template
}

// 获取小程序二维码
export function getQrCodeCreate(query = {}) {
  const shareData = handleShareCommonData(query, true)
  // envVersion	string 非必须 要打开的小程序版本。正式版为 RELEASE，体验版为 TRIAL，开发版为 DEVELOP，不传默认正式版
  const envVersion = env.envVersion.toLocaleUpperCase()
  let sharePath = 'pages/discover/Find'
  let _appId = OP_UC_MP_APPID
  // 判断是否为欧铂丽模块
  if (query?.isOboLi) {
    _appId = OP_OBOLI_MP_APPID
    sharePath = 'pages/ouboli/home/Index'
  }

  const consoleStyle = 'color: #fff; background: #2d2d2d; padding:5px; border-radius: 4px;'
  console.info(`%c生成海报分享 sharePage： ${sharePath}`, consoleStyle)
  console.info(`%c生成海报分享 extraData： ${objectToQuery(shareData)}`, consoleStyle)
  console.info(`%c生成海报分享 extraData： ${JSON.stringify(shareData)}`, consoleStyle)

  const originalScene = JSON.stringify(shareData)
  const data = {
    encrypt: true,
    appid: _appId,
    page: sharePath,
    originalScene,
    envVersion,
    width: 500,
    autoColor: true,
    isHyaline: true,
    lineColorR: '67',
    lineColorG: '120',
    lineColorB: '255'
  }
  // 接口文档 http://10.10.1.244:3000/project/43/interface/api/3946
  return request('common/qrCodeCreate', data).then((res) => {
    return res.data || { qrcodeUrl: '' }
  })
}
