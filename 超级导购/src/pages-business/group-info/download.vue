<template>
  <view class="group-info-download">
    <view class="content" v-for="(item, index) in attachmentList" :key="index">
      <view class="left">
        <view class="left-box op-flex-xy-center">
          <sl-image-custom
            :setBgColor="false"
            width="100rpx"
            height="100rpx"
            mode="aspectFit"
            :src="getSuffixImage(item.ossKey)"
          ></sl-image-custom>
        </view>
        <view class="progress">
          <u-line-progress
            :percentage="item.progress"
            :height="5"
            :showText="false"
            v-if="(isImage(item.ossKey) || isVideo(item.ossKey)) && item.progress"
          ></u-line-progress>
        </view>
      </view>
      <view class="right">
        <view class="title">{{ item.name }}</view>
        <view class="btn-box">
          <veiw></veiw>
          <view class="btn down" @click="downloadAttr(item, index)" v-if="isImage(item.ossKey) || isVideo(item.ossKey)">下载</view>
          <view class="btn copy" @click="copyLink(item)">复制链接</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { handlePath } from '@/utils/tools'
import { isImage, isVideo, getOssWatermark } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import env from '@/utils/env'
import { mapGetters } from 'vuex'
const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/attachment-format/`
export default {
  data() {
    return {
      DEFAULT_NO_DATA_IMAGE,
      articleId: '',
      attachmentList: [],
      isWatermark: false,
      ossWatermark: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    userId() {
      return this?.userInfo?.id
    }
  },
  methods: {
    handlePath,
    isImage,
    isVideo,
    getSuffixImage(ossKey) {
      if (!ossKey) {
        return ''
      }
      const ossKeyArr = ossKey.split('.')
      const suffix = ossKeyArr[ossKeyArr.length - 1]
      const SUFFIX = suffix.toUpperCase()
      let path = ''
      if (isImage(ossKey)) {
        path = imageOssPath + 'JPG.png'
        return this.handlePath(path || DEFAULT_NO_DATA_IMAGE, 720)
      }
      if (isVideo(ossKey)) {
        path = imageOssPath + 'MP4.png'
        return this.handlePath(path || DEFAULT_NO_DATA_IMAGE, 720)
      }
      path = imageOssPath + SUFFIX + '.png'
      return this.handlePath(path || DEFAULT_NO_DATA_IMAGE, 720)
    },
    downloadAttr(item, index) {
      this.saveBehavior(item.id)
      const path = isImage(item.fullPath) && this.isWatermark ? item.fullPath + this.ossWatermark : item.fullPath
      this.attachmentList[index]['progress'] = 0
      let fun = 'saveImageToPhotosAlbum'
      if (isVideo(path)) {
        fun = 'saveVideoToPhotosAlbum'
      }
      const downloadTask = uni.downloadFile({
        url: path,
        success: async (res) => {
          if (res.statusCode === 200) {
            if (fun === 'saveImageToPhotosAlbum') {
              uni[fun]({
                filePath: res.tempFilePath,
                success: () => {
                  this.$Toast('下载成功')
                },
                fail: (err) => {
                  this.attachmentList[index]['progress'] = 0
                  // 如果是授权失败，则跳转授权设置页面
                  if (err.errMsg === 'saveImageToPhotosAlbum:fail auth deny') {
                    uni.showModal({
                      title: '提示',
                      content: '若点击不授权，将无法使用保存图片功能',
                      cancelText: '不授权',
                      cancelColor: '#999',
                      confirmText: '去授权',
                      confirmColor: '#f94218',
                      success: (res) => {
                        if (res.confirm) {
                          uni.openSetting({
                            success() {}
                          })
                        } else if (res.cancel) {
                          this.$Toast('已取消')
                        }
                      }
                    })
                  }
                }
              })
            } else {
              uni[fun]({
                filePath: res.tempFilePath,
                success: () => {
                  this.$Toast('下载成功')
                },
                fail: () => {
                  this.attachmentList[index]['progress'] = 0
                  this.$Toast('下载失败！')
                }
              })
            }
          }
        },
        fail: () => {
          this.$Toast('下载失败！')
        }
      })

      downloadTask.onProgressUpdate((res) => {
        this.attachmentList[index]['progress'] = res.progress
      })
    },
    async copyLink(item) {
      // eslint-disable-next-line max-len
      // https://aiuat.oppein.com/superSales/#/pages-common/download-file/index?fileId=929742414875906049&userId=1633138005655224321&fileName=bbb.zip
      const domain = `${process.env.VUE_APP_AIURL}/superSales/#`
      let url = domain + `/pages-common/download-file/index?fileId=${item.id}&userId=${this.userId}&fileName=${item.name}`
      if (!this.isWatermark) {
        url = item.fullPath
      }
      uni.setClipboardData({
        data: url
      })
    },
    async getArticleInfo() {
      try {
        const { status, data, message } = await this.$http('business/selectArticleInfo', {
          id: this.articleId
        })
        if (!status) {
          this.$Toast(message || '列表获取失败')
          return
        }
        const content = data.content ? JSON.parse(data.content) : null
        this.isWatermark = content && content.isWatermark
        this.attachmentList =
          data.attachmentList.map((item) => {
            item.progress = 0
            return item
          }) || []
        console.log('this.attachmentList', this.attachmentList)
      } catch (error) {
        throw new Error(error)
      }
    },
    // 上报下载行为
    async saveBehavior(businessid) {
      try {
        const { status, message } = await this.$http('business/saveBehavior', {
          businessType: 'attachment',
          businessid: businessid,
          actionType: 'download',
          appType: 'C',
          appCode: env.appCode,
          subAppCode: env.subAppCode
        })
        if (!status) {
          this.$Toast(message)
          return
        }
      } catch (error) {
        throw new Error(error)
      }
    }
  },
  onLoad(query) {
    if (query.id) {
      this.articleId = query.id
      this.getArticleInfo()
      this.ossWatermark = getOssWatermark()
    }
  }
}
</script>

<style scope lang="scss">
.group-info-download {
  padding: 24rpx;
  .content {
    display: flex;
    align-items: center;
    justify-content: space-around;
    padding: 32rpx;
    background: #fff;
    border-radius: 12rpx;
    margin-bottom: 24rpx;
    .left {
      width: 160rpx;
      margin-right: 36rpx;
      .left-box {
        width: 160rpx;
        height: 160rpx;
        background: #fafcff;
        border: 1rpx solid #eaeaea;
        border-radius: 12rpx;
      }
      .progress {
        height: 5px;
      }
    }
    .right {
      flex: 1;
      .title {
        white-space: normal;
        word-break: break-word;
      }
      .btn-box {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 24rpx;
      }
      .btn {
        width: 210rpx;
        text-align: center;
        height: 68rpx;
        line-height: 68rpx;
        font-size: 28rpx;
        border-radius: 36rpx;
        font-weight: 400;
        color: #fff;
      }
      .down {
        background: #4378ff;
      }
      .copy {
        background: #43baff;
      }
    }
  }
}
</style>
