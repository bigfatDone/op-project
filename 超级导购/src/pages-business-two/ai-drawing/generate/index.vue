<template>
  <view class="ai-drawing-container" :style="containerStyle">
    <sl-navbar type="dark" :showSearchBtn="false" :customStyle="{ bgColor: '#010D25' }"></sl-navbar>
    <view class="op-p-lg" :class="[referencePicture ? 'section-container' : '']">
      <!-- 上传图片部分 -->
      <view class="section-content" :class="[referencePicture ? 'section-margin-t' : '']">
        <view class="section-title">上传{{ businessInfo.title }}</view>
        <view class="section-content-line" v-if="!params.originallyAttachments[0]">
          <view class="op-m-t-lg op-m-b-lg op-flex op-flex-xy-center" @click="originImgUpload">
            <sl-image-custom
              width="140rpx"
              mode="widthFix"
              src="/MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/index/upload.png"
              bgColor="transparent"
              ossProcess="400"
              :showLoading="false"
              :showError="false"
            ></sl-image-custom>
          </view>
          <view class="upload-tip" @click="originImgUpload">点击上传{{ businessInfo.title }}，图片不超过20M</view>
          <view class="upload-tip-recommend op-m-t-lg">
            <view class="upload-tip-recommend-tips">无灵感可点击以下图片试试</view>
            <view class="op-p-t-lg">
              <view class="upload-tip-recommend-item op-flex op-flex-y-center op-flex-between">
                <view
                  v-for="item in aiDrawConfi.imageExampleList"
                  :key="item"
                  class="upload-tip-recommend-item-img"
                  @click="handleImageExample(item)"
                >
                  <sl-image-custom
                    width="186rpx"
                    height="139rpx"
                    radius="8rpx"
                    :src="item"
                    bgColor="transparent"
                    ossProcess="400"
                  ></sl-image-custom>
                </view>
              </view>
            </view>
          </view>
        </view>
        <view class="preview-area op-m-t-lg" v-else>
          <sl-image-custom
            width="100%"
            height="400rpx"
            mode="aspectFill"
            :src="params.originallyAttachments[0].ossKey"
            bgColor="transparent"
            ossProcess="800"
          ></sl-image-custom>
          <view class="preview-actions">
            <view class="action-btn delete-btn" @click="originImgDelete">删除</view>
            <view class="action-btn reupload-btn" @click="originImgUpload">重传</view>
          </view>
        </view>
      </view>

      <!-- 空间类型选择 -->
      <view class="section-content pb6 op-m-t-lg">
        <view class="section-title">
          设计空间
          <view class="section-title-right">(请选择想设计的空间)</view>
        </view>
        <view class="space-tags op-flex op-flex-wrap op-flex-between">
          <view
            v-for="space in aiDrawConfi.spaceList"
            :key="space.code"
            class="space-tag op-m-t-lg"
            :class="{ active: params.spaceType === space.code }"
            @click="handleSpaceSelect(space.code)"
          >
            {{ space.name }}
          </view>
          <!-- 用来占位的 -->
          <view class="space-tag hide" v-for="otherItem in getFlexPerchLength(aiDrawConfi.spaceList.length, 4)" :key="otherItem"></view>
        </view>
      </view>

      <!-- 风格选择部分 -->
      <view class="section-content pb6 op-m-t-lg">
        <view class="section-title">
          选择效果
          <view class="section-title-right">(请选择喜欢的风格)</view>
        </view>
        <view class="style-input op-m-t-lg" @click="showStylePopup()">
          <view class="op-flex op-flex-y-center op-flex-between">
            <view class="style-input-text">{{ styleName }}</view>
            <view>
              <u-icon name="arrow-right" color="#CCCCCC" size="28rpx"></u-icon>
            </view>
          </view>
        </view>
      </view>

      <!-- 柜类选择 -->
      <view class="section-content pb6 op-m-t-lg" v-if="params.drawType === 'draw_wall'">
        <view class="section-title">柜类</view>
        <scroll-view scroll-x class="cupboard-list op-m-t-lg">
          <view
            v-for="cupboard in cupboardList"
            :key="cupboard.code"
            class="cupboard-item"
            :class="{ active: params.cupboardType === cupboard.code }"
            @click="handleCupboardSelect(cupboard)"
          >
            <view class="cupboard-item-content">
              <view v-if="params.cupboardType === cupboard.code && cupboard.isUse" class="cupboard-item-active">
                <view class="cupboard-item-active-bg"></view>
                <view class="cupboard-item-active-icon op-flex op-flex-xy-center">
                  <sl-icon name="icon-case-xuanze" color="#fff" size="26" bold></sl-icon>
                </view>
              </view>
              <view class="cupboard-item-tips op-flex op-flex-xy-center" v-if="!cupboard.isUse">
                <view>
                  即将
                  <br />
                  开放
                </view>
              </view>
              <sl-image-custom
                width="100rpx"
                height="100rpx"
                :src="cupboard.ossKey"
                bgColor="transparent"
                ossProcess="400"
              ></sl-image-custom>
            </view>
            <view class="cupboard-name">{{ cupboard.name }}</view>
          </view>
        </scroll-view>
      </view>

      <!-- 上传参考图部分 -->
      <view class="section-content op-m-t-lg" :class="[referencePicture ? 'first-section-content' : '']">
        <view class="section-title">
          参考图
          <view class="section-title-right">(建议上传，出图效果越精确)</view>
        </view>
        <view
          class="section-content-line"
          style="padding-bottom: 30rpx"
          @click="handleUploadReference"
          v-if="!params.referenceImageAttachments[0]"
        >
          <view class="op-m-t-lg op-m-b-lg op-flex op-flex-xy-center">
            <sl-image-custom
              width="140rpx"
              mode="widthFix"
              src="/MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/index/upload.png"
              bgColor="transparent"
              :showLoading="false"
              :showError="false"
            ></sl-image-custom>
          </view>
          <view class="upload-tip">点击上传参考图，图片不超过20M</view>
        </view>
        <!-- 参考图预览 -->
        <view class="preview-area op-m-t-lg" v-else>
          <sl-image-custom
            width="100%"
            height="400rpx"
            mode="aspectFill"
            :src="params.referenceImageAttachments[0].ossKey"
            bgColor="transparent"
          ></sl-image-custom>
          <view class="preview-actions" v-if="!referencePicture">
            <view class="action-btn delete-btn" @click="referenceImgDelete">删除</view>
            <view class="action-btn reupload-btn" @click="handleUploadReference">重新上传</view>
          </view>
        </view>
      </view>

      <!-- 描述输入 -->
      <view class="section-content op-m-t-lg">
        <view class="section-title">
          出图描述
          <view class="section-title-right">(选填)</view>
        </view>

        <view class="description-input op-m-t-lg">
          <u-textarea
            v-model="params.drawDesc"
            :placeholder="aiDrawConfi.desc"
            placeholderStyle="font-size: 24rpx; color: #999999;font-weight: 400;"
            :maxlength="140"
            count
          ></u-textarea>
        </view>

        <!-- 推荐词 -->
        <view class="op-flex op-flex-wrap op-flex-between">
          <view v-for="item in aiDrawConfi.descPrompt" :key="item" class="description-item" @click="handleDescriptionItem(item)">
            {{ item }}
          </view>
        </view>
      </view>

      <!-- 出图数量选择 -->
      <view class="section-content op-m-t-lg">
        <view class="section-title op-m-b-lg">出图数量</view>
        <view class="count-options">
          <view
            v-for="count in aiDrawConfi.imageQuantityList"
            :key="count"
            class="count-option"
            :class="{ active: params.drawCount === count }"
            @click="handleCountSelect(count)"
          >
            {{ count }}
          </view>
        </view>
      </view>
    </view>

    <!-- 底部操作区占位 -->
    <view class="safe-padding-bottom" style="width: 100%; height: 136rpx"></view>

    <!-- 底部操作区 -->
    <view class="ai-drawing-footer op-p-lg bottom-btn-safe-padding-bottom">
      <view class="submit-btn" :style="{ backgroundColor: activityColor }" @click="handleGenerate">立即出图</view>
    </view>
    <StylePopup ref="stylePopupRef" :aiDrawConfi="aiDrawConfi" @confirmStyle="confirmStyle"></StylePopup>

    <div class="mask-pointer1" v-if="guidance === 'yes' && guidanceMaskShow1" @click="guidanceMaskShow1 = false">
      <sl-image-custom
        src="/MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/guidance/2.png"
        width="553rpx"
        height="331rpx"
        bgColor="transparent"
        mode="aspectFit"
      ></sl-image-custom>
    </div>

    <div class="mask-pointer2" v-if="guidance === 'yes' && guidanceMaskShow2" @click="guidanceMaskShow2 = false">
      <sl-image-custom
        src="/MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/guidance/3.png"
        width="553rpx"
        height="329rpx"
        bgColor="transparent"
        mode="aspectFit"
      ></sl-image-custom>
    </div>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { handlePath, getFlexPerchLength } from '@/utils/tools'
import { setPageTitle, chooseFile, actionSheet } from '@/utils/uniapi'
import { uploadMultipleImage } from '@/libs/alioss/uploadFilePublic.js'
import { Alert, Confirm } from '@/utils/dialog'

import StylePopup from './components/style-popup.vue'
import env from '@/utils/env'

const businessTypeMap = {
  draw_blank: {
    title: '毛坯图'
  },
  draw_past_house: {
    title: '实拍图'
  },
  draw_hardcover: {
    title: '精装图'
  },
  draw_wall: {
    title: '墙体图'
  }
}
export default {
  components: {
    StylePopup
  },
  data() {
    return {
      guidance: '',
      referencePicture: '',
      guidanceMaskShow1: true,
      guidanceMaskShow2: true,
      // AI绘图配置
      aiDrawConfi: {
        // 描述提示词
        desc: '出图描述提示词：输入你想补充的“效果关键词”（如颜色等）以“逗号分隔”，越详细效果越好。如输入“浅蓝色，带盆栽”试试',
        // 推荐词
        descPrompt: ['绿植, 地毯', '木质沙发, 挂画'],
        // 风格列表
        effectList: [
          {
            code: 'draw_decoration_style_modern_minimalism',
            cueWord: '现代简约',
            name: '现代简约',
            ossKey: 'MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/style/xiandaijianyue.jpg'
          },
          {
            code: 'draw_decoration_style_japanese_fashion',
            cueWord: '日式风',
            name: '日式风',
            ossKey: 'MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/style/rishifeng.jpg'
          },
          {
            code: 'draw_decoration_style_light_luxury',
            cueWord: '轻奢风',
            name: '轻奢风',
            ossKey: 'MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/style/qingshefeng.jpg'
          },
          {
            code: 'draw_decoration_style_cream',
            cueWord: '奶油风',
            name: '奶油风',
            ossKey: 'MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/style/naiyoufeng.jpg'
          },
          {
            code: 'draw_decoration_style_italian_minimalism',
            cueWord: '意式极简',
            name: '意式极简',
            ossKey: 'MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/style/yishijijian.jpg'
          }
        ],
        // 图片示例
        imageExampleList: [
          'MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/maopichutu/1.jpeg',
          'MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/maopichutu/2.jpeg',
          'MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/maopichutu/3.jpeg'
        ],
        // 出图数量
        imageQuantityList: [2, 4, 6, 8],
        // 空间类型
        spaceList: [
          {
            code: 'draw_space_type_living_room',
            cueWord: '客厅',
            name: '客厅',
            ossKey: null
          },
          {
            code: 'draw_space_type_bedroom',
            cueWord: '卧室',
            name: '卧室',
            ossKey: null
          },
          {
            code: 'draw_space_type_kitchen',
            cueWord: '厨房',
            name: '厨房',
            ossKey: null
          },
          {
            code: 'draw_space_type_dining_room',
            cueWord: '餐厅',
            name: '餐厅',
            ossKey: null
          },
          {
            code: 'draw_space_type_home_visit',
            cueWord: '入户',
            name: '入户',
            ossKey: null
          },
          {
            code: 'draw_space_type_bathroom',
            cueWord: '卫生间',
            name: '卫生间',
            ossKey: null
          },
          {
            code: 'draw_space_type_balcony',
            cueWord: '阳台',
            name: '阳台',
            ossKey: null
          },
          {
            code: 'draw_space_type_multifunctional_room',
            cueWord: '多功能房',
            name: '多功能房',
            ossKey: null
          }
        ]
      },
      params: {
        // 绘图类型
        drawType: '',
        // 热门风格
        decorationStyleList: [],
        // 套系 单选
        series: '',
        // 参考图ossKey
        referenceImageOssPath: '',
        // 原图附件
        originallyAttachments: [],
        // 设计空间
        spaceType: '',
        // 柜类
        cupboardType: '',
        // 出图数量
        drawCount: '',
        // 出图描述
        drawDesc: '',
        // 参考图附件
        referenceImageAttachments: [],
        // 原图ossKey
        imageOssPath: ''
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    // 业务信息
    businessInfo() {
      return businessTypeMap[this.params.drawType] || { title: 'AI出图' }
    },
    // 柜类列表
    cupboardList() {
      return this.aiDrawConfi.spaceList.find((item) => item.code === this.params.spaceType)?.cupboardList || []
    },
    styleName() {
      if (!this.params.decorationStyleList.length && !this.params.series) {
        return '请选择效果'
      } else if (this.params.decorationStyleList.length) {
        const styleList = this.aiDrawConfi.effectList.filter((item) => this.params.decorationStyleList.includes(item.code))
        return styleList.map((item) => item.name).join('、')
      } else {
        const styleList = this.aiDrawConfi.seriesList.filter((item) => item.code === this.params.series)
        return styleList[0].name
      }
    },
    containerStyle() {
      const bgImage = `${env.ossUrl}/MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/detail-bg.jpg`
      return `
        background: url('${bgImage}') no-repeat center;
        background-size: 100% 100%;
      `
    }
  },
  methods: {
    handlePath,
    getFlexPerchLength,
    showStylePopup() {
      const params = {
        decorationStyleList: this.params.decorationStyleList,
        series: this.params.series
      }
      this.$refs.stylePopupRef?.show(params)
    },
    confirmStyle(params) {
      this.params.decorationStyleList = params.decorationStyleList
      this.params.series = params.series
    },
    // 获取AI绘图配置
    async getAiDrawConfig(businessType) {
      const { status, message, data } = await this.$http(
        'business/selectAiDrawConfig',
        {
          drawType: businessType
        },
        {
          loading: '正在加载配置'
        }
      )
      if (!status) {
        this.$Toast(message)
        return
      }
      this.aiDrawConfi = data
      this.params.spaceType = this.aiDrawConfi?.spaceList[0]?.code || ''
      const decorationStyle = this.aiDrawConfi?.effectList[0]?.code || ''
      if (decorationStyle) {
        this.params.decorationStyleList = [decorationStyle]
      }
      this.params.drawCount = this.aiDrawConfi?.imageQuantityList[0] || 2
    },
    // 选择图片
    chooseImage(isReference = false) {
      const sheetList = {
        camera: '拍照',
        album: '从手机相册选择'
      }
      // 参考图增加素材广场选项
      if (isReference) {
        sheetList.material = '从素材广场选择'
      }
      return new Promise((resolve) => {
        actionSheet(Object.values(sheetList))
          .then((text) => {
            let sourceType = 'album'
            Object.keys(sheetList).forEach((key) => {
              if (sheetList[key] === text.value) {
                sourceType = key
              }
            })

            if (sourceType === 'material') {
              return this.chooseMaterial()
            }
            return chooseFile(sourceType)
          })
          .then(async (filepaths) => {
            if (!filepaths) {
              return
            }
            this.$showLoading()
            const { successList, failList } = await uploadMultipleImage({
              fileList: filepaths
            })
            if (failList.length > 0) {
              Confirm({
                content: '上传失败',
                cancelText: '查看详细',
                cancel() {
                  Alert(JSON.stringify(failList[0]))
                }
              })
            }
            this.$hideLoading()
            resolve({
              status: !!successList.length,
              fileInfo: successList[0]
            })
          })
      })
    },
    // 跳转素材广场页面
    chooseMaterial() {
      uni.$off('on-selector-group-case')
      uni.$once('on-selector-group-case', (rs) => {
        if (rs.image) {
          const image = rs.image.replace(env.ossUrl, '')
          this.params.referenceImageAttachments = [this.getImageInfo(image)]
          this.params.referenceImageOssPath = image
        }
      })
      const spaceName = this.aiDrawConfi.spaceList.find((item) => item.code === this.params.spaceType)?.name
      const nameMapCode = {
        客厅: 'keting',
        卧房: 'wofang',
        厨房: 'chufang',
        餐厅: 'canting',
        入户: 'ruhu',
        卫生间: 'weishengjian',
        阳台: 'yangtai',
        功能房: 'gongnengfang'
      }
      let spaceCode = nameMapCode[spaceName] || ''
      // 墙体出图跳转柜类
      if (this.params.drawType === 'draw_wall') {
        // 柜类
        const cupboardName = this.cupboardList.find((item) => item.code === this.params.cupboardType)?.name || ''
        this.$jumpTo({ name: 'ai-drawing-material-cabinet-type', params: { spaceCode, cupboardName: encodeURIComponent(cupboardName) } })
      } else {
        spaceCode === 'gongnengfang' && (spaceCode = 'duogongnengfang')
        this.$jumpTo({
          name: 'ai-drawing-material-group-case',
          params: { spaceCode, type: 'group' }
        })
      }
      return Promise.resolve(null)
    },
    // 原图上传
    async originImgUpload() {
      const { status, fileInfo } = await this.chooseImage()
      if (status) {
        this.params.originallyAttachments = [fileInfo]
        this.params.imageOssPath = fileInfo.ossKey
      }
    },
    // 删除原图
    originImgDelete() {
      this.params.originallyAttachments = []
      this.params.imageOssPath = ''
    },
    getImageInfo(ossKey) {
      const suffix = ossKey.split('.').pop()
      const name = ossKey.split('/').pop()
      return {
        suffix,
        name,
        size: 0,
        ossKey
      }
    },
    // 点击图片示例
    handleImageExample(ossKey) {
      if (!ossKey) {
        return
      }
      this.params.originallyAttachments = [this.getImageInfo(ossKey)]
      this.params.imageOssPath = ossKey
    },
    // 上传参考图
    async handleUploadReference() {
      const { status, fileInfo } = await this.chooseImage(true)
      if (status) {
        this.params.referenceImageAttachments = [fileInfo]
        this.params.referenceImageOssPath = fileInfo.ossKey
      }
    },
    // 删除参考图
    referenceImgDelete() {
      this.params.referenceImageAttachments = []
      this.params.referenceImageOssPath = ''
    },
    // 空间类型选择
    handleSpaceSelect(spaceId) {
      this.params.spaceType = spaceId
      this.params.cupboardType = ''
    },
    // 柜类选择
    handleCupboardSelect(cupboardInfo) {
      if (!cupboardInfo.isUse) {
        this.$Toast('即将开放')
        return
      }
      if (this.params.cupboardType === cupboardInfo.code) {
        this.params.cupboardType = ''
        return
      }
      this.params.cupboardType = cupboardInfo.code
    },
    // 数量选择
    handleCountSelect(count) {
      this.params.drawCount = count
    },
    // 描述关键词点击
    handleDescriptionItem(item) {
      if (!this.params.drawDesc.includes(item)) {
        if (!this.params.drawDesc) {
          this.params.drawDesc = item
        } else {
          this.params.drawDesc = this.params.drawDesc + ',' + item
        }
      }
    },
    // 订阅通知
    handleSubscribe() {
      uni.requestSubscribeMessage({
        tmplIds: ['KdTJZ-9MDJonaRJLBH4IDAcuYbn6WaEXThkvmShxjYk']
      })
    },
    // 生成图片
    async handleGenerate() {
      if (!this.params.imageOssPath) {
        this.$Toast(`请先上传${this.businessInfo.title}`)
        return
      }
      // 风格 套系必选一个
      if (this.params.decorationStyleList.length === 0 && !this.params.series) {
        this.$Toast('请选择风格')
        return
      }
      // 订阅通知
      this.handleSubscribe()
      const { status, message, data } = await this.$http('business/aiDrawSchemeSave', this.params, {
        loading: true
      })
      if (!status) {
        this.$Toast(message)
        return
      }

      this.guidance === 'yes' && this.saveBehavior()

      this.$jumpTo({
        name: 'ai-drawing-works-detail',
        params: {
          guidance: this.guidance,
          drawType: this.params.drawType,
          drawId: data
        }
      })
    },
    // 记录生图痕迹
    async saveBehavior() {
      const { status, message } = await this.$http('home/saveOperation', {
        operateType: 'view',
        businessType: 'ai-drawing',
        businessCode: 'home-guidance',
        mainUserId: this.userInfo.mainUserId
      })
      if (!status) {
        this.$Toast(message)
        return
      }
      uni.$emit('ai-drawing-guidance-end')
    }
  },
  onLoad(options) {
    setPageTitle(options?.title || 'AI出图')
    this.params.drawType = options?.drawType || 'draw_blank'
    this.guidance = options?.guidance || ''
    this.referencePicture = options?.referencePicture || '' // 参考图
    if (this.referencePicture) {
      this.params.referenceImageAttachments = [{ ossKey: this.referencePicture }]
    }
    this.handleImageExample(options?.imageOssPath || '')
    this.getAiDrawConfig(this.params.drawType)
  }
}
</script>

<style lang="scss" scoped>
.ai-drawing-container {
  background: #030812;
}
.char-count {
  font-size: 24rpx;
  color: #999;
  font-weight: normal;
}

// 通用内容区域
.section-content {
  background-image: linear-gradient(180deg, rgba(225, 225, 255, 0.06) 0%, rgba(191, 192, 255, 0.08) 50%, rgba(225, 225, 255, 0.2) 100%);
  border: 2rpx solid rgba(225, 225, 255, 0.02);
  border-radius: 12rpx;
  padding: 24rpx;
  &.pb6 {
    padding-bottom: 36rpx;
  }
}

// 通用内容区域标题
.section-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #fff;
  line-height: 1;
}

// 通用内容区域标题右侧
.section-title-right {
  font-weight: 400;
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.7);
  line-height: 1;
  display: inline-block;
  vertical-align: middle;
  margin-left: 24rpx;
}

// 通用内容区域线框 - 虚线
.section-content-line {
  border: 2rpx dashed rgba(255, 255, 255, 0.45);
  border-radius: 8rpx;
  margin-top: 24rpx;
  padding: 24rpx;
  background: rgba(255, 255, 255, 0.1);
}

/* 上传区域样式 */
.upload-section {
  background: #ffffff;
  border-radius: 12rpx;
  padding: 24rpx;
}

.upload-tip {
  font-size: 28rpx;
  color: #fff;
  text-align: center;
  line-height: 1;
  margin-top: 36rpx;
}

.upload-tip-recommend-tips {
  font-weight: 400;
  font-size: 24rpx;
  color: #999999;
  text-align: center;
  line-height: 1;
}

.preview-area {
  position: relative;
  width: 100%;
  height: 400rpx;
  border-radius: 12rpx;
  overflow: hidden;
}

.preview-actions {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: flex-end;
  padding: 20rpx;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.5), transparent);
}

.action-btn {
  padding: 10rpx 30rpx;
  background-color: rgba(255, 255, 255, 0.8);
  border-radius: 8rpx;
  font-size: 24rpx;
  margin-left: 20rpx;
}

.delete-btn {
  background: rgba(0, 0, 0, 0.4);
  color: #fff;
}

.reupload-btn {
  background-image: linear-gradient(90deg, #3bdeff 0%, #7235ff 100%);
  color: #fff;
}

/* 柜类选择区域样式 */

.cupboard-list {
  white-space: nowrap;
}

.cupboard-item {
  display: inline-block;
  margin-right: 20rpx;
  text-align: center;
  vertical-align: top;
  position: relative;
}

.cupboard-item-content {
  position: relative;
  width: 100rpx;
  height: 100rpx;
  border-radius: 100rpx;
  overflow: hidden;
}

.cupboard-item-active {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

.cupboard-item-active-bg {
  background-image: conic-gradient(from 1.5708rad at 50% 50%, #349eff 25%, #5a05ff 100%);
  width: 100%;
  height: 100%;
  position: absolute;
  left: 0;
  top: 0;
  z-index: 2;
  opacity: 0.58;
}

.cupboard-item-active-icon {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  z-index: 3;
}

.cupboard-item-tips {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  z-index: 3;
  color: #fff;
  font-size: 24rpx;
  background-color: rgba(0, 0, 0, 0.3);
}

.cupboard-name {
  font-size: 24rpx;
  color: #fff;
  margin-top: 16rpx;
}

/* 空间类型选择区域样式 */
.space-section {
  margin-bottom: 40rpx;
}

.space-tag {
  width: 146rpx;
  height: 76rpx;
  line-height: 76rpx;
  border-radius: 16rpx;
  font-weight: 400;
  font-size: 28rpx;
  color: #fff;
  text-align: center;
  border: 1rpx solid #999999;
  box-sizing: border-box;
  background: rgba(255, 255, 255, 0.1);
  &.hide {
    background: transparent;
    border: none;
  }
}

.space-tag.active {
  background-image: linear-gradient(90deg, #3bdeff 0%, #7235ff 100%);
  color: #fff;
  border: none;
}

/* 描述输入区域样式 */
.description-section {
  margin-bottom: 40rpx;
}

.description-input {
  /deep/ .u-textarea {
    background: rgba(255, 255, 255, 0.1);
    border: none;
    border: none;
  }
  /deep/ .u-textarea__field {
    color: #999999;
    font-size: 24rpx;
  }
  /deep/ .u-textarea__count {
    background: transparent !important;
    color: #cccccc;
  }
}

.description-item {
  width: calc(50% - 12rpx);
  height: 76rpx;
  line-height: 76rpx;
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
  border-radius: 8rpx;
  font-weight: 400;
  font-size: 28rpx;
  padding: 0 24rpx;
  margin-top: 24rpx;
  box-sizing: border-box;
}

/* 数量选择区域样式 */
.count-section {
  margin-bottom: 40rpx;
}

.count-options {
  display: flex;
}

.count-option {
  width: 146rpx;
  height: 76rpx;
  line-height: 76rpx;
  text-align: center;
  border-radius: 16rpx;
  margin-right: 24rpx;
  font-size: 28rpx;
  font-weight: 400;
  color: #fff;
  box-sizing: border-box;
  &.active {
    background-image: linear-gradient(90deg, #3bdeff 0%, #7235ff 100%);
    color: #fff;
  }
}

.style-input {
  padding: 24rpx;
  background: rgba(255, 255, 255, 0.1);
  border: 1rpx solid rgba(255, 255, 255, 0.36);
  border-radius: 8rpx;
  .style-input-text {
    font-weight: 400;
    font-size: 28rpx;
    color: #fff;
  }
}

// 底部操作区
.ai-drawing-footer {
  position: fixed;
  width: 100%;
  bottom: 0;
  z-index: 9;
  box-sizing: border-box;
  background: #000000;
  box-shadow: 0 -1rpx 4rpx 0 #676767;
  .submit-btn {
    line-height: 88rpx;
    color: #fff;
    background-image: linear-gradient(90deg, #3bdeff 0%, #7235ff 100%);
    border-radius: 44rpx;
    font-size: 32rpx;
    text-align: center;
  }
}
.mask-pointer1 {
  position: absolute;
  top: 150rpx;
  right: 30rpx;
  z-index: 99999;
}
.mask-pointer2 {
  position: fixed;
  bottom: 120rpx;
  left: 0rpx;
  z-index: 99999;
}
.section-container {
  position: relative;
}
.section-margin-t {
  margin-top: calc(510rpx + 24rpx);
}
.first-section-content {
  position: absolute;
  top: 0;
  left: 24rpx;
  width: 702rpx;
  height: 510rpx;
  box-sizing: border-box;
}
</style>
