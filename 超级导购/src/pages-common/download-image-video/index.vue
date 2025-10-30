<template>
  <view id="downloadImageVideo">
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <u-checkbox-group v-model="checks">
      <view class="image-list op-flex-between">
        <view v-for="(item, index) in images" :key="index" class="image-li">
          <view class="image-box">
            <view @click="imageCheckChange(item.url)" style="position: relative">
              <sl-image-custom
                width="100%"
                height="220rpx"
                :src="item.url"
                radius="6rpx"
                :watermark="true"
                :watermarkImage="downloadIVMpCodeUrl"
                v-if="isImage(item.url)"
              ></sl-image-custom>
              <sl-video videoWidth="100%" videoHeight="220rpx" :isShow="true" :src="item.url" v-else></sl-video>
              <view :class="showMask(item) ? 'box-mask' : ''" class="op-text-center op-color-fff op-font-30">
                <view v-if="item.downloadStatus === 'waiting'" class="mask-text">等待下载</view>
                <view v-if="item.downloadStatus === 'success'" class="mask-text">下载完成</view>
              </view>
            </view>
            <view class="image-checkbox op-m-t-10" v-if="item.downloadStatus === 'undo'">
              <u-checkbox :name="item.url" shape="circle" @change="imageCheckChange(item.url)"></u-checkbox>
            </view>
            <view class="image-progress" v-if="item.downloadStatus === 'downloading'">
              <u-line-progress height="10" :percentage="item.progress" showText activeColor="#4378ff"></u-line-progress>
            </view>
            <sl-loading v-if="item.downloadStatus === 'downloading'" v-model="item.loading" scale="0.6"></sl-loading>
          </view>
        </view>
        <!-- 用来占位的 -->
        <view class="image-li hide" v-for="otherItem in 3 - (images.length % 3)" :key="otherItem"></view>
      </view>
    </u-checkbox-group>
    <view class="ding"></view>
    <view class="foot-fixed">
      <view class="checkbox-box">
        <u-checkbox-group v-model="allCheck">
          <u-checkbox @change="checkChangeAll" name="all" shape="circle" label="全选"></u-checkbox>
        </u-checkbox-group>
      </view>
      <view style="flex: 1">
        <u-button color="#4378ff" @click="download">批量下载</u-button>
      </view>
    </view>
    <!-- 弹窗 -->
    <u-modal width="700rpx" :show="showModal" :showCancelButton="true" @confirm="modalConfirm" @cancel="showModal = false">
      <view class="slot-content">
        <view class="op-p-b-20">
          <u-text text="下载图片是否带二维码？" align="center" color="#333" bold :size="16"></u-text>
        </view>
        <u-radio-group v-model="radiovalue" placement="column">
          <u-radio :customStyle="{ marginBottom: '8px' }" label="带二维码（适用朋友圈传播）" name="qrcode"></u-radio>
          <u-radio :customStyle="{ marginBottom: '8px' }" label="不带二维码（适用抖音等公域传播）" name="noqrcode"></u-radio>
        </u-radio-group>
      </view>
    </u-modal>
  </view>
</template>
<script>
// 只支持图片和视频的下载
import { handlePath, removeURLParameter, btnCollector, handleWatermark, isImage, isVideo, asyncdDelay } from '@/utils/tools'
import { getSetting } from '@/utils/uniapi'

export default {
  data() {
    return {
      images: [], // 只需要传入路径 ['xxx.jpg','xxx.mpc']
      checks: [],
      allCheck: [],
      biType: 'group-case',
      // 是否正在下载
      downloadLoading: false,
      // 名片信息
      callingCardInfo: null,
      // 检查水印标记
      intervalTimer: null,
      // canvas节点
      canvasNode: null,
      // 各模块存储的水印二维码
      downloadIVMpCodeUrl: '',
      showModal: false, // 选择是否有水印的下载弹框
      radiovalue: 'qrcode'
    }
  },
  methods: {
    isImage,
    isVideo,
    imageCheckChange(e) {
      if (this.checks.includes(e)) {
        this.checks.splice(this.checks.indexOf(e), 1)
      } else {
        this.checks.push(e)
      }
      if (this.checks.length === this.images.length) {
        this.allCheck = ['all']
      } else {
        this.allCheck = []
      }
    },
    checkChangeAll(e) {
      if (e) {
        this.checks = this.images.map((item) => item.downloadStatus === 'undo' && item.url)
      } else {
        this.checks = []
      }
    },
    showMask(item) {
      if (item.downloadStatus === 'waiting' || item.downloadStatus === 'success') {
        return true
      }
      return false
    },
    async modalConfirm() {
      this.downloadLoading = true
      this.biType && btnCollector(`sale-tool-${this.biType}-detail-download`)
      this.$showLoading('下载中')
      setTimeout(() => uni.hideLoading(), 500)
      this.images.forEach((item) => {
        if (this.checks.includes(item.url)) {
          item.downloadStatus = 'waiting'
        }
      })
      if (!this.checks.length) {
        this.downloadLoading = false
        return
      }
      const checkLength = this.checks.length
      let downloadLength = 0
      while (checkLength > downloadLength) {
        this.showModal = false
        const res = await this.handleDownloadFile(this.checks[downloadLength], downloadLength)
        res && downloadLength++
        if (downloadLength === checkLength) {
          this.$Toast('保存成功')
          this.downloadLoading = false
          this.images.forEach((item) => {
            item.downloadStatus = 'undo'
          })
          setTimeout(() => {
            this.checks = []
            this.allCheck = []
          }, 2000)
        }
      }
    },
    async download() {
      if (!this.checks.length) {
        this.$Toast('请选择要下载的图片或视频')
        return
      }
      if (this.downloadLoading) {
        return
      }
      // 如果没有小程序码 不弹框
      if (!this.downloadIVMpCodeUrl) {
        this.radiovalue = 'noqrcode'
        this.modalConfirm()
        return
      }
      this.showModal = true
      this.radiovalue = 'qrcode'
      // this.downloadLoading = true
      // this.biType && btnCollector(`sale-tool-${this.biType}-detail-download`)
      // this.$showLoading('下载中')
      // setTimeout(() => uni.hideLoading(), 500)
      // this.images.forEach((item) => {
      //   if (this.checks.includes(item.url)) {
      //     item.downloadStatus = 'waiting'
      //   }
      // })
      // if (!this.checks.length) {
      //   this.downloadLoading = false
      //   return
      // }

      // const checkLength = this.checks.length
      // let downloadLength = 0
      // while (checkLength > downloadLength) {
      //   const res = await this.handleDownloadFile(this.checks[downloadLength], downloadLength)
      //   res && downloadLength++
      //   if (downloadLength === checkLength) {
      //     this.$Toast('保存成功')
      //     this.downloadLoading = false
      //     this.images.forEach((item) => {
      //       item.downloadStatus = 'undo'
      //     })
      //     setTimeout(() => {
      //       this.checks = []
      //       this.allCheck = []
      //     }, 2000)
      //   }
      // }
    },
    // 获取canvas实例
    getElementContext(id) {
      const that = this
      return new Promise((resolve) => {
        const query = uni.createSelectorQuery().in(that)
        const selectId = `#${id}`
        query
          .select(selectId)
          .fields({ node: true, size: true })
          .exec((res) => {
            resolve(res[0].node)
          })
      })
    },
    // 获取图片实例
    createImage(src) {
      return new Promise(async (resolve) => {
        const img = this.canvasNode.createImage()
        img.src = src
        img.onload = () => {
          resolve(img)
        }
      })
    },
    // 下载附件
    async handleDownloadFile(url, index) {
      let currentDownload = null
      this.images.forEach((image) => {
        if (url.includes(image.url)) {
          currentDownload = image
        }
      })
      let fun = 'saveImageToPhotosAlbum'
      let _url = url
      if (!isImage(url)) {
        fun = 'saveVideoToPhotosAlbum'
      } else if (!_url.includes('watermark=no')) {
        _url = await handleWatermark({ path: url, watermarkImage: this.radiovalue === 'noqrcode' ? '' : this.downloadIVMpCodeUrl })
      }
      return new Promise(async (resolve) => {
        const resetFile = () => {
          this.downloadLoading = false
          if (currentDownload) {
            this.$set(currentDownload, 'progress', 0)
            this.$set(currentDownload, 'downloadStatus', 'undo')
          }
        }
        const saveFile = () => {
          // 初始化画布大小
          const downloadTask = uni.downloadFile({
            url: _url,
            timeout: 600000, // 下载10分钟超时
            success: async (res) => {
              // 下载成功
              if (res.statusCode === 200) {
                if (currentDownload) {
                  this.$set(currentDownload, 'progress', 100)
                  await asyncdDelay(200)
                  this.$set(currentDownload, 'downloadStatus', 'success')
                }
                if (fun === 'saveImageToPhotosAlbum') {
                  uni.saveImageToPhotosAlbum({
                    filePath: res.tempFilePath,
                    success: () => {
                      resolve(true)
                    },
                    fail: (err) => {
                      btnCollector('sale-tool-download-error', { error: err, type: 'saveImageToPhotosAlbum' })
                      resetFile()
                      if (err?.errMsg.includes('fail auth deny')) {
                        settingModal()
                      } else if (err?.errMsg.includes('fail cancel')) {
                        this.$Toast('已取消保存')
                      } else {
                        this.$Toast(err?.errMsg || 'saveImageToPhotosAlbum: 操作异常')
                      }
                    }
                  })
                } else {
                  uni.saveVideoToPhotosAlbum({
                    filePath: res.tempFilePath,
                    success: () => {
                      uni.hideLoading()
                      resolve(true)
                    },
                    fail: (err) => {
                      btnCollector('sale-tool-download-error', { error: err, type: 'saveVideoToPhotosAlbum' })
                      resetFile()
                      if (err?.errMsg.includes('fail auth deny')) {
                        settingModal()
                      } else if (err?.errMsg.includes('fail cancel')) {
                        this.$Toast('已取消保存')
                      } else {
                        this.$Toast(err?.errMsg || 'saveVideoToPhotosAlbum: 操作异常')
                      }
                    }
                  })
                }
              } else if (res.statusCode === 404) {
                const _errorUrl = this.checks[index]
                btnCollector('sale-tool-download-error', { error: res, url: _url, errorUrl: _errorUrl, type: 'downloadFile' })
                resetFile()
                let _errorMessage = `${res.statusCode}: [OSS]下载资源不存在`
                if (isImage(_errorUrl) && !this.checks[index].includes('watermark=no')) {
                  this.checks[index] = removeURLParameter(this.checks[index]) + '?watermark=no'
                  _errorMessage = `${res.statusCode}: [OSS]资源获取异常，请重新点击下载`
                }
                this.$Toast(_errorMessage)
              } else {
                const _errorUrl = this.checks[index]
                btnCollector('sale-tool-download-error', { error: res, url: _url, errorUrl: _errorUrl, type: 'downloadFile' })
                resetFile()
                this.$Toast(`${res.statusCode}: [OSS]下载异常，请重试下载`)
              }
            },
            fail: (err) => {
              btnCollector('sale-tool-download-error', { error: err, type: 'downloadFile' })
              this.$Toast(err?.errMsg || 'downloadFile: 下载失败，请稍后重试')
              resetFile()
            }
          })
          downloadTask.onProgressUpdate((res) => {
            const progress = res?.progress || 0
            if (currentDownload) {
              if (progress % 5 === 0) {
                this.$set(currentDownload, 'progress', progress)
                this.$set(currentDownload, 'downloadStatus', 'downloading')
              }
            }
          })
        }

        // 无授权提醒
        const settingModal = () => {
          uni.showModal({
            title: '提示',
            content: '检测到您没有打开相册保存权限，请打开权限后重新操作下载！',
            cancelText: '拒绝授权',
            cancelColor: '#666',
            confirmText: '去授权',
            confirmColor: '#4367FF',
            success: (res) => {
              if (res.confirm) {
                uni.openSetting({
                  success() {}
                })
              } else if (res.cancel) {
                this.$Toast('已取消授权')
                resetFile()
              }
            }
          })
        }

        // 获取用户已授权设置
        const setting = await getSetting()
        // 获取相册授权设置: undefined[未初始化]、true[已授权]、false[已拒绝授权]
        const writePhotosAlbum = setting?.['scope.writePhotosAlbum']
        // 已授权 or 未初始化，先执行[saveImageToPhotosAlbum,saveVideoToPhotosAlbum]，微信自动询问用户权限
        if (writePhotosAlbum || writePhotosAlbum === undefined) {
          saveFile()
        } else {
          resetFile()
          settingModal()
        }
      })
    },
    // 绘制图片
    drawImageCustom(ctx, { src, x, y, width, height }) {
      return new Promise(async (resolve) => {
        const imageEl = await this.createImage(src)
        ctx.drawImage(imageEl, x, y, width, height)
        resolve()
      })
    },
    // 获取名片信息
    async getBizcard() {
      const { status, data } = await this.$http('callingCard/getBizcard', {})
      if (!status) {
        return
      }
      this.callingCardInfo = data || {}
    }
  },
  async onLoad(options) {
    await this.getBizcard()
    this.$showLoading('正在加载')
    this.downloadIVMpCodeUrl = this.$storage.getItem('downloadIVMpCodeUrl') || ''
    this.$hideLoading()
    const data = Array.from(new Set(this.$storage.getItem('downloadIV') || []))
    const fileData = data.reduce(
      (prev, next) => {
        const pro = [
          'MATERIAL',
          'PRODUCT',
          'product',
          'HAO_WU',
          'CMS_BRAND_CULTURE',
          'CMS_CERTIFICATE_MANUAL',
          'DESIGN_CASE',
          'TEMPLATE_CASE',
          'GUILEITUIJIAN_CASE'
        ].includes(options?.businessType)
        const fileUrl = removeURLParameter(handlePath(next, 720, pro))
        if (!prev.fileMapList[fileUrl]) {
          prev.fileList.push({ url: fileUrl, progress: 0, downloadStatus: 'undo', loading: true })
          prev.fileMapList[fileUrl] = fileUrl
        }
        return prev
      },
      { fileList: [], fileMapList: {} }
    )
    this.images = fileData.fileList.filter((item) => this.isImage(item.url) || this.isVideo(item.url))
    this.biType = options?.biType
    this.allCheck = ['all']
    this.checkChangeAll(true)
  }
}
</script>
<style lang="scss" scoped>
.image-list {
  width: 100%;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  padding: 24rpx;
  .image-li {
    width: calc((100% - 48rpx) / 3);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 24rpx;
    .image-box {
      // width: 200rpx;
      width: 100%;
      position: relative;
      border-radius: 6rpx;
      overflow: hidden;
      .box-mask {
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        position: absolute;
        background-color: rgba(0, 0, 0, 0.3);
        .mask-text {
          line-height: 200rpx;
        }
      }
      .image-checkbox {
        position: absolute;
        right: 0;
        top: 0;
      }
      .image-progress {
        position: absolute;
        left: 0;
        bottom: 4rpx;
        width: 100%;
      }
    }
  }
}
.ding {
  height: 100rpx;
}
.foot-fixed {
  background: #fff;
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  .checkbox-box {
    padding: 0 36rpx;
  }
}
</style>

<style></style>
