<template>
  <view class="share-popup-panel">
    <u-popup
      v-if="shareShow"
      :show="shareShow"
      mode="bottom"
      :customStyle="{
        borderRadius: '52rpx 52rpx 2rpx 2rpx',
        overflow: 'hidden'
      }"
      :closeOnClickOverlay="true"
      @close="close"
    >
      <div class="share op-flex-y op-flex-between">
        <div class="share-content op-flex op-flex-around">
          <div class="op-flex-1 op-flex-y op-flex-items-center" @click="shareUserCenter">
            <view class="share-icon-bg bg-wechat op-flex-xy-center">
              <sl-icon name="fenxiang3" color="#FFF" size="26"></sl-icon>
            </view>
            <view class="share-text">小程序分享</view>
          </div>
          <div class="op-flex-1 op-flex-y op-flex-items-center" @click="createPosters">
            <view class="share-icon-bg bg-share op-flex-xy-center">
              <sl-icon name="shengchenghaibao" color="#FFF" size="26"></sl-icon>
            </view>
            <view class="share-text">生成海报</view>
          </div>
        </div>
        <div class="cancel-btn" @click="close()">取消</div>
      </div>
    </u-popup>

    <u-popup
      :show="posterShow"
      ref="poster"
      mode="center"
      :customStyle="{
        borderRadius: '16rpx',
        overflow: 'hidden'
      }"
      :safeAreaInsetBottom="false"
      @close="handlePposterClose"
    >
      <view class="op-share-poster" :style="{ width: posterWidth }">
        <image :src="posterUrl" :style="{ width: posterWidth, height: posterHeight, borderRadius: '16rpx' }"></image>
        <div class="btn-group op-m-x-lg">
          <div class="post-cancel-btn" @click="close()">取消</div>
          <div class="save-btn" @click="saveDraw">保存到相册</div>
        </div>
      </view>
    </u-popup>

    <!-- 海报图生成容器 -->
    <!-- <painter
      v-if="painterConfig.palette"
      customStyle="position: absolute; left: -99999rpx;"
      :dancePalette="painterConfig.dancePalette"
      :palette="painterConfig.palette"
      :LRU="true"
      @didShow="handleDidShow"
      @imgOK="handleImgOk"
      @imgErr="handleImgErr"
      widthPixels="1000"
    /> -->
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import { Toast, Alert } from '@/utils/dialog'
import { handlePath, objectToQuery, handleShareCommonData } from '@/utils/tools'
import { OP_UC_MP_APPID } from '@/utils/_var'
import env from '@/utils/env'

const imageConfig = {
  default: `${env.ossUrl}/InstallPic/wxapp_other_cate.png`,
  chugui: `${env.ossUrl}/InstallPic/wxapp_chugui.jpg`,
  yigui: `${env.ossUrl}/InstallPic/wxapp_yigui.jpg`,
  oboli: `${env.ossUrl}/InstallPic/wxapp_oboli.jpg`
}
export default {
  props: {
    // 模板信息
    orderSimpleInfo: {
      type: Object,
      default: () => {
        return {}
      }
    },
    shareData: {
      type: Object,
      default: () => null
    }
  },
  data() {
    return {
      // 展示分享弹窗
      shareShow: false,
      // 是否展示海报弹窗
      posterShow: false,
      // 海报图临时Url
      posterUrl: null,
      posterWidth: '600rpx',
      posterHeight: '850rpx',
      painterConfig: {
        palette: null, // 静态模板
        dancePalette: null, // 动态模板
        currentPalette: null // 获取模板
      },
      qrCodeConfig: {
        category_chugui: {
          qrCodeIsExisting: true,
          smallProgramImgHeader: imageConfig.chugui,
          smallProgramImgQrCode: '',
          smallProgramText:
            '   尊敬的客户您好！我们已对您家的全屋定制方案全力跟进，请您识别二维码，相关进度信息可以通过小程序进行查询，谢谢！',
          smallProgramTitle: '扫码获取订单进度'
        },
        category_yigui: {
          qrCodeIsExisting: true,
          smallProgramImgHeader: imageConfig.yigui,
          smallProgramImgQrCode: '',
          smallProgramText: '   尊敬的客户您好！我们已对您家的全屋定制方案全力跟进，请您识别二维码，及时关注进度',
          smallProgramTitle: '扫码获取订单进度'
        },
        brand_oboli: {
          qrCodeIsExisting: true,
          smallProgramImgHeader: imageConfig.oboli,
          smallProgramImgQrCode: '',
          smallProgramText: '   尊敬的客户您好！我们已对您家的全屋定制方案全力跟进，请您识别二维码，及时关注进度',
          smallProgramTitle: '扫码获取订单进度'
        },
        default: {
          qrCodeIsExisting: true,
          smallProgramImgHeader: imageConfig.default,
          smallProgramImgQrCode: '',
          smallProgramText: '   尊敬的客户您好！我们已对您家的全屋定制方案全力跟进，请您识别二维码，及时关注进度',
          smallProgramTitle: '扫码获取订单进度'
        }
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    userId() {
      return this?.userInfo?.id
    },
    // 客户信息
    customerInfo() {
      return this.orderSimpleInfo?.customerInfo
    },
    extraData() {
      return {
        ...this.shareData,
        contractCustomerTel: this?.customerInfo?.telEncrypt,
        mtdsUserId: this?.userInfo?.id,
        fromApplication: 'sale-tool'
      }
    },
    // 根据品牌品类处理海报参数
    smallProgram() {
      const brand = this.orderSimpleInfo?.brand
      const category = this.orderSimpleInfo?.category
      let key = 'default'
      if (!brand || !category) {
        return this.qrCodeConfig[key]
      }
      if (brand === 'brand_oboli') {
        key = brand
      } else if (brand === 'brand_oppein' && this.qrCodeConfig[category]) {
        key = category
      } else {
        key = 'default'
      }
      return this.qrCodeConfig[key]
    }
  },
  methods: {
    ...mapActions(['addInteractTrail']),
    show() {
      this.shareShow = true
      this.$emit('show')
    },
    close() {
      this.shareShow = false
      this.handlePposterClose()
      this.$emit('close')
    },
    // 生成海报分享
    createPosters() {
      this.shareShow = false
      this.initPalette(this.orderSimpleInfo, this.extraData)
    },
    // 展示海报弹窗
    handlePposterShow(imgUrl) {
      this.posterShow = true
      this.posterUrl = imgUrl
    },
    // 关闭海报弹窗
    handlePposterClose() {
      this.posterShow = false
      this.painterConfig.palette = null
      this.$emit('painterConfigChange', this.painterConfig)
    },
    getTemplate(data, qrcodeRes) {
      let bgColor = '#91a7d1'
      if (data.tmplType === 'template2') {
        bgColor = 'linear-gradient(-90deg, #5479b2 0%, #422332 100%)'
      }
      let qrcode = null
      if (qrcodeRes.qrcodeUrl) {
        qrcode = `${env.ossUrl}/${qrcodeRes.qrcodeUrl}`
      }
      return {
        width: '600rpx',
        height: '850rpx',
        background: bgColor,
        boxShadow: '0px 17px 34rpx -21rpx rgba(0, 0, 0, 0.1)',
        position: 'relative',
        views: [
          {
            id: 'image_1',
            type: 'image',
            url: this.smallProgram.smallProgramImgHeader,
            css: {
              mode: 'aspectFill',
              position: 'absolute',
              top: '0',
              left: '0',
              right: '0',
              width: '600rpx',
              height: '450rpx',
              zIndex: '1'
            }
          },
          {
            id: 'rect_foot',
            type: 'rect',
            css: {
              height: '400rpx',
              width: '100%',
              position: 'absolute',
              bottom: '0rpx',
              left: '0rpx',
              right: '0rpx',
              color: '#FFF'
            }
          },
          {
            id: 'text_introduction',
            type: 'text',
            text: this.smallProgram.smallProgramText,
            css: [
              {
                fontSize: '26rpx',
                fontWeight: '400',
                width: '240rpx',
                height: '330rpx',
                maxLines: '10',
                color: '#333',
                lineHeight: '35rpx',
                position: 'absolute',
                top: '550rpx',
                left: '34rpx'
              }
            ]
          },
          {
            id: 'rect_line',
            type: 'rect',
            css: {
              height: '330rpx',
              width: '1rpx',
              position: 'absolute',
              bottom: '50rpx',
              left: '50%',
              color: '#666'
            }
          },
          {
            id: 'image_qrcode',
            type: 'image',
            url: handlePath(qrcode),
            css: {
              mode: 'aspectFill',
              position: 'absolute',
              top: '520rpx',
              right: '50rpx',
              width: '200rpx',
              height: '200rpx',
              zIndex: '1'
            }
          },
          {
            id: 'text_tips',
            type: 'text',
            text: this.smallProgram.smallProgramTitle,
            css: [
              {
                fontSize: '26rpx',
                fontWeight: '400',
                width: '230rpx',
                color: '#333',
                position: 'absolute',
                bottom: '60rpx',
                right: '20rpx'
              }
            ]
          }
        ]
      }
    },
    getQrCodeCreate(query = {}) {
      const shareData = handleShareCommonData(query, true)
      // envVersion	string 非必须 要打开的小程序版本。正式版为 RELEASE，体验版为 TRIAL，开发版为 DEVELOP，不传默认正式版
      const envVersion = env.envVersion.toLocaleUpperCase()
      const sharePath = 'pages/discover/Find'

      const consoleStyle = 'color: #fff; background: #2d2d2d; padding:5px; border-radius: 4px;'
      console.info(`%c生成海报分享 sharePage： ${sharePath}`, consoleStyle)
      console.info(`%c生成海报分享 extraData： ${objectToQuery(shareData)}`, consoleStyle)
      console.info(`%c生成海报分享 extraData： ${JSON.stringify(shareData)}`, consoleStyle)

      const originalScene = JSON.stringify(shareData)
      const data = {
        encrypt: true,
        appid: OP_UC_MP_APPID,
        page: sharePath,
        originalScene,
        envVersion,
        width: 500,
        autoColor: true,
        isHyaline: true,
        lineColorR: '67',
        lineColorG: '120',
        lineColorB: '255'
      }
      // 接口文档 http://10.10.1.244:3000/project/43/interface/api/3946
      return this.$http('common/qrCodeCreate', data).then((res) => {
        return res.data || { qrcodeUrl: '' }
      })
    },
    /**
     * 保存图片到手机相册
     * */
    saveDraw() {
      /* #ifdef MP-WEIXIN */
      uni.saveImageToPhotosAlbum({
        filePath: this.posterUrl,
        success: (res) => {
          Toast('保存成功！')
          this.posterShow = false
          this.$emit('close')
        },
        fail: (err) => {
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
                    success(res) {}
                  })
                } else if (res.cancel) {
                  this.$Toast('取消授权，保存失败')
                }
              }
            })
          }
        }
      })
      /* #endif */
      /* #ifndef MP-WEIXIN */
      Alert('请右键图片保存')
      /* #endif */
    },
    // 去个人中心分享
    shareUserCenter() {
      const extraData = handleShareCommonData(this.extraData)
      const sharePath = 'pages/saleTool/pages-contract/index'

      const consoleStyle = 'color: #fff; background: #2d2d2d; padding:5px; border-radius: 4px;'
      console.info(`%c小程序分享 sharePage： ${sharePath}`, consoleStyle)
      console.info(`%c小程序分享 extraData： ${objectToQuery(extraData)}`, consoleStyle)
      console.info(`%c小程序分享 extraData： ${JSON.stringify(extraData)}`, consoleStyle)

      uni.navigateToMiniProgram({
        appId: OP_UC_MP_APPID,
        path: sharePath,
        extraData,
        envVersion: env.envVersion, // develop:开发版/trial:体验版/release:正式版
        success: () => {
          this.shareShow = false
          this.$emit('confirm')
        },
        fail: () => {
          this.close()
        },
        complete: () => {}
      })
    },

    // 海报生成
    async initPalette(orderSimpleInfo, shareData) {
      this.$showLoading('正在生成海报...')
      this.painterConfig.palette = null
      this.$emit('painterConfigChange', this.painterConfig)
      // 小程序码
      const qrcodeRes = await this.getQrCodeCreate(shareData)
      this.painterConfig.dancePalette = this.getTemplate(orderSimpleInfo, qrcodeRes)
      this.painterConfig.palette = this.painterConfig.dancePalette
      this.$emit('painterConfigChange', this.painterConfig)
      this.$emit('confirm')
    },
    // 绘制结束生成URL成功
    handleImgOk(data) {
      this.handlePposterShow(data.path)
      setTimeout(() => {
        this.painterConfig.palette = null
        this.$emit('painterConfigChange', this.painterConfig)
      }, 100)
    },
    // 绘制结束生成URL失败
    handleImgErr(e) {
      this.$Toast('海报生成失败')
    },
    // 绘制结束
    handleDidShow() {
      this.$hideLoading()
    }
  }
}
</script>
<style lang="scss" scoped>
.share-popup-panel {
  position: relative;
  overflow: hidden;
}
.share {
  border-radius: 52rpx 52rpx 2rpx 2rpx;

  &-content {
    padding: 60rpx 0;
    background-color: rgba(0, 0, 0, 0.05);
  }

  &-icon-bg {
    width: 120rpx;
    height: 120rpx;
    border-radius: 100%;
    &.bg-wechat {
      background-color: #06c285;
    }
    &.bg-share {
      background-color: #f65032;
    }
  }

  &-text {
    margin-top: 10rpx;
    color: #666666;
    font-size: 22rpx;
    line-height: 30rpx;
    height: 30rpx;
  }
  .cancel-btn {
    font-size: 34rpx;
    font-weight: 400;
    height: 120rpx;
    text-align: center;
    line-height: 120rpx;
    color: #333;
    background-color: #fff;
  }
}

.op-share-poster {
  overflow: hidden;
}
.btn-group {
  display: flex;
  flex-direction: row;
  box-sizing: border-box;
  justify-content: space-between;
}
.save-btn {
  height: 76rpx;
  width: calc(50% - 12rpx);
  background-color: $u-primary;
  margin-bottom: 24rpx;
  line-height: 76rpx;
  text-align: center;
  font-size: 28rpx;
  border-radius: 45rpx;
  color: #ffffff;
}
.post-cancel-btn {
  height: 76rpx;
  width: calc(50% - 12rpx);
  margin-bottom: 24rpx;
  line-height: 76rpx;
  text-align: center;
  font-size: 28rpx;
  border-radius: 45rpx;
  border: solid 1rpx #fa3534;
  color: #fa3534;
  background: #fff;
}
</style>
