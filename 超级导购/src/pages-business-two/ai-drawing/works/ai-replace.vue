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
    <div class="ai-replace-page-content" v-if="!showShareBtnPanel">
      <view class="ai-replace-image">
        <!-- 显示的图像 -->
        <image id="display-image" class="display-image" :src="handlePath(originalImage)" mode="aspectFit" @click="previewImageClick" />
        <!-- 显示的图像遮罩（灰度区块） -->
        <!-- <image
          :src="annotatedImage"
          mode="aspectFit"
          class="display-image hide"
          style="z-index: 8"
          @click="handleImageClick"
          @load="onImageLoad"
        /> -->
        <!-- 原图上区域点击区域气泡 -->
        <template v-if="showPoint && replaceType === 'ruanzhuang'">
          <div
            class="point"
            :class="{ active: selectedAreaId === item.id }"
            v-for="item in areaList"
            :key="item.id"
            :style="{ left: item.center.x + 'px', top: item.center.y + 'px' }"
            @click.stop="clickAreaItem(item)"
          >
            <div class="label" :class="{ active: selectedAreaId === item.id }">{{ item.custom_name }}</div>
          </div>
        </template>
        <!-- 换搭显示效果 -->
        <view
          class="prototype-image"
          style="z-index: 7"
          v-if="resultImageList.length > 1 && resultImageIndex > 0"
          @click="previewImageClick"
        >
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
        <view v-if="originalImage" class="prototype-image" style="z-index: 10" v-show="showOriginalImage">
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
      <view class="ai-replace-footer" :class="[replaceType]">
        <!-- tab -->
        <view class="tab-panel op-flex-xy-center">
          <div
            class="tab-item"
            :class="[replaceType === item.code && 'active']"
            v-for="(item, index) in replaceTypeList"
            :key="index"
            @click="replaceTypeChange(item.code)"
          >
            {{ item.name }}
          </div>
        </view>
        <div class="bottom-content">
          <template v-if="replaceType === 'ruanzhuang'">
            <div v-if="areaList.length > 0" class="op-flex-y-center op-flex-between op-p-x-lg">
              <div class="title">选择要换搭产品：</div>
              <div class="title-btn" @click="showPoint = !showPoint">{{ showPoint ? '隐藏' : '显示' }}标签</div>
            </div>
            <div class="title op-p-x-lg" v-else @click="loadIdentifyImage">重新识别</div>

            <scroll-view ref="areaScrollView" scroll-x class="scroll-wrapper">
              <div class="scorll-content op-flex-y-center op-p-l-lg" :style="{ width: `${areaList.length * 196 + 8}rpx` }">
                <view
                  class="scroll-item"
                  :class="{ active: selectedAreaId === item.id }"
                  v-for="(item, index) in areaList"
                  :key="index"
                  @click="clickAreaItem(item)"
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
          </template>
          <template v-else-if="replaceType === 'yingzhuang'">
            <div class="yingzhuangList op-flex-y-center op-p-x-lg">
              <div
                class="yingzhuang-btn op-flex-1"
                :class="[item.code === productParams.type && 'active']"
                v-for="(item, index) in hardInstallationConfig"
                :key="index"
                @click="hardInstallationBtnClick(item)"
              >
                {{ item.name }}
              </div>
            </div>
          </template>
          <template v-if="productParams.labelCode || productParams.type">
            <div class="title op-p-x-lg">选择换搭后产品：</div>
            <div v-if="!checkProduct" class="empty op-flex-xy-center" @click="handleSelectProduct">
              <sl-image-custom width="52rpx" height="52rpx" :src="aiReplaceIcon" bgColor="transparent"></sl-image-custom>
              <div class="empty-text op-m-l-lg">选择想要替换的产品</div>
            </div>
            <div v-else class="empty scroll-list-item op-flex-y-center">
              <sl-image-custom :src="checkProduct.ossKey" width="220rpx" height="165rpx" radius="8rpx" isPreview></sl-image-custom>
              <view class="op-m-l-50 op-flex-1">
                <view class="item-title">{{ checkProduct.title }}</view>
                <view class="label-list">{{ checkProduct.label }}</view>
                <div class="op-flex op-flex-end">
                  <view class="switch-product" @click="handleSelectProduct">切换产品</view>
                </div>
              </view>
            </div>
            <div class="other" @click="showUploadPopup = true">没有喜欢的产品？上传其他产品图片试试</div>
          </template>
        </div>

        <div class="btn-list op-p-x-lg op-flex-y-center bottom-btn-safe-padding-bottom">
          <div class="icon-panel op-flex-xy-center left" v-if="resultImageIndex > 0" @click="handleCancel">
            <u-icon name="close" size="50rpx" color="#fff"></u-icon>
          </div>
          <view class="submit-btn op-flex-1" @click="handleReplace" :class="{ disabled: disabled }">确认换搭</view>
          <div class="icon-panel op-flex-xy-center right" v-if="resultImageIndex > 0" @click="handleSave">
            <u-icon name="checkmark" size="50rpx" color="#fff"></u-icon>
          </div>
        </div>
      </view>
    </div>
    <div class="ai-replace-page-content" v-else>
      <!-- 换搭显示效果 -->
      <view class="share-image op-relative">
        <sl-image-custom
          :src="resultImageList[resultImageIndex]"
          width="100%"
          bgColor="#000000"
          mode="widthFix"
          :showLoading="false"
          :showError="false"
        ></sl-image-custom>
        <!-- 原图显示 -->
        <view class="prototype-image" v-show="showOriginalImage">
          <sl-image-custom
            :src="originalImage"
            width="100%"
            bgColor="#000000"
            mode="widthFix"
            :showLoading="false"
            :showError="false"
          ></sl-image-custom>
        </view>
      </view>
      <div class="op-flex-y-center op-flex-end op-p-lg">
        <view
          v-if="resultImageList.length > 1"
          class="op-color-fff"
          @touchstart="prototypeImageChange(true)"
          @touchend="prototypeImageChange(false)"
        >
          <div class="iconfont icon-duibi"></div>
        </view>
        <view class="reupload-btn active op-m-l-lg" @click="goToAiEdit">重传</view>
      </div>
      <div v-if="resultImageList.length > 1" class="goon-btn" @click="aiReplaceGoOn">继续换搭</div>
      <div v-else class="goon-btn" @click="aiReplaceStart">开始识别</div>
      <div v-if="resultImageList.length > 1" class="bottom-panel" style="position: fixed; bottom: 0; left: 0; right: 0">
        <view class="op-flex op-flex-y-center op-flex-between">
          <view style="width: 480rpx" class="submit-btn footer-btn" @click="saveImage">保存到相册</view>
          <view style="width: 200rpx" class="submit-btn footer-btn" @click="behaviorShare()">分享</view>
        </view>
      </div>
    </div>
    <!-- 添加产品图片弹窗 -->
    <u-popup
      :show="showProductPopup"
      mode="bottom"
      bgColor="transparent"
      round="36rpx"
      @close="showProductPopup = false"
      :safeAreaInsetBottom="false"
    >
      <div class="product-list-panel">
        <div class="product-list-panel-title">选择替换的产品</div>
        <div class="product-list-panel-close op-flex-xy-center" @click="showProductPopup = false">
          <u-icon name="close" size="28rpx" color="#9e9e9f"></u-icon>
        </div>
        <div class="search-area op-flex-xy-center">
          <div class="search-icon op-flex-xy-center">
            <u-icon name="search" size="36rpx" color="#888888"></u-icon>
          </div>
          <input
            class="search-input op-flex-1"
            type="text"
            confirm-type="search"
            placeholder="请输入产品名称/标签"
            placeholderClass="search-placeholder"
            v-model="productParams.search"
            @confirm="handleSearch"
          />
        </div>
        <sl-scroll-list
          :customStyle="{ height: 'calc(85vh - 190rpx - 193rpx)' }"
          :list="dataList"
          :total="total"
          @reachBottom="reachBottom"
          :loading="loading"
          ref="opScrollList"
        >
          <template slot="content" v-if="dataList.length">
            <view class="scroll-list op-p-x-lg">
              <view
                v-for="(item, index) in productList.concat(dataList)"
                :key="index"
                class="scroll-list-item op-flex-y-center op-m-b-lg"
                :class="{ active: checkProductId === item.id }"
                @click="selectProduct(item)"
              >
                <sl-image-custom :src="item.ossKey" width="220rpx" height="165rpx" radius="8rpx" isPreview></sl-image-custom>
                <view class="op-m-l-50">
                  <view class="item-title">{{ item.title }}</view>
                  <view class="label-list">{{ item.label }}</view>
                </view>
                <view class="checked op-flex-xy-center" v-if="checkProductId === item.id">
                  <u-icon name="checkmark" size="50rpx" color="#ffffff"></u-icon>
                </view>
              </view>
            </view>
          </template>
        </sl-scroll-list>
        <div class="bottom-panel op-bg-000">
          <view class="submit-btn" :class="{ disabled: disabled }" @click="showProductPopup = false">确认</view>
        </div>
      </div>
    </u-popup>

    <!-- 上传自定义产品图片弹窗 -->
    <u-popup
      :show="showUploadPopup"
      mode="bottom"
      bgColor="transparent"
      round="36rpx"
      @close="showUploadPopup = false"
      :safeAreaInsetBottom="false"
    >
      <div class="upload-panel op-p-x-lg">
        <div class="upload-panel-close op-flex-xy-center" @click="showUploadPopup = false">
          <u-icon name="close" size="28rpx" color="#9e9e9f"></u-icon>
        </div>
        <div class="upload-panel-title">请上传换搭的产品：</div>

        <div class="op-flex op-flex-items-end op-m-y-lg">
          <div class="upload-panel-img op-m-r-lg">
            <sl-upload-one ref="uploadImage" v-model="uploadImage" width="500rpx" height="375rpx"></sl-upload-one>
          </div>
          <div class="remove-panel" v-if="uploadImage" @click="uploadImage = ''">
            <div class="iconfont icon-shanchu2" style="color: #bfbfbf; font-size: 44rpx"></div>
          </div>
        </div>

        <div class="tips op-m-b-lg">温馨提示：上传的产品和替换产品为同类产品，生成效果会更好。</div>

        <div class="bottom-panel">
          <view class="submit-btn" :class="{ disabled: !uploadImage }" @click="handleReplace">确认换搭</view>
        </div>
      </div>
    </u-popup>

    <!-- <view class="ai-replace-processing op-flex-xy-center" v-if="isLoading">
      <view class="op-flex-xy-center ai-replace-tips">
        <view class="ai-replace-tips-text">AI处理中...</view>
        <view class="ai-replace-tips-cancel" @click="cancelLoad">取消</view>
      </view>
    </view> -->
    <!-- 隐藏的canvas用于检测 -->
    <canvas canvas-id="maskCanvas" class="mask-canvas" :style="{ width: canvasWidth + 'px', height: canvasHeight + 'px' }"></canvas>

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
    <AiEditUploadPopup
      ref="aiEditUploadPopupRef"
      @submit="aiEditUploadPopupSubmit"
      @submitInfo="aiEditUploadPopupSubmitInfo"
    ></AiEditUploadPopup>
  </view>
</template>

<script>
import env from '@/utils/env'
import { mapGetters } from 'vuex'
import { removeURLParameter, handlePath, btnCollector } from '@/utils/tools'
import { switchTab, getSetting } from '@/utils/uniapi'
import { Confirm } from '@/utils/dialog'
const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing`
import SharePopup from '@/root-components/share-popup/index.vue'
import PosterPopup from './components/posterPopup.vue'
import AiEditUploadPopup from '../components/ai-edit-upload-popup.vue'

export default {
  components: {
    AiEditUploadPopup,
    SharePopup,
    PosterPopup
  },
  data() {
    return {
      isAlertBeforeUnload: false, // 是否在离开页面时提示用户
      showShareBtnPanel: false, // 是否显示分享按钮面板

      replaceType: '', // ai换搭类型 硬装/软装/工艺
      replaceTypeList: [
        { code: 'yingzhuang', name: '换硬装' },
        { code: 'ruanzhuang', name: '换软装' }
      ],

      showPoint: true, // 是否显示气泡
      annotatedImage: '', // 带前缀的base64图像
      idMaskImage: '', // 灰度PNG mask图像
      maskOssKey: '',
      id2cls: {}, // ID到类别的映射
      areaList: [],
      selectedAreaId: null,
      canvasWidth: 300,
      canvasHeight: 200,
      displayTop: 80,
      displayWidth: 350,
      displayHeight: 200,
      originalImageStyle: { width: 350, height: 200 },
      maskCanvasContext: null,
      imageInfo: null,

      hardInstallationConfig: [
        { code: 'top ceiling', name: '天花/吊顶' },
        { code: 'wall', name: '墙面' },
        { code: 'floor', name: '地板' }
      ],

      showUploadPopup: false, // 显示上传图片弹窗
      showProductPopup: false, // 显示选择商品弹窗
      productList: [],
      dataList: [],
      uploadImage: '',
      productParams: {
        search: '',
        type: '', // 硬装的搜索类型
        typeCode: '',
        labelCode: '',
        pageNo: 1,
        pageSize: 10
      },
      total: 0,
      loading: '',
      checkProductId: '',
      checkProduct: null,

      showOriginalImage: false, // 显示原始图片
      originalImage: '', // 原始图片
      resultImageList: [], // 换搭结果图片列表
      resultImageIndex: 0, // 当前图片索引
      isLoading: false,
      aiReplaceIcon: `${imageOssPath}/beautify/icon-replace-obj.png`,

      shareData: {
        drawType: 'draw_blank',
        saveShareType: 'alone_share',
        drawId: '',
        shareType: 'ai-drawing',
        businessType: 'AI_DRAW',
        sourceChannel: '140309656',
        sharePage: 'pages/saleTool/pages-business/ai-drawing/detail',
        fromApplication: 'sale-tool'
      },
      drawType: null
    }
  },
  computed: {
    ...mapGetters(['systemInfo']),
    disabled() {
      return (
        this.isLoading ||
        !this.checkProductId ||
        !this.originalImage ||
        ((!this.selectedAreaId || !this.productParams.labelCode) && !this.productParams.type)
      )
    }
  },
  methods: {
    handlePath,
    async replaceTypeChange(type) {
      this.replaceType = type
      this.selectedAreaId = ''
      this.productParams.typeCode = ''
      this.productParams.labelCode = ''
      this.productParams.type = ''
      if (this.replaceType === 'yingzhuang') {
        await this.selectHardInstallationConfig()
      } else if (this.replaceType === 'ruanzhuang') {
        await this.loadIdentifyImage()
      }
    },
    handleReplace() {
      if (this.replaceType === 'yingzhuang') {
        this.aiHardInstallationAction()
      } else if (this.replaceType === 'ruanzhuang') {
        this.handleReplaceImage()
      }
    },
    // #region ai换搭-换软装
    async loadIdentifyImage() {
      if (!this.resultImageList[this.resultImageIndex]) {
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
        this.productParams.typeCode = data.typeCode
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
            src: handlePath(this.resultImageList[this.resultImageIndex]),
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
              const { width, height, top } = data
              this.displayTop = top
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
          .filter((x) => x.custom_code !== 'else')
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
      this.imageInfo = { width, height }
      // 设置canvas尺寸
      this.canvasWidth = width
      this.canvasHeight = height
      if (!this.idMaskImage) {
        return
      }
      // 获取canvas上下文
      const canvasContext = uni.createCanvasContext('maskCanvas', this)
      this.maskCanvasContext = canvasContext
      // 将base64图像绘制到canvas
      canvasContext.drawImage(this.idMaskImage, 0, 0, this.canvasWidth, this.canvasHeight)
      canvasContext.draw(false, () => {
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
        const yStart = (this.canvasHeight - imgHeight) / 2 + this.displayTop
        const yEnd = yStart + imgHeight + this.displayTop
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
            y: Math.floor(((y - this.displayTop) / this.displayHeight) * this.canvasHeight)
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
      if (!this.showPoint) {
        this.previewImageClick()
        return
      }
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
        this.selectedAreaId = isValidArea ? instanceId.toString() : null
        const item = this.areaList.find((item) => item.id === this.selectedAreaId)
        this.productParams.labelCode = item?.custom_code || ''
      } catch (error) {
        console.error('获取实例ID失败:', error)
      }
    },
    clickAreaItem(item) {
      this.selectedAreaId = item.id
      this.productParams.labelCode = item.custom_code
    },
    // #endregion
    // #region 换硬装
    async selectHardInstallationConfig() {
      const { status, data, message } = await this.$http('business/selectHardInstallationConfig', {
        businessCode: 'ai_change_hard_installation'
      })
      if (!status) {
        return this.$Toast(message)
      }
      this.hardInstallationConfig = data.configList
    },
    hardInstallationBtnClick(item) {
      this.productParams.type = item.code
    },
    async aiHardInstallationAction() {
      if (this.isLoading) {
        return
      }
      this.isLoading = true
      this.$showLoading('AI换搭处理中...')
      const { status, data, message } = await this.$http('business/aiHardInstallationAction', {
        sceneOssKey: this.resultImageList[this.resultImageIndex],
        productOssKey: this.checkProduct?.ossKey,
        productType: this.productParams.type
      })
      this.$hideLoading()
      if (!this.isLoading) {
        return
      }
      this.isLoading = false
      if (!status) {
        this.$Toast(message || 'ai换搭失败')
        return
      }
      this.resultImageList = this.resultImageList.concat(data.images)
      this.resultImageIndex = this.resultImageList.length - 1
      this.checkProductId = ''
      this.checkProduct = null
      this.isAlertBeforeUnload = true
    },
    // #endregion
    // #region 获取可替换的产品列表
    async getCurrentAreaRelaProduct() {
      const item = this.areaList.find((x) => x.id === this.selectedAreaId)
      const idList = item.product_id
      if (!idList || idList.length === 0) {
        return
      }
      const { status, data, message } = await this.$http('business/aiImageReplaceListByIdList', { idList })
      if (!status) {
        return this.$Toast(message)
      }
      this.productList = data
        .filter((x) => x.labelList.some((x) => x.labelCode === item.custom_code))
        .map((x) => ({ ...x, label: x.labelList.map((l) => l.labelName).join('/') }))
    },
    async getProductList(pageNo = 1) {
      this.loading = 'loading'
      this.productParams.pageNo = pageNo
      const { status, data, message } = await this.$http('business/aiImageReplaceList', this.productParams)
      if (!status) {
        this.loading = 'error'
        return this.$Toast(message)
      }
      if (this.productParams.pageNo === 1) {
        this.dataList = []
      }
      this.dataList = this.dataList.concat(data.records.map((x) => ({ ...x, label: x.labelList.map((l) => l.labelName).join('/') })))
      this.total = data.total
      this.loading = 'success'
    },
    reachBottom() {
      if (this.dataList.length < this.total) {
        this.getProductList(this.productParams.pageNo + 1)
      }
    },
    handleSelectProduct() {
      this.checkProductId = ''
      this.checkProduct = null
      this.showProductPopup = true
      this.getProductList(1)
      if (this.replaceType === 'ruanzhuang') {
        this.getCurrentAreaRelaProduct()
      } else {
        this.productList = []
      }
    },
    handleSearch(e) {
      this.getProductList(1)
    },
    selectProduct(item) {
      this.checkProductId = item.id
      this.checkProduct = item
    },
    async handleReplaceImage() {
      if (this.isLoading) {
        return
      } else if (!this.selectedAreaId) {
        this.$toast('请选择要替换的区域')
        return
      } else if (this.showUploadPopup && !this.uploadImage) {
        this.$Toast('请上传图片')
        return
      } else if (!this.showUploadPopup && !this.checkProduct) {
        this.$Toast('请选择产品')
        return
      }
      this.isLoading = true
      this.$showLoading('AI换搭处理中...')
      const { status, data, message } = await this.$http('business/aiImageReplaceAction', {
        sceneOssKey: this.resultImageList[this.resultImageIndex],
        productOssKey: this.showUploadPopup ? this.uploadImage : this.checkProduct?.ossKey,
        maskOssKey: this.maskOssKey,
        targetIds: [this.selectedAreaId]
      })
      this.showUploadPopup = false
      this.$hideLoading()
      if (!this.isLoading) {
        return
      }
      console.log('replaceImage', status, data, message)
      this.isLoading = false
      if (!status) {
        this.$Toast(message || 'ai换搭失败')
        return
      }
      this.resultImageList = this.resultImageList.concat(data.images)
      this.resultImageIndex = this.resultImageList.length - 1
      this.checkProductId = ''
      this.checkProduct = null
      this.isAlertBeforeUnload = true
    },
    // #endregion

    // #region 控制区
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
    prototypeImageChange(isShow) {
      this.showOriginalImage = isShow
    },
    cancelLoad() {
      this.isLoading = false
    },
    async handleSave() {
      this.isAlertBeforeUnload = false
      uni.$emit('ai-replace-success', this.resultImageList[this.resultImageIndex])
      if (this.saveShareType === 'alone_share') {
        // 当带有此参数时，点击保存不返回上一级，而是显示分享面板
        this.showShareBtnPanel = true
      } else {
        this.$back()
      }
    },
    handleCancel() {
      this.$back()
    },
    // #endregion

    // #region 分享
    async behaviorShare() {
      btnCollector(`sale-tool-ai-drawing-detail-share`)
      console.log('behaviorShare', this.resultImageList[this.resultImageIndex])
      await this.saveShare()
      this.$refs.SharePopup.show()
    },
    async saveShare() {
      let ossKey = this.resultImageList[this.resultImageIndex]
      let logoExtra = ''
      // 添加水印logo特殊处理
      if (ossKey.includes('?')) {
        const temp = ossKey.split('?')
        ossKey = temp[0]
        logoExtra = temp[1]
      }
      const params = {
        typeId: null,
        type: this.saveShareType, // alone_share
        attachments: [this.getImageInfo(ossKey)],
        originalImageAttachments: [this.getImageInfo(this.originalImage)],
        logoExtra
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
      this.$refs.PosterPopupRef?.show(this.originalImage, this.resultImageList[this.resultImageIndex])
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
          const url = this.resultImageList[this.resultImageIndex]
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
                    this.saveBehavior(this.resultImageList[this.resultImageIndex], 3)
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
    // #endregion

    // #region 上传图片弹出层
    goToAiEdit() {
      this.$refs.aiEditUploadPopupRef.show()
    },
    aiEditUploadPopupSubmit(e) {
      this.originalImage = e
      this.resultImageList = [this.originalImage]
      this.isAlertBeforeUnload = false
      // this.loadIdentifyImage()
      this.replaceTypeChange(this.replaceType)
    },
    async aiEditUploadPopupSubmitInfo(info) {
      this.originalImage = info.uploadImage
      this.resultImageList = [this.originalImage]
      this.resultImageIndex = this.resultImageList.length - 1
      this.isAlertBeforeUnload = true
      if (this.drawType) {
        if (this.drawType === 'draw_product') {
          this.replaceType = 'ruanzhuang'
          this.checkProduct = info.checkProduct
          this.checkProductId = info.checkProduct.id
          await this.handleUploadPopupReplaceImage() // 先直接换搭
          // await this.loadIdentifyImage() // 再识别区域
        }
        this.replaceTypeChange(this.replaceType)
      }
    },
    // 产品页面直接进入换搭逻辑
    async handleUploadPopupReplaceImage() {
      if (this.isLoading) {
        return
      }
      this.isLoading = true
      this.$showLoading('AI换搭处理中...')
      const { status, data, message } = await this.$http('business/aiImageReplaceAction2', {
        sceneOssKey: this.resultImageList[this.resultImageIndex],
        productOssKey: this.checkProduct?.ossKey,
        labelNameList: this.checkProduct?.labelList.map((x) => x.labelCode)
      })
      this.$hideLoading()
      if (!this.isLoading) {
        return
      }
      this.isLoading = false
      if (!status) {
        this.$Toast(message || 'ai换搭失败')
        return
      }
      this.resultImageList = this.resultImageList.concat(data.images)
      this.resultImageIndex = this.resultImageList.length - 1
      this.checkProductId = ''
      this.checkProduct = null
      this.isAlertBeforeUnload = true
    },
    // #endregion

    // #region 页面整体逻辑
    aiReplaceGoOn() {
      this.showShareBtnPanel = false
    },
    aiReplaceStart() {
      this.showShareBtnPanel = false
      this.loadIdentifyImage()
    },
    previewImageClick() {
      uni.previewImage({
        urls: this.resultImageList.map((x) => handlePath(x)),
        current: this.resultImageIndex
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
    },
    isComponentLoaded() {
      return new Promise((resolve, reject) => {
        const timer = setInterval(() => {
          try {
            // 使用跨包组件如果组件没有加载完成，在onLoad周期里面是用this.$refs会报错，使用计时器可以判断跨包组件是否加载完成
            if (this.$refs) {
              clearInterval(timer)
              resolve()
            }
          } catch (error) {}
        }, 100)
      })
    }
    // #endregion
  },
  async onLoad(options) {
    // 分享类型：只有直接进入时会带有这个参数
    this.replaceType = options?.replaceType || 'yingzhuang'
    this.saveShareType = options?.saveShareType
    this.shareData.saveShareType = options?.saveShareType
    this.drawType = options?.drawType || null
    // 用于存储原图
    this.originalImage = decodeURIComponent(options?.image)
    this.resultImageList = [this.originalImage]
    if (!this.drawType) {
      // await this.loadIdentifyImage()
      this.replaceTypeChange(this.replaceType)
    } else {
      uni.showLoading()
      await this.isComponentLoaded()
      uni.hideLoading()
      this.$nextTick(() => {
        this.$refs.aiEditUploadPopupRef.show({
          referencePicture: options.image || '',
          productId: options.productId || '',
          drawType: this.drawType
        })
      })
    }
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
    display: flex;
    flex-flow: column;
  }
  .ai-replace-image {
    flex: 1;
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
    // height: 855rpx;
    margin-top: 32rpx;
    box-sizing: border-box;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 36rpx 36rpx 0 0;
    padding-bottom: 72rpx;
    &.yingzhuang {
      height: 776rpx;
    }
    &.ruanzhuang {
      height: 945rpx;
    }
  }
  .bottom-content {
    color: #fff;
    font-family: PingFangSC-Regular;
    font-weight: 400;
    position: relative;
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
    .empty {
      margin: 0 24rpx;
      height: 213rpx;
      box-sizing: border-box;
      background: #ffffff26;
      border: 1rpx dashed #ffffff73;
      border-radius: 8rpx;
    }
    .other {
      line-height: 33rpx;
      font-weight: 400;
      font-size: 24rpx;
      color: #b5b5b5;
      text-align: center;
      text-decoration: underline;
      margin-top: 31rpx;
    }
    .switch-product {
      width: 128rpx;
      line-height: 54rpx;
      background-image: linear-gradient(90deg, #00e6d9 0%, #1332f1 100%);
      border-radius: 8rpx;

      font-size: 24rpx;
      color: #ffffff;
      text-align: center;
    }
  }
  .btn-list {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    box-sizing: border-box;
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
.product-list-panel {
  height: 85vh;
  background-color: #181818;
  border-radius: 36rpx 36rpx 0 0;
  position: relative;
  .product-list-panel-title {
    padding-top: 27rpx;
    line-height: 45rpx;
    font-family: PingFangSC-Semibold;
    font-weight: 600;
    font-size: 32rpx;
    color: #ffffff;
    text-align: center;
  }
  .product-list-panel-close {
    position: absolute;
    right: 30rpx;
    top: 24rpx;
    height: 44rpx;
    width: 44rpx;
  }
  .search-area {
    margin: 24rpx;
    height: 70rpx;
    border-radius: 35rpx;
    background-color: #ffffff26;
    color: #888888;
  }
  .search-icon {
    width: 58rpx;
  }
  /deep/ .search-placeholder {
    color: #888888;
    font-size: 24rpx;
  }
  .search-input {
    background-color: transparent;
    border: 0 none;
  }
  .product-list-scroll {
    height: calc(85vh - 120rpx);
  }
}
.scroll-list-item {
  padding: 24rpx;
  background: #ffffff26;
  border-radius: 12rpx;
  font-family: PingFangSC-Regular;
  font-weight: 400;
  color: #ffffff;
  position: relative;
  &.active {
    background: #608bff26;
    border: 2rpx solid #4378ff;
    padding: 22rpx;
  }
  .item-title {
    line-height: 42rpx;
    font-size: 30rpx;
    margin-bottom: 16rpx;
  }
  .label-list {
    line-height: 33rpx;
    font-size: 24rpx;
  }
  .checked {
    position: absolute;
    right: 0;
    top: 0;
    width: 66rpx;
    height: 53rpx;
    background-image: linear-gradient(90deg, #3bdeff 0%, #7235ff 100%);
    border-radius: 0 12rpx 0 12rpx;
  }
}
.upload-panel {
  background-color: #1a1a1a;
  border-radius: 36rpx 36rpx 0 0;
  position: relative;
  font-family: PingFangSC-Regular;
  font-weight: 400;
  .upload-panel-title {
    padding-top: 27rpx;
    color: #ffffff;
    line-height: 42rpx;
    font-size: 30rpx;
  }
  .upload-panel-close {
    position: absolute;
    right: 30rpx;
    top: 24rpx;
    height: 44rpx;
    width: 44rpx;
  }
  /deep/ .u-upload__button,
  /deep/ .u-upload__wrap__preview {
    background-color: #ffffff33;
    margin: 0;
    border-radius: 8rpx;
  }
  .tips {
    line-height: 33rpx;
    font-size: 24rpx;
    color: #b5b5b5;
  }
}
.bottom-panel {
  height: 193rpx;
  padding: 29rpx 24rpx 0;
  box-sizing: border-box;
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
.share-image {
  // max-height: calc(100% - 193rpx - 148rpx - 96rpx);
  max-height: calc(100% - 550rpx);
  overflow: hidden;
}
.goon-btn {
  margin: 60rpx auto 0;
  width: 480rpx;
  line-height: 88rpx;
  background-image: linear-gradient(90deg, #00ede0 0%, #0061db 100%);
  border-radius: 44rpx;
  color: #fff;
  text-align: center;

  font-family: PingFangSC-Semibold;
  font-weight: 600;
  font-size: 32rpx;
}
.tab-panel {
  padding-top: 24rpx;
  .tab-item {
    line-height: 69rpx;
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 32rpx;
    color: rgba(255, 255, 255, 0.6);
    text-align: center;
    & + .tab-item {
      margin-left: 120rpx;
    }
    &.active {
      position: relative;
      font-family: PingFangSC-Semibold;
      font-weight: 600;
      color: transparent;
      /*实现文字颜色从红到黄的线性渐变效果*/
      /*设置渐变的方向从左到右 颜色从ff0000到ffff00*/
      background: linear-gradient(to right, #3bd6ff, #6c62ff);
      background-clip: text;
      -webkit-background-clip: text; /*将设置的背景颜色限制在文字中*/
      -webkit-text-fill-color: transparent; /*给文字设置成透明*/
      &::after {
        content: '';
        position: absolute;
        left: 50%;
        bottom: 0;
        transform: translateX(-50%);
        width: 40rpx;
        height: 4rpx;
        background-image: linear-gradient(90deg, #3bd6ff 0%, #5b50ff 100%);
        border-radius: 2rpx;
      }
    }
  }
}
.yingzhuangList {
  margin-top: 36rpx;
}
.yingzhuang-btn {
  // width: 218rpx;
  line-height: 76rpx;
  background: #ffffff26;
  border-radius: 16rpx;

  font-family: PingFangSC-Regular;
  font-weight: 400;
  font-size: 28rpx;
  color: #ffffff;
  text-align: center;
  & + .yingzhuang-btn {
    margin-left: 24rpx;
  }
  &.active {
    background-image: linear-gradient(90deg, #3bdeff 0%, #7235ff 100%);
  }
}
</style>
