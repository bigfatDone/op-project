import {ref} from "vue";import {__GET} from "../service/request";
import {ATTACHMENT_TYPE, ATTACHMENT_TYPE_LOWER_CASE} from "../utils/constant";
import {isMiniprogramH5} from "../utils/uni";
import {useWeiXinJs} from "../stores/weixinjs";
import {dateFormat, fullOssUrl} from "../utils/format";
import {uploadFilePromise} from "../utils/upload";

export const useWxImageUpload = (instance, props) => {
  const { multiple, accept, sizeType, sourceType, businessId } = props;
  const $instance = ref(instance)
  const $count = ref(props.limit)
  const $fileList = ref(props.modelValue)

  if(!$instance.value) {
    $instance.value = useWeiXinJs().instance || null
  }

  function chooseFile() {
    return new Promise((resolve, reject) => {
      switch (accept) {
        case ATTACHMENT_TYPE_LOWER_CASE.IMAGE:
          if(isMiniprogramH5()) {
            wxUploadAndStore()
          } else {
            uni.chooseImage({
              count: multiple ? Math.min($count.value-($fileList.value.length||0), 9) : 1, // 最多可以选择的数量，如果不支持多选则数量为1
              sizeType,
              sourceType,
              success: (data) => doUpload(data, ATTACHMENT_TYPE.IMAGE),
              fail: reject
            })
          }
          break
        case ATTACHMENT_TYPE_LOWER_CASE.VIDEO:
          uni.chooseVideo({
            accept,
            sizeType,
            sourceType,
            success: (files) => doUpload(files, ATTACHMENT_TYPE.VIDEO),
            // success: resolve,
            fail: reject
          })
      }
    })
  }

  function wxUploadImage(localId) {
    return new Promise((resolve, reject) => {
      $instance.value.uploadImage({
        localId, // 需要上传的图片的本地ID，由chooseImage接口获得
        isShowProgressTips: 0, // 默认为1，显示进度提示
        success: function (res) {
          if(res.errMsg === "uploadImage:ok") {
            resolve(res.serverId)
          } else {
            reject(res)
          }
        },
        fail: function (error) {
          reject(error)
        }
      });
    })
  }

  function getTransferMediaId(mediaId) {
    return __GET('/appcenter/wx/cp/media/transferMediaId', {
      type: 'MP',
      configId: import.meta.env.VITE_WX_MP_APP_ID,
      mediaId
    }).then(res => {
      if(res.status) {
        res.data.isImage = ATTACHMENT_TYPE_LOWER_CASE.IMAGE
        res.data.attachmentType = ATTACHMENT_TYPE.IMAGE
        res.data.attachmentFormat = res.data.suffix
        res.data.attachmentName = res.data.name
        res.data.businessType = props.businessType || 'CUSTOMER'
        res.data.prefixUrl = fullOssUrl('')
        res.data.status = 'success'
        return res.data
      }
      uni.showToast({ icon: "fail", title: res.message || "失败了，稍后再试试！"})
      return false
    }).catch(e => {
      if(e && e.data) {
        e.data.status = "fail"
      }
      return e.data || e
    })
  }

  function wxChooseImage() {
    return new Promise((resolve, reject) => {
      $instance.value.chooseImage({
        count: $count.value - ($fileList.value.length || 0) || 9, // 默认9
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

  function wxUploadAndStore() {
    return wxChooseImage().then(async (localIds) => {
      if(!localIds || !Array.isArray(localIds)) {
        return {
          status: "fail",
          message: "选择图片失败!"
        }
      }
      await uni.showLoading({title: '正在上传中...', mask: true})
      const serviceIds = []
      for (let localId of localIds) {
        serviceIds.push(await wxUploadImage(localId))
      }
      if(!serviceIds) {
        uni.hideLoading()
        return uni.showToast({ title: "上传到微信失败，请稍后再试！"})
      }
      const transferPromise = []
      serviceIds.map(mediaId => transferPromise.push(getTransferMediaId(mediaId)))
      return Promise.all(transferPromise)
        .then(files => {
          if(files && files.length) {
            files = files.map(file => {
              file.url = fullOssUrl(file.ossKey)
              return file
            })
            $fileList.value.push(...files)
          }
          return files
        })
        .finally(() => uni.hideLoading());
    }).catch(e => {
      e.status = "fail"
      return e
    })
  }
  function setPathForFile() {
    if (!businessId) return `feedbackForm/${dateFormat(new Date(), 'YYYY_MM_DD')}/${accept}`
    return `feedbackForm/${dateFormat(new Date(), 'YYYY_MM_DD')}/${businessId}/${accept}`
  }

  async function doUpload(res, attachmentType) {
    // 成功选择初始化file
    let files = null
    let tempFile = {}
    if(accept === ATTACHMENT_TYPE_LOWER_CASE.VIDEO) {
      tempFile.lastModified = res.tempFile.lastModified
      tempFile.lastModifiedDate = res.tempFile.lastModifiedDate
      tempFile.name = res.tempFile.name
      tempFile.path = res.tempFile.path
      tempFile.size = res.tempFile.size
      tempFile.type = res.tempFile.type
      tempFile.webkitRelativePath = res.tempFile.webkitRelativePath
      tempFile.path = res.tempFilePath
      res.tempFiles = [tempFile]
    }
    const length = $count.value - $fileList.value.length
    files = Array.prototype.slice.call(res.tempFiles, 0, length)
    await uni.showLoading({title: '正在上传中...', mask: true})
    const promises = []
    for (let i = 0; i < files.length; i++) {
      const _p = uploadFilePromise(files[i], setPathForFile())
      promises.push(_p)
    }
    const _fileList  = await Promise.all(promises).finally(() => uni.hideLoading()) || []
    const _files = _fileList.map((_file, index) => {
      if(attachmentType === ATTACHMENT_TYPE.VIDEO) {
        _file.url = fullOssUrl(_file.ossKey+'?x-oss-process=video/snapshot,t_10000,m_fast')
        _file.source = fullOssUrl(_file.ossKey)
      }
      return {
        attachmentType,
        ossKey: _file.ossKey,
        attachmentName: _file.name,
        businessType: props.businessType || 'CUSTOMER',
        attachmentFormat: getFileSuffix(_file.name),
        prefixUrl: fullOssUrl('') || `${import.meta.env.VITE_OSS_URL}`,
        status: 'success',
        ..._file
      }
    })
    $fileList.value.push(..._files)
  }

  function getFileSuffix(name) {
    if (!name) return  ''
    const _resultNameArr =name.split('.')
    const _length = _resultNameArr.length
    return _resultNameArr[_length-1]
  }

  return {
    chooseFile,
    $fileList
  }

}
