<template>
  <!-- 上传自定义图片弹窗 -->
  <u-popup :show="showUploadPopup" mode="bottom" bgColor="transparent" round="36rpx" @close="onClose" :safeAreaInsetBottom="false">
    <div class="upload-panel">
      <div class="op-p-x-lg" style="min-height: 816rpx">
        <div class="upload-panel-close op-flex-xy-center" @click="onClose">
          <u-icon name="close" size="28rpx" color="#9e9e9f"></u-icon>
        </div>
        <div class="upload-panel-title">上传图片</div>
        <!-- 上传图片部分 -->
        <view class="section-content">
          <view class="section-content-line" v-if="!uploadImage">
            <view class="op-m-t-lg op-m-b-lg op-flex op-flex-xy-center" @click="originImgUpload">
              <sl-image-custom
                width="141rpx"
                height="106rpx"
                src="/MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/index/upload.png"
                bgColor="transparent"
                :showLoading="false"
                :showError="false"
              ></sl-image-custom>
            </view>
            <view class="upload-tip" @click="originImgUpload">点击上传家居/精装图，图片不超过20M</view>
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
                      :showLoading="false"
                    ></sl-image-custom>
                  </view>
                </view>
              </view>
            </view>
          </view>
          <view class="preview-area" v-else>
            <sl-image-custom
              width="100%"
              height="560rpx"
              mode="aspectFill"
              :src="uploadImage"
              bgColor="transparent"
              ossProcess="800"
            ></sl-image-custom>
            <view class="preview-actions">
              <view class="action-btn delete-btn" @click="originImgDelete">删除</view>
              <view class="action-btn reupload-btn" @click="originImgUpload">重传</view>
            </view>
          </view>
        </view>
        <view class="op-m-b-lg" v-if="checkProduct">
          <div class="title">换搭的产品：</div>
          <div class="empty scroll-list-item op-flex-y-center">
            <sl-image-custom :src="checkProduct.ossKey" width="220rpx" height="165rpx" radius="8rpx" isPreview></sl-image-custom>
            <view class="op-m-l-50 op-flex-1">
              <view class="item-title">{{ checkProduct.title }}</view>
              <view class="label-list">{{ checkProduct.label }}</view>
            </view>
          </div>
        </view>
      </div>
      <div class="upload-bottom">
        <view class="submit-btn" :class="{ disabled: !uploadImage }" @click="handleSubmit">下一步</view>
      </div>
    </div>
  </u-popup>
</template>
<script>
import { handlePath } from '@/utils/tools'
import { chooseFile, actionSheet } from '@/utils/uniapi'
import { uploadMultipleImage } from '@/libs/alioss/uploadFilePublic.js'
import { Alert, Confirm } from '@/utils/dialog'
import env from '@/utils/env'

export default {
  data() {
    return {
      showUploadPopup: false,
      uploadImage: '',
      // 图片示例
      aiDrawConfi: {
        imageExampleList: [
          'MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/maopichutu/1.jpeg',
          'MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/maopichutu/2.jpeg',
          'MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/maopichutu/3.jpeg'
        ]
      },
      checkProduct: null,
      drawType: null
    }
  },
  mounted() {
    this.getAiDrawConfig()
  },
  methods: {
    async getCheckProduct(id) {
      const { status, data, message } = await this.$http('business/aiImageReplaceList', {
        articleId: id
      })
      if (!status) {
        this.$Toast(message, () => {
          this.$back()
        })
        return
      }
      if (!data?.records || data.records.length === 0) {
        this.$Toast('找不到该产品的训练记录', () => {
          this.$back()
        })
        return
      }
      this.checkProduct = data.records.map((x) => ({ ...x, label: x.labelList.map((l) => l.labelName).join('/') }))[0]
    },
    show(e) {
      this.showUploadPopup = true
      if (e && e.referencePicture) {
        this.uploadImage = e.referencePicture
      }
      if (e && e.drawType) {
        this.drawType = e.drawType
      }
      if (e && e.drawType === 'draw_product' && e.productId) {
        this.getCheckProduct(e.productId)
      }
    },
    onClose() {
      this.showUploadPopup = false
      if (this.drawType) {
        this.handleSubmit()
      }
    },
    handlePath,
    // 获取AI绘图配置
    async getAiDrawConfig() {
      const { status, message, data } = await this.$http('business/selectAiDrawConfig', {
        drawType: 'ai_alone_edit'
      })
      if (!status) {
        this.$Toast(message)
        return
      }
      this.aiDrawConfi = data
    },
    // 选择图片
    chooseImage() {
      const sheetList = {
        camera: '拍照',
        album: '从手机相册选择',
        material: '从素材广场选择'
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
          this.uploadImage = image
        }
      })
      this.$jumpTo({
        name: 'ai-drawing-material-group-case',
        params: { spaceCode: '', type: 'group' }
      })
      return Promise.resolve(null)
    },
    // 原图上传
    async originImgUpload() {
      const { status, fileInfo } = await this.chooseImage()
      if (status) {
        this.uploadImage = fileInfo.ossKey
      }
    },
    // 删除原图
    originImgDelete() {
      this.uploadImage = ''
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
      this.uploadImage = ossKey
    },
    handleSubmit() {
      if (!this.uploadImage) {
        return
      }
      if (this.drawType === 'draw_product' && this.checkProduct) {
        this.$emit('submitInfo', {
          drawType: this.drawType,
          uploadImage: this.uploadImage,
          checkProduct: this.checkProduct
        })
      } else {
        this.$emit('submit', this.uploadImage)
      }
      this.showUploadPopup = false
    }
  }
}
</script>
<style lang="scss" scoped>
.upload-panel {
  background-color: #181818;
  border-radius: 36rpx 36rpx 0 0;
  position: relative;
  font-family: PingFangSC-Regular;
  font-weight: 400;
  .upload-panel-title {
    color: #ffffff;
    line-height: 120rpx;
    font-size: 30rpx;
    text-align: center;
  }
  .upload-panel-close {
    position: absolute;
    right: 30rpx;
    top: 24rpx;
    height: 44rpx;
    width: 44rpx;
  }
  .upload-bottom {
    height: 193rpx;
    padding: 29rpx 24rpx 0;
    box-sizing: border-box;
    background-color: #000;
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

// 通用内容区域线框 - 虚线
.section-content-line {
  border: 2rpx dashed rgba(255, 255, 255, 0.45);
  border-radius: 8rpx;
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
  height: 560rpx;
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
.title {
  line-height: 42rpx;
  font-size: 30rpx;
  color: #ffffff;
  padding-top: 24rpx;
  padding-bottom: 20rpx;
}
.empty {
  height: 213rpx;
  box-sizing: border-box;
  background: #ffffff26;
  border: 1rpx dashed #ffffff73;
  border-radius: 8rpx;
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
</style>
