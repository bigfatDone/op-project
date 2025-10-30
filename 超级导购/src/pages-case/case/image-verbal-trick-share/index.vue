<template>
  <view class="op-pages__image-verbal-trick-share">
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <view class="verbal-trick-content" v-if="speechData">
      <text>{{ speechData.shareSpeech }}</text>
      <view style="width: 400rpx; margin: auto" class="op-m-t-40 op-p-t-30">
        <u-button type="primary" shape="circle" @click="$copyText(speechData.shareSpeech, '', false, '已复制话术')">复制话术</u-button>
      </view>
    </view>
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
                v-if="checkSuffix(item.url, ['png', 'jpg', 'jpeg', 'gif'])"
              ></sl-image-custom>
              <sl-video videoWidth="100%" videoHeight="220rpx" :isShow="true" :src="item.url" v-else></sl-video>
              <view :class="showMask(item) ? 'box-mask' : ''" class="op-text-center op-color-fff op-font-30">
                <view v-if="item.downloadStatus === 'waiting'" class="mask-text">等待下载</view>
                <view v-if="item.downloadStatus === 'success'" class="mask-text">下载完成</view>
              </view>
            </view>
            <view class="image-checkbox op-m-t-10" v-if="item.downloadStatus === 'undo'">
              <u-checkbox :name="item.url" shape="circle"></u-checkbox>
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
    <!-- 底部分享区占位 -->
    <view class="foot-fixed bottom-btn-safe-padding-bottom">
      <view class="checkbox-box">
        <u-checkbox-group v-model="allCheck">
          <u-checkbox @change="checkChangeAll" name="all" shape="circle" label="全选"></u-checkbox>
        </u-checkbox-group>
      </view>
      <view style="width: 420rpx">
        <u-button color="#4378ff" shape="circle" @click="downloadClick">批量下载并复制话术</u-button>
      </view>
    </view>
    <SharePoster
      ref="sharePosterRef"
      :shareData="options.shareData"
      :modeType="options.modeType"
      :biType="options.biType"
      :getImageUrl="true"
      @posterConfirm="posterConfirm"
    ></SharePoster>

    <!-- 弹窗 -->
    <u-modal width="700rpx" :show="showModal" :showCancelButton="true" @confirm="modalConfirm" @cancel="showModal = false">
      <view class="slot-content">
        <view class="op-p-b-20">
          <u-text text="将默认批量下载无水印原图，是否立即下载？" align="center" color="#333" bold :size="16"></u-text>
        </view>
        <u-radio-group v-model="radiovalue" placement="column">
          <u-radio :customStyle="{ marginBottom: '8px' }" label="是，下载无水印原图" name="noqrcode"></u-radio>
          <u-radio :customStyle="{ marginBottom: '8px' }" label="否，下载带个人二维码图片" name="qrcode"></u-radio>
        </u-radio-group>
      </view>
    </u-modal>
  </view>
</template>
<script>
// 只支持图片和视频的下载
import { handlePath, removeURLParameter, btnCollector, handleWatermark, isImage, asyncdDelay } from '@/utils/tools'
import { getSetting } from '@/utils/uniapi'
import { Alert } from '@/utils/dialog'

import SharePoster from '@/root-components/share-poster'

export default {
  components: { SharePoster },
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
      options: null,
      // 配置在后台的话术
      speechData: null,
      // 每次下载额外下载的海报图url
      posterUrl: null,
      showModal: false, // 选择是否有水印的下载弹框
      radiovalue: 'noqrcode'
    }
  },
  methods: {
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
    modalConfirm() {
      // 海报图存在则直接下载
      if (this.posterUrl) {
        this.showModal = false
        this.download()
      } else {
        this.showModal = false
        // 获取案例模块海报图 通过posterConfirm告知成功
        this.$refs.sharePosterRef.openPoster()
      }
      this.$copyText(this.speechData.shareSpeech, '', false, '')
    },
    // 点击批量下载
    downloadClick() {
      if (!this.checks.length) {
        return
      }
      this.showModal = true
      this.radiovalue = 'noqrcode'
      // // 海报图存在则直接下载
      // if (this.posterUrl) {
      //   this.download()
      // } else {
      //   // 获取案例模块海报图 通过posterConfirm告知成功
      //   this.$refs.sharePosterRef.openPoster()
      // }
      // this.$copyText(this.speechData.shareSpeech, '', false, '')
    },
    // 海报生成成功或者失败
    posterConfirm({ status, posterUrl }) {
      if (status) {
        this.posterUrl = posterUrl
      }
      this.download()
    },
    async download() {
      if (this.downloadLoading) {
        return
      }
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
        const res = await this.handleDownloadFile(this.checks[downloadLength], downloadLength)
        res && downloadLength++
        if (downloadLength === checkLength) {
          if (this.posterUrl) {
            this.savePosterUrl()
          } else {
            this.$Toast('已保存图片并复制话术')
            this.downloadLoading = false
          }
          setTimeout(() => {
            this.checks = []
            this.allCheck = []
          }, 2000)
        }
      }
    },
    /**
     * 保存海报
     * */
    savePosterUrl() {
      /* #ifdef MP-WEIXIN */
      uni.saveImageToPhotosAlbum({
        filePath: this.posterUrl,
        success: () => {
          this.$Toast('已保存图片并复制话术')
          this.downloadLoading = false
        },
        fail: (err) => {
          this.downloadLoading = false
          btnCollector('sale-tool-download-error', { error: err, type: 'savePosterUrl:saveVideoToPhotosAlbum' })
          if (err?.errMsg.includes('fail auth deny')) {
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
                }
              }
            })
          } else if (err?.errMsg.includes('fail cancel')) {
            this.$Toast('已取消保存')
          } else {
            this.$Toast(err?.errMsg || 'saveImageToPhotosAlbum: 操作异常')
          }
        }
      })
      /* #endif */
      /* #ifndef MP-WEIXIN */
      Alert('请右键图片保存')
      /* #endif */
    },
    // 判断是图片还是视频
    checkSuffix(url = '', list = []) {
      if (url.indexOf('?') > -1) {
        url = url.split('?')[0]
      }
      const suffix = url.split('.').pop()
      let tmp = suffix.toLocaleLowerCase()
      if (tmp.includes('.')) {
        tmp = tmp.split('.')[1]
      }
      return list.includes(tmp)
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
        if (image.url === url) {
          currentDownload = image
        }
      })
      let fun = 'saveImageToPhotosAlbum'
      let _url = url
      if (!isImage(url)) {
        fun = 'saveVideoToPhotosAlbum'
      } else if (!_url.includes('watermark=no')) {
        _url = await handleWatermark({
          path: url,
          watermarkImage: this.radiovalue === 'noqrcode' ? '' : this.downloadIVMpCodeUrl
        })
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
    },
    // 获取海报顶部内容及分享话术
    async getPostTitleAndSpeech() {
      let module = this.modeType || this.options?.businessType || this.options?.biType || ''
      if (
        module === 'product' ||
        module === 'CMS_DJJ_ALBUM' ||
        module === 'CMS_59800' ||
        module === 'CMS_OPPEIN_HM_PRODUCT' ||
        module === 'renovation_treasure_box' ||
        module === 'service_main_promotion_taocan'
      ) {
        module = 'good-things'
      }
      if (!module) {
        return {}
      }
      const { status, data } = await this.$http(
        'common/getSharePosterDetail',
        {
          module
        },
        {
          hasToast: false
        }
      )
      if (status) {
        // 本地案例中的分享话术字段 若存在则不取配置的数据
        if (this.options?.shareSpeech) {
          data.shareSpeech = this.options?.shareSpeech
        }
        this.speechData = data
        return data
      } else {
        return {}
      }
    }
  },
  async onLoad() {
    const options = this.$storage.getItem('downloadIVMpOptions') || {}
    await this.getBizcard()
    this.$showLoading('正在加载')
    this.downloadIVMpCodeUrl = this.$storage.getItem('downloadIVMpCodeUrl') || ''
    this.$hideLoading()
    const data = this.$storage.getItem('downloadIV') || []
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
    this.images = fileData.fileList
    this.biType = options?.biType
    this.options = options
    this.getPostTitleAndSpeech()
  }
}
</script>
<style lang="scss" scoped>
.op-pages__image-verbal-trick-share {
  padding-bottom: 160rpx;
  .verbal-trick-content {
    padding: 36rpx 0;
    margin: 24rpx;
    background-color: #fff;
    border-radius: 12rpx;
    text-align: center;
    color: #333333;
    font-size: 30rpx;
    font-weight: 400;
    line-height: 50rpx;
  }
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
  .foot-fixed {
    background: #fff;
    position: fixed;
    padding-top: 24rpx;
    padding-left: 24rpx;
    padding-right: 24rpx;
    bottom: 0;
    left: 0;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    box-sizing: border-box;
    z-index: 100;
    .checkbox-box {
      padding: 0 36rpx;
    }
  }
}
</style>
