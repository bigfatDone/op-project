<template>
  <view class="ai-beautify-container">
    <sl-navbar
      type="dark"
      :autoBack="false"
      :showSearchBtn="false"
      @customBack="customBack"
      @customHome="customHome"
      :customStyle="{ bgColor: '#010D25' }"
    ></sl-navbar>
    <view class="ai-beautify-image">
      <view class="ai-beautify-image-container">
        <!-- 目前显示的图片 -->
        <sl-image-custom
          v-if="resultImageList[resultImageIndex]"
          :src="resultImageList[resultImageIndex].url"
          width="100%"
          height="100%"
          mode="aspectFit"
          bgColor="#000000"
          showMenuByLongpress
          isPreview
          isOriginImage
          isNoRemoveParameter
        ></sl-image-custom>
        <view class="prototype-image" v-show="showOriginalImage">
          <sl-image-custom
            :src="originalImage"
            width="100%"
            height="100%"
            bgColor="#000000"
            mode="aspectFit"
            :showLoading="false"
            :showError="false"
          ></sl-image-custom>
        </view>
      </view>
    </view>
    <view class="ai-beautify-processing op-flex op-flex-x-center" v-if="isLoading">
      <view class="op-flex op-flex-xy-center ai-beautify-tips">
        <view class="ai-beautify-tips-text">AI处理中...</view>
        <view class="ai-beautify-tips-cancel" @click="cancelLoad">取消</view>
      </view>
    </view>
    <view class="prototype-image-change op-flex op-flex-between" v-if="!isLoading && curOperate !== 'ai-logo'">
      <!-- 反馈按钮(当处于未编辑状态时不显示反馈) -->
      <view class="op-flex op-flex-y-center" v-if="resultImageIndex > 0">
        <view class="op-m-r-lg" @click="handleFeedback('up')">
          <u-icon name="thumb-up" color="#9E9E9E" size="26"></u-icon>
        </view>
        <view class="op-m-r-lg">
          <u-icon name="thumb-down" color="#9E9E9E" size="26" @click="handleFeedback('down')"></u-icon>
        </view>
        <view>
          <u-icon v-if="collectId" name="star-fill" color="#478aff" size="26" @click="collect()"></u-icon>
          <u-icon v-else name="star" color="#9E9E9E" size="26" @click="collect()"></u-icon>
        </view>
      </view>
      <view v-else>&nbsp;</view>
      <div class="op-flex-y-center">
        <view
          class="chexiao icon-btn-panel op-flex-xy-center"
          v-if="resultImageList.length > 1"
          @click="handlePrev"
          :class="{ disabled: resultImageIndex === 0 }"
        >
          <div class="iconfont icon-chexiao"></div>
        </view>
        <view
          class="chongzuo icon-btn-panel op-flex-xy-center"
          v-if="resultImageList.length > 1"
          @click="handleNext"
          :class="{ disabled: resultImageIndex === resultImageList.length - 1 }"
        >
          <div class="iconfont icon-zhongzuo"></div>
        </view>
        <view
          class="duibi icon-btn-panel op-flex-xy-center"
          @touchstart="prototypeImageChange(true)"
          @touchend="prototypeImageChange(false)"
          v-if="resultImageIndex && resultImageList[resultImageIndex].url !== originalImage"
        >
          <div class="iconfont icon-duibi"></div>
        </view>
        <view v-if="saveShareType === 'alone_share'" class="reupload-btn active op-m-l-lg" @click="goToAiEdit">重传</view>
      </div>
    </view>
    <view class="prototype-image-change op-flex-y-center" v-if="curOperate === 'ai-logo'">
      <!-- logo添加位置操作区 -->
      <div class="op-color-fff op-font-sm">添加位置：</div>
      <view
        class="reupload-btn op-m-l-base"
        v-for="item in logoPositionBtns"
        :key="item.code"
        :class="{ active: logoPosition === item.code }"
        @click="loadLogoPosition(item.code)"
      >
        {{ item.name }}
      </view>
    </view>

    <!-- 底部操作区 -->
    <view class="ai-beautify-footer op-p-lg bottom-btn-safe-padding-bottom">
      <!-- 添加logo -->
      <view v-if="curOperate === 'ai-logo'">
        <view class="ai-beautify-logo-wrapper op-flex op-flex-y-center op-flex-wrap op-flex-between">
          <view class="ai-beautify-logo" v-for="(item, index) in logoBtn" :key="index" @click="loadLogoImage(item.code)">
            <sl-image-custom
              width="300rpx"
              height="88rpx"
              :src="item.btn"
              radius="4"
              :bgColor="curLogoCode === item.code ? '#ffffff' : '#b2b2b2'"
            ></sl-image-custom>
          </view>
          <div class="ai-beautify-logo op-flex-xy-center" @click="loadLogoImage('')">
            <div class="op-color-fff op-font-sm">不使用logo</div>
          </div>
        </view>
        <view class="op-flex op-flex-y-center op-flex-between">
          <view class="cancle-btn footer-btn" @click="cancelLoadLogoImage" style="width: 48%">取消</view>
          <view class="submit-btn footer-btn" @click="confirmLoadLogoImage" style="width: 48%">确认</view>
        </view>
      </view>
      <view v-else-if="curOperate === 'ai-light'">
        <view class="op-p-lg op-flex-y-center op-flex-around">
          <view
            class="ai-beautify-light"
            :class="{ active: lightBtnActive === item.code }"
            v-for="(item, index) in lightBtn"
            :key="index"
            @click="loadBeautifyImage(item.code)"
          >
            <div class="icon-panel op-flex-xy-center">
              <div class="iconfont" :class="[item.icon]"></div>
            </div>
            <div class="light-name">{{ item.name }}</div>
          </view>
        </view>
        <view class="op-flex op-flex-y-center op-flex-between">
          <view class="cancle-btn footer-btn" @click="cancelBeautifyImage" style="width: 48%">取消</view>
          <view class="submit-btn footer-btn" @click="confirmBeautifyImage" style="width: 48%">保存</view>
        </view>
      </view>
      <view v-else>
        <view class="ai-beautify-operation op-flex op-flex-y-center">
          <view
            class="op-flex op-flex-column op-flex-y-center op-m-r-40"
            @click="handleOperate(item)"
            v-for="(item, index) in operateBtn"
            :key="index"
          >
            <view>
              <sl-image-custom width="52rpx" height="52rpx" :src="item.src" bgColor="transparent"></sl-image-custom>
            </view>
            <view class="op-m-t-lg operation-name">{{ item.name }}</view>
          </view>
        </view>
        <view class="op-flex op-flex-y-center op-flex-between">
          <view style="width: 480rpx" class="submit-btn footer-btn" @click="saveImage">保存到相册</view>
          <view style="width: 200rpx" class="submit-btn footer-btn" @click="behaviorShare()">分享</view>
        </view>
      </view>
    </view>

    <div class="collect-success op-flex-y-center" :class="[collectSuccess && 'active']">
      <div class="circle op-flex-xy-center">
        <div class="iconfont icon-case-xuanze"></div>
      </div>
      <div class="op-flex-1 op-m-x-lg">已添加到收藏</div>
      <div class="link op-flex-y-center" @click="goToMyCollects()">
        <span>去看看</span>
        <span class="iconfont icon-xiangyoujiantou1"></span>
      </div>
    </div>

    <FeedbackPopup ref="feedbackPopupRef"></FeedbackPopup>
    <SharePopup
      biType="ai-drawing"
      ref="SharePopup"
      limitBack="AI_DRAW"
      :shareData="shareData"
      :timelineIsShow="false"
      :showDownload="false"
      :posterIsCustom="true"
      @openPoster="openPoster"
    ></SharePopup>
    <PosterPopup ref="PosterPopupRef" :shareData="shareData"></PosterPopup>
    <AiEditUploadPopup ref="aiEditUploadPopupRef" @submit="aiEditUploadPopupSubmit"></AiEditUploadPopup>
  </view>
</template>

<script>
import env from '@/utils/env'
import { Confirm } from '@/utils/dialog'
import { mapGetters } from 'vuex'
import { switchTab, uniRequestPromise, getSetting } from '@/utils/uniapi'
import { repalceCode, removeURLParameter, handlePath, btnCollector } from '@/utils/tools'
import FeedbackPopup from './components/feedbackPopup.vue'
import SharePopup from '@/root-components/share-popup/index.vue'
import PosterPopup from './components/posterPopup.vue'
import AiEditUploadPopup from '../components/ai-edit-upload-popup.vue'
import { uploadMultipleImage } from '@/libs/alioss/uploadFilePublic.js'

const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing`

export default {
  components: {
    AiEditUploadPopup,
    FeedbackPopup,
    SharePopup,
    PosterPopup
  },
  data() {
    return {
      isAlertBeforeUnload: false, // 是否在离开页面时提示用户
      caseDetail: null, // 详情
      resultImageList: [], // 换搭结果图片列表
      resultImageIndex: 0, // 当前图片索引
      collectSuccess: false,
      originalImage: '', // 原始图片
      hdImage: '', // 高清图片
      beautifyImage: '', // 美化图片
      replaceImage: '', // 换搭图片
      removeImage: '', // 消除图片

      // 显示原始图片
      showOriginalImage: false,
      aiDrawSchemeId: '',
      isLoading: false,
      curOperate: '',
      operateBtn: [
        {
          name: 'AI高清',
          code: 'ai-hd',
          src: `${imageOssPath}/beautify/ai-hd.png`
        },
        {
          name: '光效优化',
          code: 'ai-light',
          src: `${imageOssPath}/beautify/ai-light.png`
        },
        {
          name: '添加logo',
          code: 'ai-logo',
          src: `${imageOssPath}/beautify/ai-logo.png`
        },
        {
          name: 'AI换搭',
          code: 'ai-replace',
          src: `${imageOssPath}/beautify/ai-replace.png`
        },
        {
          name: 'AI消除',
          code: 'ai-remove',
          src: `${imageOssPath}/beautify/ai-remove.png`
        }
      ],
      curLogoCode: '',
      logoBtn: [
        {
          code: 'oppein',
          src: `${imageOssPath}/aiLogo/oppein.png`,
          btn: `${imageOssPath}/aiLogo/oppein-btn.png`
        },
        {
          code: 'oppolia',
          src: `${imageOssPath}/aiLogo/oppolia.png`,
          btn: `${imageOssPath}/aiLogo/oppolia-btn.png`
        },
        {
          code: 'oploni',
          src: `${imageOssPath}/aiLogo/oploni.png`,
          btn: `${imageOssPath}/aiLogo/oploni-btn.png`
        },
        {
          code: 'miform',
          src: `${imageOssPath}/aiLogo/miform.png`,
          btn: `${imageOssPath}/aiLogo/miform-btn.png`
        },
        {
          code: 'baunis',
          src: `${imageOssPath}/aiLogo/baunis.png`,
          btn: `${imageOssPath}/aiLogo/baunis-btn.png`
        }
      ],
      logoPosition: 'nw',
      logoPositionBtns: [
        { name: '左上', code: 'nw' },
        { name: '右上', code: 'ne' },
        { name: '左下', code: 'sw' },
        { name: '右下', code: 'se' }
      ],
      lightBtnActive: '',
      lightBtn: [
        { name: '白天', code: 'day', icon: 'icon-baitian' },
        { name: '夕阳', code: 'sunset', icon: 'icon-xiyang' },
        { name: '夜晚', code: 'night', icon: 'icon-yewan' }
      ],
      shareData: {
        drawType: 'draw_blank',
        saveShareType: 'scheme_item_share',
        drawId: '',
        shareType: 'ai-drawing',
        businessType: 'AI_DRAW',
        sourceChannel: '140309656',
        sharePage: 'pages/saleTool/pages-business/ai-drawing/detail',
        fromApplication: 'sale-tool'
      },
      itemId: '',
      collectId: '',
      saveShareType: ''
    }
  },
  computed: {
    ...mapGetters(['systemInfo'])
  },
  methods: {
    // 反馈
    handleFeedback(type) {
      const params = this.caseDetail || {}
      if (!this.caseDetail) {
        if (this.saveShareType === 'alone_share') {
          const url = this.resultImageList[this.resultImageIndex].url
          if (removeURLParameter(url) === this.originalImage) {
            return this.$Toast('当前图片还未经过ai处理，不能进行反馈')
          }
          params.effectAttachments = [this.getImageInfo(removeURLParameter(url))]
          params.originalAttachments = [this.getImageInfo(this.originalImage)]
        } else {
          return this.$Toast('获取详情失败')
        }
      }
      this.$refs.feedbackPopupRef?.show(type, params, this.aiDrawSchemeId)
    },
    // 收藏
    async collect() {
      if (this.collectId) {
        // 取消收藏
        const { status, message } = await this.$http('business/cancelCollect', { id: this.collectId }, { loading: true })
        if (!status) {
          this.$Toast(message || '取消收藏失败')
          return
        }
        this.$Toast('取消收藏成功')
        this.collectId = null
      } else {
        // 收藏
        const params = {
          businessType: 'ai_draw_collect'
          // businessId: this.itemId
        }

        const url = this.resultImageList[this.resultImageIndex].url
        params.originalAttachmentList = [this.getImageInfo(this.originalImage)]
        if (url.includes('?')) {
          try {
            // 如果图片带着logo参数，则需要先下载带logo的图片，再上传到服务器
            const downloadFile = (url) => {
              return new Promise((resolve, reject) => {
                uni.downloadFile({
                  url,
                  success: (downloadRes) => {
                    // console.log('downloadRes', downloadRes)
                    if (downloadRes.statusCode === 200) {
                      resolve(downloadRes.tempFilePath)
                    } else {
                      reject(downloadRes)
                    }
                  },
                  fail: (err) => {
                    console.log('downloadFile err', err)
                    reject(err)
                  }
                })
              })
            }
            // console.log('url', url)
            const downloadUrl = await downloadFile(handlePath(url, 1920, true))
            // console.log('downloadUrl', downloadUrl)
            const { successList, failList } = await uploadMultipleImage({
              fileList: [downloadUrl]
            })
            // console.log('successList', successList)
            if (failList.length > 0) {
              // 处理失败，降级直接去掉logo参数
              params.effectAttachmentList = [this.getImageInfo(removeURLParameter(url))]
            } else {
              params.effectAttachmentList = successList
            }
          } catch (error) {
            // 处理失败，降级直接去掉logo参数
            params.effectAttachmentList = [this.getImageInfo(removeURLParameter(url))]
          }
        } else {
          params.effectAttachmentList = [this.getImageInfo(url)]
        }

        const { status, data, message } = await this.$http('business/saveCollect', params, { loading: true })
        if (!status) {
          this.$Toast(message || '收藏失败')
          return
        }
        // this.$Toast('收藏成功')
        this.collectId = data
        this.collectSuccess = true
        setTimeout(() => {
          this.collectSuccess = false
        }, 3000)
      }
      this.getDetails()
    },
    prototypeImageChange(isShow) {
      this.showOriginalImage = isShow
    },
    cancelLoad() {
      this.isLoading = false
    },
    // #region 添加logo
    // 确认logo
    confirmLoadLogoImage() {
      const logoImage = this.resultImageList.find((x) => !x.save)
      logoImage.save = true
      if (logoImage.type === 'logo' && !logoImage.logo) {
        // 当前没有使用logo时，判断上一个图片是否使用logo
        const lastImage = this.resultImageList[this.resultImageList.length - 2]
        if (lastImage && !lastImage.logo) {
          // 若同样没有，去掉本次操作记录
          this.resultImageList.pop()
        }
      }
      this.resultImageIndex = this.resultImageList.length - 1
      this.curOperate = ''
      this.isAlertBeforeUnload = true
    },
    cancelLoadLogoImage() {
      this.curLogoCode = ''
      this.resultImageList = this.resultImageList.filter((x) => x.save)
      this.resultImageIndex = this.resultImageList.length - 1
      this.curOperate = ''
    },
    // 加载logo
    async loadLogoImage(code, isReload = false) {
      this.curLogoCode = code
      const rs = { origin: '', url: '', type: 'logo', logo: '', code, save: false }
      const logoImage = this.resultImageList.find((x) => x.type === 'logo' && !x.save)
      const lastImage = this.resultImageList[this.resultImageIndex]
      if (logoImage) {
        rs.origin = logoImage.origin
      } else {
        rs.origin = lastImage.url
      }
      if (!code) {
        rs.url = removeURLParameter(rs.origin)
        rs.logo = ''
      } else {
        // 计算水印图片
        this.loading = true
        rs.logo = await this.handleWatermarkImage(removeURLParameter(rs.origin), code)
        rs.url = removeURLParameter(rs.origin) + rs.logo
        this.loading = false
      }
      if (logoImage) {
        this.resultImageList.pop()
      }
      if (!isReload) {
        this.resultImageList.push(rs)
      } else {
        lastImage.logo = rs.logo
        lastImage.url = rs.url
      }
      this.resultImageIndex = this.resultImageList.length - 1
      console.log('logo', rs.url)
    },
    async loadLogoPosition(code) {
      if (this.logoPosition === code) {
        return
      }
      this.logoPosition = code
      this.loadLogoImage(this.curLogoCode)
    },
    async handleWatermarkImage(_path, code) {
      // const _path = removeURLParameter(this.resultImageList[this.resultImageIndex].url)
      const _watermarkImage = `MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/aiLogo/${code}.png`
      const imageInfo = await uniRequestPromise({
        url: `${removeURLParameter(handlePath(_path))}?x-oss-process=image/info`
      })
      const _imageWidth = imageInfo?.ImageWidth?.value || 0
      const _imageHeight = imageInfo?.ImageHeight?.value || 0
      const _fileSize = imageInfo?.FileSize?.value || 0
      // https://help.aliyun.com/zh/oss/user-guide/resize-images-4?spm=a2c4g.11186623.0.0.6a316bd7KUAGlt#section-vt5-1qn-vdb
      // OSS图片压缩、添加水印处理不能超过以下条件
      if (_imageWidth > 16384 || _imageHeight > 16384 || _fileSize > 20 * 1024 * 1024) {
        return _path
      }
      const targetWidth = Math.round(_imageWidth || 500)
      const targetHeight = Math.round(_imageHeight || 500)
      let targetImageSize = Math.max(targetWidth, targetHeight)
      if (targetWidth / targetHeight > 2) {
        targetImageSize = targetHeight
      } else if (targetHeight / targetWidth > 2) {
        targetImageSize = targetWidth
      }
      const imageSize = 450
      const textSize = 8
      // 品牌缩放比例
      const _imageSizeZoom = Math.round((targetImageSize / imageSize) * textSize)
      // 品牌水印右侧、顶部距离距离 g_ne 参数g决定方向
      const imageXY = Math.round(_imageSizeZoom)
      const watermarkImageBase64 = repalceCode(`${_watermarkImage}?x-oss-process=image/resize,p_${_imageSizeZoom}/format,png`)
      const watermarkOssImage = `watermark,image_${watermarkImageBase64},g_${this.logoPosition},x_${imageXY},y_${imageXY}`
      const linkSymbol = (_path.includes('?') ? '' : '?') + (_path.includes('x-oss-process=') ? '/' : 'x-oss-process=image/auto-orient,1/')
      return linkSymbol + watermarkOssImage
    },
    // #endregion
    // 加载高清图
    async loadHighImage() {
      if (!this.originalImage) {
        return this.$Toast('缺少原图')
      }

      try {
        this.isLoading = true
        // 如果原图加过logo，则去掉logobase64
        const ossKey = removeURLParameter(this.resultImageList[this.resultImageIndex].url)
        const { status, message, data } = await this.$http('business/getImageUpscale', { ossKey })
        // 如果点击取消 则返回
        if (!this.isLoading) {
          return
        }
        this.isLoading = false
        if (!status) {
          this.$Toast(message || '获取高清图失败')
          return
        }
        this.hdImage = data
        this.resultImageList.push({
          url: this.hdImage,
          type: 'hd',
          save: true
        })
        this.resultImageIndex = this.resultImageList.length - 1
        // 如果添加logo在高清图之前 生成高清图之后得再次添加logo
        this.loadLogoImage(this.curLogoCode, true)
        this.isAlertBeforeUnload = true
      } catch (e) {
        this.isLoading = false
      }
    },
    // #region 美化图片
    async loadBeautifyImage(lightingType) {
      if (!this.originalImage) {
        return this.$Toast('缺少原图')
      }
      if (!lightingType || this.lightBtnActive === lightingType) {
        return
      }
      this.lightBtnActive = lightingType
      try {
        const lastImage = this.resultImageList[this.resultImageIndex]
        let ossKey = lastImage.url
        if (lastImage.type === 'beautify' && !lastImage.save) {
          // 如果是美化图片，则使用原图
          ossKey = lastImage.origin
          // 如果是当前操作的图片，则使用当前图片
          if (lastImage[lightingType]) {
            lastImage.url = lastImage[lightingType]
            this.beautifyImage = lastImage[lightingType]
            return
          }
        }
        // 如果原图加过logo，则去掉logobase64
        ossKey = removeURLParameter(ossKey)
        this.isLoading = true
        const { status, message, data } = await this.$http('business/getImageBeautify', {
          lightingType: lightingType || this.lightBtnActive,
          ossKey
        })
        // 如果点击取消 则返回
        if (!this.isLoading) {
          return
        }
        this.isLoading = false
        if (!status) {
          this.$Toast(message || '获取美化图失败')
          return
        }
        this.beautifyImage = data
        if (lastImage.type === 'beautify' && !lastImage.save) {
          lastImage[lightingType] = data
          lastImage.url = data
        } else {
          this.resultImageList.push({
            origin: ossKey,
            url: data,
            type: 'beautify',
            [lightingType]: data, // 将结果保存到此类型中，下次相同请求时直接使用
            save: false
          })
          this.resultImageIndex = this.resultImageList.length - 1
        }
        // 如果添加logo在高清图之前 生成高清图之后得再次添加logo
        this.loadLogoImage(this.curLogoCode, true)
      } catch (e) {
        this.isLoading = false
      }
    },
    // 取消美化
    cancelBeautifyImage() {
      this.resultImageList = this.resultImageList.filter((x) => x.save)
      this.resultImageIndex = this.resultImageList.length - 1
      this.curOperate = ''
    },
    // 保存美化
    confirmBeautifyImage() {
      const lastImage = this.resultImageList.find((x) => !x.save)
      lastImage.save = true
      this.resultImageIndex = this.resultImageList.length - 1
      this.curOperate = ''
      this.isAlertBeforeUnload = true
    },
    // #endregion
    handleOperate(item) {
      const { code } = item
      this.curOperate = code
      switch (code) {
        case 'ai-hd':
          this.loadHighImage()
          break
        case 'ai-replace':
          this.$jumpTo({
            name: 'ai-drawing-works-replace',
            params: {
              image: removeURLParameter(this.resultImageList[this.resultImageIndex].url)
            }
          })
          break
        case 'ai-remove':
          this.$jumpTo({
            name: 'ai-drawing-works-remove',
            params: {
              image: removeURLParameter(this.resultImageList[this.resultImageIndex].url)
            }
          })
          break
        default:
          break
      }
    },
    // 分享
    async behaviorShare() {
      btnCollector(`sale-tool-ai-drawing-detail-share`)
      // console.log(this.resultImageList[this.resultImageIndex].url)
      await this.saveShare()
      this.$refs.SharePopup.show()
    },
    async saveShare() {
      const typeMapShareId = {
        scheme_item_share: this.aiDrawSchemeId,
        collect_item_share: this.itemId,
        alone_share: null
      }
      let ossKey = this.resultImageList[this.resultImageIndex].url
      let logoExtra = ''
      // 添加水印logo特殊处理
      if (ossKey.includes('?')) {
        const temp = ossKey.split('?')
        ossKey = temp[0]
        logoExtra = temp[1]
      }
      const params = {
        typeId: typeMapShareId[this.saveShareType],
        type: this.saveShareType,
        attachments: [this.getImageInfo(ossKey)],
        logoExtra
      }
      if (this.saveShareType === 'alone_share') {
        params.originalImageAttachments = [this.getImageInfo(this.originalImage)]
      }
      const { status, data } = await this.$http('business/aiSaveShare', params)
      if (status) {
        this.shareData.drawId = data
      }
    },
    getImageInfo(ossKey) {
      const url = ossKey.split('?')[0]
      const suffix = url.split('.').pop()
      const name = url.split('/').pop()
      return {
        suffix,
        name,
        size: 0,
        ossKey
      }
    },
    openPoster() {
      const prototypeImage = this.prototypeImage || this.originalImage
      this.$refs.PosterPopupRef?.show(prototypeImage, this.resultImageList[this.resultImageIndex].url)
    },
    // 保存到相册
    async saveImage() {
      Confirm({
        title: '温馨提示',
        content: '是否将编辑后图片保存到本地相册？',
        confirmText: '是',
        cancelText: '否',

        confirm: async () => {
          this.$showLoading('正在保存图片')
          const url = this.resultImageList[this.resultImageIndex].url
          const { status } = await this.handleDownloadFile(url.includes('oppein.com') ? url : `${env.ossUrl}/${url}`)
          this.$hideLoading()
          if (!status) {
            return
          }

          this.$Toast('已保存到相册')
        }
      })
    },
    async saveBehavior(ossKey, type) {
      const params = {
        ossKey,
        type,
        aiDrawSchemeItemId: this.itemId
      }
      this.aiDrawSchemeId && (params.aiDrawSchemeId = this.aiDrawSchemeId)
      await this.$http('business/saveAiDrawHighImage', params)
    },
    // 下载图片
    async handleDownloadFile(url) {
      return new Promise(async (resolve) => {
        const saveFile = () => {
          uni.downloadFile({
            url,
            success: (downloadRes) => {
              if (downloadRes.statusCode === 200) {
                uni.saveImageToPhotosAlbum({
                  filePath: downloadRes.tempFilePath,
                  success: () => {
                    // 保存成功 记录生成高清图行为
                    this.hdImage && this.saveBehavior(this.hdImage, 1)
                    // 保存成功 记录生成美化图行为
                    this.beautifyImage && this.saveBehavior(this.beautifyImage, 2)
                    // 保存成功 记录生成ai换搭行为
                    this.replaceImage && this.saveBehavior(this.replaceImage, 3)
                    // 保存成功 记录生成ai消除行为
                    this.removeImage && this.saveBehavior(this.removeImage, 4)
                    this.isAlertBeforeUnload = false
                    resolve({ status: true })
                  },
                  fail: (err) => {
                    if (err?.errMsg.includes('fail auth deny')) {
                      settingModal()
                    } else if (err?.errMsg.includes('fail cancel')) {
                      this.$Toast('已取消保存')
                    } else {
                      this.$Toast(err?.errMsg || 'saveImageToPhotosAlbum: 操作异常')
                    }
                    resolve({ status: false })
                  }
                })
              }
            },
            fail: () => {
              uni.hideLoading()
              this.$Toast('图片下载失败')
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
          settingModal()
        }
      })
    },
    async getDetails() {
      if (!this.itemId) {
        return
      }
      const { status, message, data } = await this.$http('business/getSelectById', { id: this.itemId }, { loading: true })
      if (!status) {
        this.$Toast(message || '获取绘图详情失败')
        return
      }
      // this.collectId = data?.collectId
      this.caseDetail = data
      // 数据兼容反馈点赞
      this.caseDetail.itemId = this.itemId
      this.caseDetail.styleCode = data?.decorationStyle
      this.caseDetail.spaceCode = data?.spaceType
      this.caseDetail.effectAttachments = data?.effectAttachmentsList
    },
    handlePrev() {
      if (this.resultImageIndex > 0) {
        this.resultImageIndex--
      }
    },
    handleNext() {
      if (this.resultImageIndex < this.resultImageList.length - 1) {
        this.resultImageIndex++
      }
    },
    goToAiEdit() {
      this.$refs.aiEditUploadPopupRef.show()
    },
    aiEditUploadPopupSubmit(data) {
      this.originalImage = data
      this.resultImageList = [{ type: 'origin', url: this.originalImage, save: true }]
      this.isAlertBeforeUnload = false
    },
    goToMyCollects() {
      this.$jumpTo({
        name: 'ai-drawing-works-list',
        params: {
          currentTab: 'collect'
        }
      })
    },
    customBack() {
      // 是否放弃当前修改？
      if (this.isAlertBeforeUnload) {
        Confirm({
          content: '是否放弃当前修改？',
          cancelText: '取消',
          confirmText: '放弃',
          confirm: async () => {
            this.$back()
          }
        })
      } else {
        this.$back()
      }
    },
    customHome() {
      if (this.isAlertBeforeUnload) {
        Confirm({
          content: '是否放弃当前修改？',
          cancelText: '取消',
          confirmText: '放弃',
          confirm: async () => {
            switchTab('home')
          }
        })
      } else {
        switchTab('home')
      }
    }
  },
  onLoad(options) {
    // 用于存储原图
    this.originalImage = decodeURIComponent(options?.image)
    this.resultImageList = [{ url: this.originalImage, type: 'origin', save: true }]
    this.resultImageIndex = 0
    // ai绘图id
    this.aiDrawSchemeId = options?.aiDrawSchemeId
    this.shareData.drawId = options?.aiDrawSchemeId || ''
    this.prototypeImage = options?.prototypeImage
    this.itemId = options?.itemId && options.itemId !== 'null' && options.itemId !== 'undefined' ? options.itemId : ''
    this.saveShareType = options?.saveShareType
    this.shareData.saveShareType = options?.saveShareType
    this.getDetails()

    uni.$on('ai-replace-success', (data) => {
      this.isAlertBeforeUnload = true
      this.replaceImage = data
      this.resultImageList.push({ url: data, type: 'replace', save: true })
      this.resultImageIndex = this.resultImageList.length - 1
    })
    uni.$on('ai-remove-success', (data) => {
      this.isAlertBeforeUnload = true
      this.removeImage = data
      this.resultImageList.push({ url: data, type: 'remove', save: true })
      this.resultImageIndex = this.resultImageList.length - 1
    })
  },
  onUnload() {
    uni.$off('ai-replace-success')
    uni.$off('ai-remove-success')
  }
}
</script>

<style lang="scss" scoped>
.ai-beautify-container {
  height: 100vh;
  background: #000000;
  .ai-beautify-image {
    height: calc((100vh - 90px) * 0.6);
    overflow: hidden;
    position: relative;
    .ai-beautify-image-container {
      width: 100%;
      height: 100%;
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
    }
  }
  .ai-beautify-processing {
    margin-top: 24rpx;
    position: relative;
  }
  .prototype-image-change {
    margin: 24rpx 36rpx 0;
  }

  .prototype-image {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    z-index: 1;
  }
  .ai-beautify-tips {
    width: 440rpx;
    padding: 6rpx 0rpx;
    background: #9e9e9e;
    border-radius: 28rpx;
    font-size: 28rpx;
    color: #fff;
    .ai-beautify-tips-text {
      width: 300rpx;
      border-right: 2rpx solid #fff;
      text-align: center;
    }
    .ai-beautify-tips-cancel {
      width: 120rpx;
      text-align: center;
    }
  }
  .ai-beautify-operation {
    padding: 24rpx 0 48rpx;

    .operation-name {
      font-size: 28rpx;
      color: #fff;
      text-align: center;
    }
  }

  .ai-beautify-logo-wrapper {
    width: 100%;
    box-sizing: border-box;
    padding: 24rpx 36rpx 18rpx 36rpx;
    height: 280rpx;
    overflow: scroll;
    .ai-beautify-logo {
      width: 48%;
      margin-bottom: 30rpx;
    }
  }
  .ai-beautify-light {
    .icon-panel {
      width: 74rpx;
      height: 74rpx;
      background-color: rgba(255, 255, 255, 0.13);
      border-radius: 37rpx;
      color: #fff;
      .iconfont {
        font-size: 50rpx;
      }
    }
    .light-name {
      margin-top: 16rpx;
      font-size: 28rpx;
      text-align: center;
      color: #fff;
    }

    &.active {
      .icon-panel {
        background-image: linear-gradient(90deg, #3ba9ff 0%, #7350ff 100%);
      }
      .light-name {
        color: #a7bfff;
      }
    }
  }

  // 底部操作区
  .ai-beautify-footer {
    position: fixed;
    width: 100%;
    bottom: 0;
    z-index: 9;
    box-sizing: border-box;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 36rpx 36rpx 0 0;
    .footer-btn {
      line-height: 88rpx;
      border-radius: 44rpx;
      font-size: 32rpx;
      text-align: center;
      color: #fff;
    }
    .submit-btn {
      background-image: linear-gradient(90deg, #478aff 0%, #7350ff 100%);
    }
    .cancle-btn {
      background: rgba(255, 255, 255, 0.2);
    }
  }
}
.icon-btn-panel {
  margin-left: 24rpx;
  color: #fff;
  .iconfont {
    font-size: 40rpx;
  }
  &.disabled .iconfont {
    opacity: 0.5;
  }
}
.reupload-btn {
  padding: 8rpx 16rpx;
  border-radius: 8rpx;
  font-size: 24rpx;
  color: #fff;
  &.active {
    background-image: linear-gradient(90deg, #3bdeff 0%, #7235ff 100%);
  }
}

.collect-success {
  position: fixed;
  top: -120rpx;
  left: 0;
  right: 0;
  background-color: #fff;
  transition: all 0.5s ease-in-out;
  height: 120rpx;
  padding: 0 24rpx;
  &.active {
    top: 0;
  }
  .circle {
    width: 50rpx;
    height: 50rpx;
    border-radius: 50%;
    background-image: linear-gradient(90deg, #478aff 0%, #7350ff 100%);
    color: #fff;
  }
  .link {
    color: #478aff;
  }
}
</style>
