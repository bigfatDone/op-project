<template>
  <view class="ai-drawing-works-container">
    <sl-navbar type="dark" :showSearchBtn="false" :customStyle="{ bgColor: '#010D25' }"></sl-navbar>
    <view class="op-p-lg">
      <view class="works-list">
        <!-- <view class="works-item">
          <view class="works-item-label op-m-b-lg">原图</view>
          <view class="works-item-image-container">
            <view>
              <sl-image-custom
                v-if="prototypeImage"
                width="654rpx"
                height="488rpx"
                radius="12rpx"
                :src="prototypeImage"
                bgColor="#f5f5f5"
                showMenuByLongpress
                isPreview
                isOriginImage
              ></sl-image-custom>
            </view>
          </view>
        </view> -->
        <view class="works-item">
          <view class="works-item-label op-m-b-lg">效果图</view>
          <view class="works-item-image-container" v-if="worksDetail.status === 1 || worksDetail.status === 3">
            <view class="works-item-fail op-relative" v-if="worksDetail.status === 1">
              <GenerateFail :scale="1.5" />
            </view>
            <view v-else-if="worksDetail.status === 3">
              <view class="works-item-loading op-relative" v-for="(image, index) in 2" :key="index">
                <GenerateLoading :scale="1.5" />
              </view>
            </view>
          </view>
          <view class="works-item-image-container" v-for="(item, index1) in worksDetail.styleEffectAttachmentsList" :key="index1">
            <view v-if="worksDetail.status === 2">
              <view
                v-for="(image, index2) in item.effectAttachments"
                :key="index2"
                class="works-item-container op-relative"
                :style="{ paddingBottom: item.effectAttachments.length - 1 === index2 ? '0' : '120rpx' }"
              >
                <view class="works-item-image op-relative">
                  <!-- 按住切换原图 -->
                  <view
                    class="prototype-image-change"
                    @touchstart="prototypeImageChange(index1, index2, true)"
                    @touchend="prototypeImageChange(index1, index2, false)"
                  >
                    <sl-image-custom width="52rpx" height="52rpx" :src="aiComparisonIcon" bgColor="transparent"></sl-image-custom>
                  </view>
                  <view class="prototype-image" v-show="image.showPrototypeImage">
                    <sl-image-custom
                      v-if="prototypeImage"
                      width="654rpx"
                      height="488rpx"
                      radius="12rpx"
                      :src="prototypeImage"
                      bgColor="#f5f5f5"
                      :showLoading="false"
                      :showError="false"
                    ></sl-image-custom>
                  </view>
                  <sl-image-custom
                    width="654rpx"
                    height="488rpx"
                    radius="12rpx"
                    :src="image.ossKey"
                    bgColor="#f5f5f5"
                    showMenuByLongpress
                    isPreview
                    isOriginImage
                    :previewImages="effectAttachmentsPreview"
                  ></sl-image-custom>
                </view>
                <!-- ai编辑按钮 -->
                <view
                  :style="{ bottom: item.effectAttachments.length - 1 === index2 ? '-88rpx' : '28rpx' }"
                  class="ai-edit-btn op-flex op-flex-xy-center"
                  @click="handleAiEdit(image, item)"
                >
                  <sl-image-custom width="28rpx" height="28rpx" :src="aiEditIcon" bgColor="transparent"></sl-image-custom>
                  <view class="op-m-l-10">AI编辑</view>
                </view>
              </view>

              <view class="op-flex">
                <view v-if="item.spaceName" class="works-space-style-tag">{{ item.spaceName }}</view>
                <view v-if="item.styleName" class="works-space-style-tag spe-style">{{ item.styleName }}</view>
              </view>
              <!-- 反馈 按钮 -->
              <view class="op-flex op-flex-y-center op-m-t-lg">
                <view class="op-m-r-lg" @click="handleFeedback('up', item)">
                  <u-icon name="thumb-up" color="#9E9E9E" size="26"></u-icon>
                </view>
                <view class="op-m-r-lg">
                  <u-icon name="thumb-down" color="#9E9E9E" size="26" @click="handleFeedback('down', item)"></u-icon>
                </view>
                <view>
                  <u-icon v-if="item.collectId" name="star-fill" color="#478aff" size="26" @click="collect(item)"></u-icon>
                  <u-icon v-else name="star" color="#9E9E9E" size="26" @click="collect(item)"></u-icon>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部操作区占位 -->
    <view class="safe-padding-bottom" style="width: 100%; height: 136rpx" v-if="worksDetail.status !== 3"></view>

    <!-- 底部操作区 -->
    <view class="ai-drawing-footer op-p-lg bottom-btn-safe-padding-bottom" v-if="worksDetail.status !== 3">
      <view class="submit-btn" :style="{ backgroundColor: activityColor }" @click="retryAiDrawing" v-if="worksDetail.status === 1">
        重试
      </view>
      <view class="submit-btn" :style="{ backgroundColor: activityColor }" @click="afreshGenerate" v-else-if="worksDetail.status === 2">
        重新出图
      </view>
      <view class="share-btn" @click="behaviorShare()">分享</view>
    </view>
    <PosterPopup ref="PosterPopupRef" :shareData="shareData"></PosterPopup>
    <SharePopup
      biType="ai-drawing"
      ref="SharePopup"
      limitBack="AI_DRAW"
      :shareData="shareData"
      :timelineIsShow="false"
      :showDownload="false"
      :posterIsCustom="true"
      @confirm="onShareConfirm"
      @custom-behavior="customBehavior"
      @openPoster="openPoster"
    ></SharePopup>
    <FeedbackPopup ref="feedbackPopupRef"></FeedbackPopup>

    <div class="mask-pointer" v-if="guidance === 'yes' && guidanceMaskShow && worksDetail.status === 3" @click="guidanceMaskShow = false">
      <sl-image-custom
        src="/MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/guidance/4.png"
        width="553rpx"
        height="248rpx"
        bgColor="transparent"
        mode="aspectFit"
      ></sl-image-custom>
    </div>
    <div
      class="mask-pointer1"
      v-if="guidance === 'yes' && guidanceMaskShow1 && worksDetail.status !== 3"
      @click="guidanceMaskShow1 = false"
    >
      <!-- 试试其他风格，重新出图 -->
      <sl-image-custom
        src="/MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/guidance/5.png"
        width="553rpx"
        height="329rpx"
        bgColor="transparent"
        mode="aspectFit"
      ></sl-image-custom>
    </div>
    <div
      class="mask-pointer2"
      v-if="guidance === 'yes' && guidanceMaskShow2 && worksDetail.status !== 3"
      @click="guidanceMaskShow2 = false"
    >
      <!-- 点击对比原图效果 -->
      <sl-image-custom
        src="/MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/guidance/6.png"
        width="553rpx"
        height="243rpx"
        bgColor="transparent"
        mode="aspectFit"
      ></sl-image-custom>
    </div>
  </view>
</template>

<script>
import { handlePath, removeURLParameter } from '@/utils/tools'
import SharePopup from '@/root-components/share-popup/index.vue'
import GenerateFail from '@/pages-business-two/ai-drawing/components/generate-fail'
import GenerateLoading from '@/pages-business-two/ai-drawing/components/generate-loading'
import env from '@/utils/env'
const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/beautify`
import { btnCollector } from '@/utils/tools.js'
import FeedbackPopup from './components/feedbackPopup.vue'
import PosterPopup from './components/posterPopup.vue'

export default {
  components: {
    GenerateFail,
    GenerateLoading,
    SharePopup,
    FeedbackPopup,
    PosterPopup
  },
  data() {
    return {
      guidance: '',
      guidanceMaskShow: true,
      guidanceMaskShow1: true,
      guidanceMaskShow2: true,
      drawId: '',
      worksDetail: {},
      prototypeImage: '',
      prototypeAttachmentsPreview: [],
      effectAttachmentsPreview: [],
      pollingTimer: null,
      pollingInterval: 5000, // 轮询间隔，5秒
      aiEditIcon: `${imageOssPath}/ai-edit.png`,
      aiComparisonIcon: `${imageOssPath}/ai-comparison.png`,
      shareData: {
        drawType: 'draw_blank',
        saveShareType: 'scheme_share',
        drawId: '',
        shareType: 'ai-drawing',
        businessType: 'AI_DRAW',
        sourceChannel: '140309656',
        sharePage: 'pages/saleTool/pages-business/ai-drawing/detail',
        fromApplication: 'sale-tool'
      }
    }
  },
  computed: {
    styleEffectImg() {
      return (
        this.worksDetail?.styleEffectAttachmentsList &&
        this.worksDetail?.styleEffectAttachmentsList.length &&
        this.worksDetail?.styleEffectAttachmentsList[0]['effectAttachments'][0]['ossKey']
      )
    }
  },
  methods: {
    // 反馈
    handleFeedback(type, item) {
      this.$refs.feedbackPopupRef?.show(type, item, this.drawId)
    },
    // 收藏
    async collect(item) {
      if (item.collectId) {
        // 取消收藏
        const { status, message } = await this.$http('business/cancelCollect', { id: item.collectId }, { loading: true })
        if (!status) {
          this.$Toast(message || '取消收藏失败')
          return
        }
        this.$Toast('取消收藏成功')
      } else {
        // 收藏
        const params = {
          businessType: 'ai_draw_collect',
          businessId: item.itemId,
          effectAttachmentList: item.effectAttachments,
          originalAttachmentList: [this.getImageInfo(this.prototypeImage)]
        }
        const { status, message } = await this.$http('business/saveCollect', params, { loading: true })
        if (!status) {
          this.$Toast(message || '收藏失败')
          return
        }
        this.$Toast('收藏成功')
      }
      this.getWorksDetail()
    },
    // 重试AI绘图
    async retryAiDrawing() {
      const { status, message } = await this.$http('business/retryAiDrawScheme', { id: this.drawId })
      if (!status) {
        this.$Toast(message || '重新发起AI绘图失败')
        return
      }
      this.$Toast('已重新发起')
      this.getWorksDetail()
    },
    // 重新出图
    afreshGenerate() {
      // 清除可能存在的定时器
      this.stopPolling()

      // 跳转到AI出图首页
      this.$jumpTo({
        name: 'ai-drawing-generate',
        params: { drawType: this.worksDetail.drawType, imageOssPath: this.worksDetail.prototypeAttachments[0].ossKey }
      })
    },
    // 点击转发
    async behaviorShare() {
      btnCollector(`sale-tool-ai-drawing-detail-share`)
      setTimeout(() => {
        this.$refs.SharePopup.show()
      }, 100)
    },
    async openPoster() {
      // 生成海报分享图
      this.$refs.PosterPopupRef?.show(this.prototypeImage, this.styleEffectImg)
    },
    async getWorksDetail() {
      if (!this.drawId) {
        this.$Toast('绘图ID不存在')
        this.$back()
        return
      }
      const { status, message, data } = await this.$http('business/getAiDrawSchemeInfo', { id: this.drawId }, { loading: true })
      if (!status) {
        this.$Toast(message || '获取绘图详情失败')
        return
      }

      this.handleWorksDetail(data)

      // 如果状态是生成中(status === 3)，启动轮询
      if (data.status === 3) {
        this.startPolling()
      } else {
        this.stopPolling()
      }
    },
    // 处理返回数据
    handleWorksDetail(data) {
      // 1. 提取所有效果图预览URL用于图片预览组件
      // 2. 为每个效果图添加showPrototypeImage属性用于控制原图显示状态
      const { effectAttachmentsPreview, styleEffectAttachmentsList } = (data?.styleEffectAttachmentsList || []).reduce(
        (acc, item) => {
          acc.effectAttachmentsPreview.push(...item.effectAttachments.map((item) => removeURLParameter(handlePath(item.ossKey))))

          // 为每个效果图对象添加showPrototypeImage属性，用于控制是否显示原图
          item.effectAttachments = item.effectAttachments.map((item) => {
            return {
              ...item,
              // 默认不显示原图
              showPrototypeImage: false
            }
          })

          acc.styleEffectAttachmentsList.push(item)
          return acc
        },
        { effectAttachmentsPreview: [], styleEffectAttachmentsList: [] }
      )
      data.styleEffectAttachmentsList = styleEffectAttachmentsList
      this.effectAttachmentsPreview = effectAttachmentsPreview
      this.worksDetail = data
      this.prototypeImage = data?.prototypeAttachments?.[0]?.ossKey || ''
      this.prototypeAttachmentsPreview = data.prototypeAttachments.map((item) => removeURLParameter(handlePath(item.ossKey)))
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
    startPolling() {
      // 清除可能存在的定时器
      this.stopPolling()

      // 创建新的定时器
      this.pollingTimer = setInterval(async () => {
        // 不显示loading状态，静默更新
        const { status, data, message } = await this.$http('business/getAiDrawSchemeInfo', { id: this.drawId }, { loading: false })
        if (!status) {
          this.$Toast(message || '获取绘图详情失败')
          return
        }
        this.handleWorksDetail(data)

        // 如果状态不再是生成中，停止轮询
        if (data.status !== 3) {
          this.stopPolling()
        }
      }, this.pollingInterval)
    },
    stopPolling() {
      if (this.pollingTimer) {
        clearInterval(this.pollingTimer)
        this.pollingTimer = null
      }
    },
    // 切换原图显示状态
    prototypeImageChange(index1, index2, isShow) {
      // console.log(' prototypeImageChange isShow:', isShow)
      // console.log(' prototypeImageChange index2:', index2)
      // console.log(' prototypeImageChange index1:', index1)
      this.worksDetail.styleEffectAttachmentsList[index1].effectAttachments[index2].showPrototypeImage = isShow
      // console.log('this.worksDetail.styleEffectAttachmentsList', this.worksDetail.styleEffectAttachmentsList)
    },
    handleAiEdit(image, item) {
      this.$jumpTo({
        name: 'ai-drawing-works-beautify',
        params: {
          image: image.ossKey,
          prototypeImage: this.prototypeImage,
          aiDrawSchemeId: this.drawId,
          itemId: item.itemId,
          saveShareType: 'scheme_item_share'
        }
      })
    }
  },
  onLoad(options) {
    this.guidance = options?.guidance || ''
    this.drawId = options?.drawId || ''
    this.shareData.drawId = options?.drawId || ''
    this.getWorksDetail()
  },
  onUnload() {
    // 页面卸载时清除定时器
    this.stopPolling()
  },
  onHide() {
    // 页面隐藏时清除定时器
    this.stopPolling()
  }
}
</script>

<style lang="scss" scoped>
.ai-drawing-works-container {
  background: #030812;
  min-height: 100vh;
}
.works-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}
.works-item-label {
  font-weight: 600;
  font-size: 34rpx;
  color: #fff;
}
.works-item-image-container {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12rpx;
  padding: 24rpx;
  & + .works-item-image-container {
    margin-top: 24rpx;
  }
}

.works-space-style-tag {
  padding: 6rpx 14rpx;
  background: #eaeffb;
  border-radius: 6rpx;
  font-size: 24rpx;
  font-weight: 400;
  color: #5375cd;
  margin-top: 24rpx;
  margin-left: 24rpx;
  &.spe-style {
    background: #f8f0f4;
    color: #b76c6d;
  }
  &:first-child {
    margin-left: 0;
  }
}
.works-item-fail,
.works-item-image,
.works-item-loading {
  width: 100%;
  height: 488rpx;
  border-radius: 12rpx;
  overflow: hidden;
  margin-top: 24rpx;
  &:first-child {
    margin-top: 0;
  }
}

.prototype-image-change {
  position: absolute;
  right: 24rpx;
  bottom: 24rpx;
  z-index: 2;
  padding: 12rpx;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 8rpx;
}
.works-item-container {
  padding-bottom: 80rpx;
}
.ai-edit-btn {
  width: 164rpx;
  height: 64rpx;
  line-height: 64rpx;
  background-image: linear-gradient(90deg, #3ba9ff 0%, #7350ff 100%);
  border-radius: 16rpx;
  font-weight: 600;
  font-size: 28rpx;
  color: #ffffff;
  text-align: center;
  position: absolute;
  right: 16rpx;
  bottom: 28rpx;
}
.prototype-image {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

// 底部操作区
.ai-drawing-footer {
  position: fixed;
  width: 100%;
  bottom: 0;
  background: #000000;
  box-shadow: 0 -1rpx 4rpx 0 #676767;
  z-index: 9;
  box-sizing: border-box;
  display: flex;
  justify-content: space-between;
  .submit-btn {
    line-height: 88rpx;
    color: #fff;
    background-image: linear-gradient(90deg, #3bdeff 0%, #7235ff 100%);
    border-radius: 44rpx;
    font-size: 32rpx;
    text-align: center;
    width: 480rpx;
  }
  .share-btn {
    line-height: 88rpx;
    color: #fff;
    background-image: linear-gradient(90deg, #478aff 0%, #7350ff 100%);
    border-radius: 44rpx;
    font-size: 32rpx;
    text-align: center;
    width: 200rpx;
  }
}

.poster-popup {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vh;
  height: 100vh;
  background: rgba(0, 0, 0, 0.8);
  z-index: 10;
}
.poster-container {
  width: 750rpx;
}
.poster-canvas {
  margin: 15vh auto 0;
  border-radius: 10rpx;
  overflow: hidden;
}
.poster-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 24rpx;
  .poster-btn-cancel {
    background: rgba(0, 0, 0, 0.3);
    border: 1rpx solid rgba(255, 255, 255, 0.8);
    color: #ffffff;
    font-size: 32rpx;
    font-weight: 600;
    padding: 24rpx 72rpx;
    border-radius: 50rpx;
    margin-right: 36rpx;
  }
  .poster-btn-confirm {
    background-image: linear-gradient(90deg, #478aff 0%, #7350ff 100%);
    color: #fff;
    font-size: 32rpx;
    font-weight: 600;
    padding: 24rpx 72rpx;
    border-radius: 50rpx;
  }
}
/deep/ .u-textarea {
  background: rgba(255, 255, 255, 0.1) !important;
  border: none;
}
/deep/ .u-textarea__field {
  color: #999999 !important;
  font-size: 24rpx !important;
}
/deep/ .u-textarea__count {
  background: transparent !important;
  color: #cccccc !important;
}
.mask-pointer {
  position: fixed;
  bottom: 100rpx;
  left: 50%;
  transform: translateX(-50%);
  z-index: 99999;
}
.mask-pointer1 {
  position: fixed;
  bottom: 150rpx;
  left: 0;
  z-index: 99999;
}
.mask-pointer2 {
  position: absolute;
  top: 740rpx;
  right: 0;
  z-index: 99999;
}
</style>
