<template>
  <view class="ai-replace-container">
    <sl-navbar
      type="dark"
      :autoBack="false"
      :showSearchBtn="false"
      @customBack="customBack"
      @customHome="customHome"
      :customStyle="{ bgColor: '#010D25' }"
    ></sl-navbar>
    <div class="ai-replace-page-content">
      <view class="ai-replace-image">
        <!-- 显示的图像 -->
        <image id="display-image" class="display-image" :src="handlePath(originalImage)" mode="aspectFit" @click="handleImageClick" />
        <image :src="annotatedImage" mode="aspectFit" class="display-image hide" @click="handleImageClick" @load="onImageLoad" />
        <!-- 原图上区域点击区域气泡 -->
        <template v-if="showPoint">
          <div
            class="point"
            :class="{ active: selectedAreaIds.includes(item.id) }"
            v-for="item in showAreaList"
            :key="item.id"
            :style="{ left: item.center.x + 'px', top: item.center.y + 'px' }"
            @click="clickAreaItem(item.id)"
          >
            <div class="label" :class="{ active: selectedAreaIds.includes(item.id) }">{{ item.custom_name }}</div>
          </div>
        </template>
        <!-- 换搭显示效果 -->
        <view class="prototype-image" style="z-index: 8" v-if="resultImageList.length > 1 && resultImageIndex > 0">
          <sl-image-custom
            :src="resultImageList[resultImageIndex]"
            width="100%"
            height="100%"
            bgColor="#000000"
            mode="aspectFit"
            :showLoading="false"
            :showError="false"
          ></sl-image-custom>
        </view>
        <!-- 原图显示 -->
        <view class="prototype-image" style="z-index: 10" v-show="showOriginalImage">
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
        <view
          class="duibi icon-btn-panel op-flex-xy-center"
          @touchstart="prototypeImageChange(true)"
          @touchend="prototypeImageChange(false)"
          v-if="resultImageIndex > 0"
        >
          <div class="iconfont icon-duibi"></div>
        </view>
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
      </view>

      <!-- 下方操作区 -->
      <view class="ai-replace-footer">
        <div class="bottom-content">
          <div v-if="areaList.length > 0" class="op-flex-y-center op-flex-between op-p-x-lg">
            <div class="title">选择要消除的物品（可多选）：</div>
            <div class="title-btn" @click="showPoint = !showPoint">{{ showPoint ? '隐藏' : '显示' }}标签</div>
          </div>
          <div class="title op-p-x-lg" v-else @click="loadIdentifyImage">重新识别</div>

          <scroll-view ref="areaScrollView" scroll-x class="scroll-wrapper">
            <div class="scorll-content op-flex-y-center op-p-l-lg" :style="{ width: `${areaList.length * 196 + 8}rpx` }">
              <view
                class="scroll-item"
                :class="{ active: selectedAreaIds.includes(item.id) }"
                v-for="(item, index) in showAreaList"
                :key="index"
                @click="clickAreaItem(item.id)"
              >
                <div class="image-content op-flex-xy-center">
                  <div
                    class="item-image"
                    :style="{
                      width: item.width + 'px',
                      height: item.height + 'px',
                      'background-image': `url(${handlePath(resultImageList[resultImageIndex])})`,
                      'background-repeat': 'no-repeat',
                      'background-position': `-${item.bgx}px -${item.bgy}px`,
                      'background-size': `${item.bgWidth}px ${item.bgHeight}px`
                    }"
                  ></div>
                </div>
                <div class="desc">{{ item.custom_name }}</div>
              </view>
            </div>
          </scroll-view>
        </div>

        <div class="btn-list op-p-x-lg op-flex-y-center">
          <div class="icon-panel op-flex-xy-center left" v-if="resultImageIndex > 0" @click="handleCancel">
            <u-icon name="close" size="50rpx" color="#fff"></u-icon>
          </div>
          <view class="submit-btn op-flex-1" @click="handleReplaceImage" :class="{ disabled: disabled }">确认消除</view>
          <div class="icon-panel op-flex-xy-center right" v-if="resultImageIndex > 0" @click="handleSave">
            <u-icon name="checkmark" size="50rpx" color="#fff"></u-icon>
          </div>
        </div>
      </view>
    </div>
    <!-- 隐藏的canvas用于检测 -->
    <canvas canvas-id="maskCanvas" class="mask-canvas" :style="{ width: canvasWidth + 'px', height: canvasHeight + 'px' }"></canvas>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { removeURLParameter, handlePath } from '@/utils/tools'
import { switchTab } from '@/utils/uniapi'
import { Confirm } from '@/utils/dialog'

export default {
  data() {
    return {
      isAlertBeforeUnload: false, // 是否在离开页面时提示用户
      showPoint: true, // 是否显示气泡
      annotatedImage: '', // 带前缀的base64图像
      idMaskImage: '', // 灰度PNG mask图像
      maskOssKey: '',
      id2cls: {}, // ID到类别的映射
      areaList: [],
      selectedAreaIds: [],
      canvasWidth: 300,
      canvasHeight: 200,
      displayWidth: 350,
      displayHeight: 200,
      originalImageStyle: { width: 350, height: 200 },
      maskCanvasContext: null,
      imageInfo: null,

      showUploadPopup: false, // 显示上传图片弹窗
      showProductPopup: false, // 显示选择商品弹窗
      productList: [],
      dataList: [],
      uploadImage: '',

      total: 0,
      loading: '',

      showOriginalImage: false, // 显示原始图片
      originalImage: '', // 原始图片
      resultImageList: [], // 换搭结果图片列表
      resultImageIndex: 0, // 当前图片索引
      resultImageRemoveAreaIdsList: [[]],
      isLoading: false
    }
  },
  computed: {
    ...mapGetters(['systemInfo']),
    showAreaList() {
      const hiddenAreaIds = this.resultImageRemoveAreaIdsList[this.resultImageIndex] || []
      console.log('hiddenAreaIds', hiddenAreaIds)
      return this.areaList.filter((item) => !hiddenAreaIds.includes(item.id))
    },
    disabled() {
      return this.isLoading || !this.originalImage || this.selectedAreaIds.length === 0
    }
  },
  methods: {
    handlePath,
    prototypeImageChange(isShow) {
      this.showOriginalImage = isShow
    },
    cancelLoad() {
      this.isLoading = false
    },
    // #region ai换搭
    async loadIdentifyImage() {
      if (!this.originalImage) {
        return this.$Toast('缺少原图')
      }

      try {
        this.isLoading = true
        this.$showLoading('AI识别中...')
        // 如果原图加过logo，则去掉logobase64
        const ossKey = removeURLParameter(this.resultImageList[this.resultImageIndex])
        const { status, message, data } = await this.$http('business/aiImageIdentify', { file: ossKey })
        this.$hideLoading()
        // 如果点击取消 则返回
        if (!this.isLoading) {
          return
        }
        this.isLoading = false
        if (!status) {
          this.$Toast(message || 'ai识别失败')
          return
        }
        this.annotatedImage = data.annotated_image
        this.idMaskImage = data.id_mask_image
        this.maskOssKey = data.id_mask_oss_key
        this.id2cls = Object.fromEntries(data.detected_objects.map((x) => [x.id, x.custom_name]))
        // this.areaList = data.detected_objects

        const { screenWidth } = this.systemInfo
        const maxWidth = (180 / 750) * screenWidth
        const maxHeight = (135 / 750) * screenWidth
        // 获取原图大小
        const originalImageStyle = await new Promise((resolve, reject) => {
          wx.getImageInfo({
            src: handlePath(this.originalImage),
            success: (res) => {
              resolve(res)
            },
            fail: (err) => {
              reject(err)
            }
          })
        })
        this.originalImageStyle = originalImageStyle
        // 获取屏幕上的显示的图的大小
        await new Promise((resolve) => {
          uni
            .createSelectorQuery()
            .in(this)
            .select('#display-image')
            .boundingClientRect((data) => {
              const { width, height } = data
              this.displayWidth = width
              this.displayHeight = height
              // console.log('display-imageInfo', width, height)
              resolve({ width, height })
            })
            .exec()
        })
        // console.log('display-imageInfo2', this.displayWidth, this.displayHeight)
        this.areaList = data.detected_objects
          // .sort((a, b) => {
          //   // 排序 将“其他”类型的区域排在后面
          //   if (a.custom_code === 'else' && b.custom_code !== 'else') {
          //     return 1
          //   } else if (a.custom_code !== 'else' && b.custom_code === 'else') {
          //     return -1
          //   } else {
          //     return 0
          //   }
          // })
          // 过滤掉“其他”类型的区域
          // .filter((x) => x.custom_code !== 'else')
          .map((x) => {
            // 根据原始图片的坐标计算画布的坐标
            const { x1, y1, x2, y2 } = x.original_bbox
            const clipWidth = Number(x2) - Number(x1)
            const clipHeight = Number(y2) - Number(y1)
            let width = maxWidth
            let height = maxHeight
            let scale = 1
            // 使用长边和截取图像对应的边的比例作为缩放比例
            if (clipWidth / clipHeight > 180 / 135) {
              scale = maxWidth / clipWidth
              height = clipHeight * scale
            } else {
              scale = maxHeight / clipHeight
              width = clipWidth * scale
            }
            const center = { x: (Number(x1) + Number(x2)) / 2, y: (Number(y1) + Number(y2)) / 2 }

            return {
              width,
              height,
              bgWidth: originalImageStyle.width * scale,
              bgHeight: originalImageStyle.height * scale,
              bgx: Number(x1) * scale,
              bgy: Number(y1) * scale,
              center: this.getShowPoint(center.x, center.y),
              ...x
            }
          })
      } catch (e) {
        console.error(e)
        this.isLoading = false
      }
    },
    onImageLoad(e) {
      // 获取图像的实际显示尺寸
      const { width, height } = e.detail
      // console.log('imageInfo', width, height)
      this.imageInfo = { width, height }
      // 设置canvas尺寸
      this.canvasWidth = width
      this.canvasHeight = height
      this.loadMaskToCanvas()
    },
    loadMaskToCanvas() {
      if (!this.idMaskImage) {
        return
      }
      this.loading = true
      // 获取canvas上下文
      const canvasContext = uni.createCanvasContext('maskCanvas', this)
      this.maskCanvasContext = canvasContext
      // 将base64图像绘制到canvas
      canvasContext.drawImage(this.idMaskImage, 0, 0, this.canvasWidth, this.canvasHeight)
      canvasContext.draw(false, () => {
        this.loading = false
        // console.log('Mask图像已加载到canvas')
      })
    },
    // 原图坐标转换为图片显示的坐标
    getShowPoint(x, y) {
      const { width, height } = this.originalImageStyle
      if (width / height > this.displayWidth / this.displayHeight) {
        // console.log('图片宽高比大于屏幕宽高比：横型图片')
        // 计算图片实际高度
        const imgHeight = (this.displayWidth / width) * height
        const yStart = (this.displayHeight - imgHeight) / 2
        return {
          x: Math.floor((x * this.displayWidth) / width),
          y: Math.floor(yStart + y * (imgHeight / height))
        }
      } else {
        // console.log('图片宽高比小于屏幕宽高比：竖型图片')
        // 计算图片实际宽度
        const imgWidth = (this.displayHeight / height) * width
        const xStart = (this.displayWidth - imgWidth) / 2
        return {
          x: Math.floor(xStart + x * (imgWidth / width)),
          y: Math.floor((y * this.displayHeight) / height)
        }
      }
    },
    // 鼠标点击时的坐标转换为原图坐标
    getClickPoint(x, y) {
      if (this.canvasWidth / this.canvasHeight > this.displayWidth / this.displayHeight) {
        // console.log('图片宽高比大于屏幕宽高比：横型图片')
        // 计算图片实际高度
        const imgHeight = this.displayWidth * (this.canvasHeight / this.canvasWidth)
        const yStart = (this.canvasHeight - imgHeight) / 2
        const yEnd = yStart + imgHeight
        if (y >= yStart && y <= yEnd) {
          return {
            x: Math.floor((x / this.displayWidth) * this.canvasWidth),
            y: Math.floor(((y - yStart) / imgHeight) * this.canvasHeight)
          }
        }
      } else {
        // console.log('图片宽高比小于屏幕宽高比：竖型图片')
        // 计算图片实际宽度
        const imgWidth = this.displayHeight * (this.canvasWidth / this.canvasHeight)
        const xStart = (this.displayWidth - imgWidth) / 2
        const xEnd = xStart + imgWidth
        if (x >= xStart && x <= xEnd) {
          return {
            x: Math.floor(((x - xStart) / imgWidth) * this.canvasWidth),
            y: Math.floor((y / this.displayHeight) * this.canvasHeight)
          }
        }
      }
      return null
    },
    getInstanceIdAtPosition(x, y) {
      return new Promise((resolve, reject) => {
        // 使用小程序的canvas API获取像素数据
        wx.canvasGetImageData(
          {
            canvasId: 'maskCanvas',
            x: Math.floor(x),
            y: Math.floor(y),
            width: 1,
            height: 1,
            success: (res) => {
              const pixelData = res.data
              // console.log('canvasGetImageData pixelData', pixelData)
              // 对于灰度图像，使用R通道值作为实例ID
              const instanceId = pixelData[0]
              resolve(instanceId)
            },
            fail: (error) => {
              // console.error('获取像素数据失败:', error)
              reject(error)
            }
          },
          this
        )
      })
    },
    async handleImageClick(event) {
      if (!this.maskCanvasContext) {
        this.$Toast('Mask图像未加载完成')
        return
      }
      // 获取点击坐标
      const { x, y } = event.detail
      // console.log('点击了图片', x, y)
      const point = this.getClickPoint(x, y)
      if (!point) {
        return
      }
      // console.log('点击了真实图片', point.x, point.y)
      // 获取点击位置的实例ID
      try {
        const instanceId = await this.getInstanceIdAtPosition(point.x, point.y)
        // const className = this.id2cls[instanceId.toString()] || '背景'
        const isValidArea = instanceId > 0
        if (isValidArea) {
          this.clickAreaItem(instanceId.toString())
        }
      } catch (error) {
        console.error('获取实例ID失败:', error)
      }
    },
    clickAreaItem(id) {
      if (this.selectedAreaIds.includes(id)) {
        this.selectedAreaIds = this.selectedAreaIds.filter((item) => item !== id)
      } else {
        this.selectedAreaIds.push(id)
      }
    },
    // #endregion

    async handleReplaceImage() {
      if (this.isLoading) {
        return
      } else if (this.selectedAreaIds.length === 0) {
        this.$toast('请选择要消除的区域')
        return
      }
      this.isLoading = true
      this.$showLoading('AI消除处理中...')
      const { status, data, message } = await this.$http('business/aiImageRemoveAction', {
        sceneOssKey: this.resultImageList[this.resultImageIndex],
        maskOssKey: this.maskOssKey,
        targetIds: this.selectedAreaIds
      })
      this.showUploadPopup = false
      this.$hideLoading()
      if (!this.isLoading) {
        return
      }
      console.log('removeImage', status, data, message)
      this.isLoading = false
      if (!status) {
        this.$Toast(message || 'ai换搭失败')
        return
      }
      this.resultImageList = this.resultImageList.concat([data])
      this.resultImageRemoveAreaIdsList.push([...this.resultImageRemoveAreaIdsList[this.resultImageIndex], ...this.selectedAreaIds])
      this.resultImageIndex = this.resultImageList.length - 1
      this.selectedAreaIds = []
      this.isAlertBeforeUnload = true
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
    async handleSave() {
      this.isAlertBeforeUnload = false
      uni.$emit('ai-remove-success', this.resultImageList[this.resultImageIndex])
      this.$back()
    },
    handleCancel() {
      this.$back()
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
    this.resultImageList = [this.originalImage]
    this.loadIdentifyImage()
  }
}
</script>

<style lang="scss" scoped>
.ai-replace-container {
  height: 100vh;
  background: #000000;
  overflow: hidden;
  .ai-replace-page-content {
    height: calc(100vh - var(--status-bar-height) - 44px);
    position: relative;
  }
  .ai-replace-image {
    height: calc(100% - 555rpx - 32rpx);
    overflow: hidden;
    position: relative;
    .display-image {
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      height: 100%;
      &.hide {
        opacity: 0;
      }
    }

    .point {
      position: absolute;
      width: 20rpx;
      height: 20rpx;
      background: rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      z-index: 20;
      transform: translate(-50%, -50%);
      &::before {
        content: '';
        position: absolute;
        width: 10rpx;
        height: 10rpx;
        background: #fff;
        border-radius: 50%;
        transform: translate(-50%, -50%);
        left: 50%;
        top: 50%;
      }
      &.active::before {
        background: #4378ff;
      }
    }
    .label {
      position: absolute;
      color: #fff;
      font-size: 24rpx;
      text-align: center;
      background-color: rgba(0, 0, 0, 0.5);
      padding: 4rpx 8rpx;
      border-radius: 4rpx;
      left: 0rpx;
      bottom: 24rpx;
      z-index: 21;
      white-space: nowrap;
      border: 1rpx solid transparent;
      &.active {
        background-color: rgba(67, 120, 255, 0.7);
        border: 1rpx solid #4378ff;
      }
    }
  }
  .mask-canvas {
    position: absolute;
    top: -9999rpx;
    left: -9999rpx;
    opacity: 0;
  }
  .icon-btn-panel {
    position: absolute;
    width: 64rpx;
    height: 64rpx;
    background: rgba(30, 30, 30, 0.5);
    border-radius: 37rpx;
    color: #fff;
    bottom: 20rpx;
    .iconfont {
      font-size: 40rpx;
    }
    &.disabled .iconfont {
      opacity: 0.5;
    }
    &.duibi {
      z-index: 11;
      right: 20rpx;
    }
    &.chexiao {
      z-index: 9;
      left: 20rpx;
    }
    &.chongzuo {
      z-index: 9;
      left: 100rpx;
    }
  }

  .prototype-image {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    z-index: 1;
  }
  .ai-replace-processing {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 999;
    background: rgba(0, 0, 0, 0.5);
  }
  .ai-replace-tips {
    width: 440rpx;
    padding: 6rpx 0rpx;
    background: #9e9e9e;
    border-radius: 28rpx;
    font-size: 28rpx;
    color: #fff;
    .ai-replace-tips-text {
      width: 300rpx;
      border-right: 2rpx solid #fff;
      text-align: center;
    }
    .ai-replace-tips-cancel {
      width: 120rpx;
      text-align: center;
    }
  }

  // 底部操作区
  .ai-replace-footer {
    height: 555rpx;
    margin-top: 32rpx;
    box-sizing: border-box;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 36rpx 36rpx 0 0;
    padding-bottom: 72rpx;
  }
  .bottom-content {
    height: 355rpx;
    color: #fff;
    font-family: PingFangSC-Regular;
    font-weight: 400;
    .title {
      line-height: 42rpx;
      font-size: 30rpx;
      color: #ffffff;
      padding-top: 24rpx;
      padding-bottom: 20rpx;
    }
    .title-btn {
      font-size: 26rpx;
      text-decoration: underline;
    }
  }
  .icon-panel {
    width: 52rpx;
    height: 52rpx;
    color: #fff;
    font-size: 50rpx;
    &.left {
      margin-right: 55rpx;
    }
    &.right {
      margin-left: 55rpx;
    }
  }
  .scroll-wrapper {
    height: 207rpx;
    width: 750rpx;
    .scroll-item {
      height: 207rpx;
      width: 180rpx;
      border-radius: 8rpx;
      overflow: hidden;
      background: #ffffff26;
      margin-right: 16rpx;
      .image-content {
        width: 180rpx;
        height: 135rpx;
        background-color: #00000026;
        overflow: hidden;
      }
      .desc {
        line-height: 72rpx;
        font-family: PingFangSC-Regular;
        font-weight: 400;
        font-size: 28rpx;
        color: #ffffff;
        text-align: center;
      }
      &.active .desc {
        background-image: linear-gradient(90deg, #3bdeff 0%, #7235ff 100%);
      }
    }
  }
  .submit-btn {
    line-height: 88rpx;
    border-radius: 44rpx;
    font-size: 32rpx;
    text-align: center;
    color: #fff;
    background-image: linear-gradient(90deg, #3bdeff 0%, #7235ff 100%);
    &.disabled {
      background-image: linear-gradient(90deg, #3bdeff80 0%, #7235ff80 100%);
    }
  }
  .cancle-btn {
    background: rgba(255, 255, 255, 0.2);
  }
}
</style>
