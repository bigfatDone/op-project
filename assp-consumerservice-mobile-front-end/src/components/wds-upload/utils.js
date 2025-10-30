// 后续会对外暴露选中视频文件
import {useWeiXinJs} from "../../stores/weixinjs";
import {__GET} from "../../service/request";
import {ATTACHMENT_TYPE, ATTACHMENT_TYPE_LOWER_CASE} from "../../utils/constant";
import {fullOssUrl} from "../../utils/format";
import {isMiniprogramH5} from "../../utils/uni";

export function chooseFile({ multiple, sizeType, sourceType, maxCount, accept }) {
  return new Promise((resolve, reject) => {
    switch (accept) {
      case ATTACHMENT_TYPE_LOWER_CASE.IMAGE:
        if(isMiniprogramH5()) {
          this.wxUploadAndStore(maxCount)
        } else {
          uni.chooseImage({
            count: multiple ? Math.min(maxCount, 9) : 1, // 最多可以选择的数量，如果不支持多选则数量为1
            sizeType,
            sourceType,
            success: resolve,
            fail: reject
          })
        }
        break
      case ATTACHMENT_TYPE_LOWER_CASE.VIDEO:
        uni.chooseVideo({
          accept,
          sizeType,
          sourceType,
          success: resolve,
          fail: reject
        })
    }
  })
}

let $weixinjs = null

function getInstance() {
  if($weixinjs) {
    return $weixinjs.instance
  }
  $weixinjs = useWeiXinJs()
  return  $weixinjs.instance
}
export function wxUploadImage(localId) {
  $weixinjs = useWeiXinJs()
  return new Promise((resolve, reject) => {
    getInstance().uploadImage({
      localId, // 需要上传的图片的本地ID，由chooseImage接口获得
      isShowProgressTips: 0, // 默认为1，显示进度提示
      success: function (res) {
        resolve(res.serverId)
      },
      fail: function (error) {
        reject(error)
      }
    });
  })
}

export function getTransferMediaId(mediaId) {
  return __GET('/appcenter/wx/cp/media/transferMediaId', {
    type: 'MP',
    configId: import.meta.env.VITE_WX_MP_APP_ID,
    mediaId
  }).then(res => {
    res.data.isImage = ATTACHMENT_TYPE_LOWER_CASE.IMAGE
    res.data.attachmentType = ATTACHMENT_TYPE.IMAGE
    res.data.attachmentFormat = res.data.suffix
    res.data.attachmentName = res.data.name
    res.data.businessType = 'CUSTOMER'
    res.data.status = 'success'
    return res.data
  }).catch(e => {
    if(e && e.data) {
      e.data.status = "fail"
    }
    return e.data || e
  })
}


export function wxChooseImage(count=9) {
  return new Promise((resolve, reject) => {
    wxInstance.chooseImage({
      count: count-this.lists.length || 9, // 默认9
      sizeType: import.meta.env.MODE === "uat"? ['compressed'] : ['original', 'compressed'], // 可以指定是原图还是压缩图，默认二者都有
      sourceType: ['album', 'camera'], // 可以指定来源是相册还是相机，默认二者都有
      success: async (res) => {
        resolve(res.localIds)
      },
      fail: function (e) {
        reject(e)
      }
    })
  })
}

export function wxUploadAndStore(maxCount) {
  return this.wxChooseImage(maxCount).then(async (localIds) => {
    if(!localIds || !Array.isArray(localIds)) {
      return {
        status: "fail",
        message: "选择图片异常!"
      }
    }
    for (let localId of localIds) {
      await uni.showLoading({title: '正在上传中...', mask: true})
      const serverId = await wxUploadImage(localId)
      const item = await getTransferMediaId(serverId)
      item.url = fullOssUrl(item.ossKey)
      // this.$emit('afterRead', { file: [item] });
      uni.hideLoading()
      return { file: [item] }
    }
  }).catch(e => {
    e.status = "fail"
    return e
  })
}
