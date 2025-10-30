<template>
  <view class="calling-card__container">
    <!-- 名片模板 -->
    <view class="head-container op-m-t-lg">
      <CardTemplate
        ref="cardTemplate"
        :callingCardInfo="callingCardInfo"
        :showToggle="true"
        :templateType="callingCardInfo.tmplType"
      ></CardTemplate>
    </view>

    <!-- 名片信息 -->
    <CallingCardInfo v-model="callingCardInfo"></CallingCardInfo>

    <!-- 名片案例、素材 -->
    <CallingCardMoreData v-model="callingCardInfo"></CallingCardMoreData>

    <view class="foot-container safe-padding-bottom">
      <div class="op-flex-xy-center op-flex-between op-p-lg">
        <view class="op-flex-1">
          <u-button text="预览" size="small" @click="callingCardPreview"></u-button>
        </view>
        <!-- <view class="op-flex-1 op-m-l-20">
          <u-button type="primary" text="名片分享" size="small" @click="handleShare"></u-button>
        </view> -->
        <view class="op-flex-1 op-m-l-20">
          <u-button type="primary" text="保存" size="small" @click="setBizcard(true)"></u-button>
        </view>
      </div>
    </view>

    <CanvasScreenshots
      ref="canvasScreenshotsRef"
      :shareData="shareData"
      :callingCardInfo="callingCardInfo"
      @painterConfigChange="painterConfigChange"
    ></CanvasScreenshots>

    <KuPainter
      customStyle="position: absolute; left: -99999rpx;"
      :dancePalette="painterConfig.dancePalette"
      :palette="painterConfig.palette"
      :LRU="true"
      @didShow="handleDidShow"
      @imgOK="handleImgOk"
      @imgErr="handleImgErr"
      scaleRatio="3"
    />
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import env from '@/utils/env'
import { isMobile } from '@/utils/validate'

import CardTemplate from './components/card-template'
import CallingCardInfo from './components/calling-card-info'
import CallingCardMoreData from './components/calling-card-more-data'
import CanvasScreenshots from './components/canvas-screenshots'
import KuPainter from '@/root-components/ku-painter'
import storage from '@/utils/storage'

export default {
  components: { CardTemplate, CallingCardInfo, CallingCardMoreData, CanvasScreenshots, KuPainter },
  data() {
    return {
      ossUrl: env.ossUrl,
      // 用户id
      mtdsUserId: null,
      // 名片信息
      callingCardInfo: {
        tmplType: 'template1', // 模板类型
        name: '',
        mobile: '',
        tel: '',
        position: '',
        address: '',
        introduction: '',
        avatar: '',
        qrcodeType: 'WECHAT',
        qrcode: '',
        wxworkQrcode: '',
        caseList: [],
        articleList: [],
        customerNum: '',
        serviceLength: '',
        orgName: '',
        orgGroupName: '欧派家居集团',
        cardShareContent: `会员积分|甄选好物\n海量案例|装修避坑\n优惠活动|直播爆品\n微信扫码|立享特权`
      },
      painterConfig: {
        palette: null, // 静态模板
        dancePalette: null, // 动态模板
        currentPalette: null // 获取模板
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    // 已选案例ids
    caseIds() {
      return this.callingCardInfo?.caseList.reduce((prev, next) => {
        prev.push(next.id)
        return prev
      }, [])
    },
    // 已选素材ids
    articleIds() {
      return this.callingCardInfo?.articleList.reduce((prev, next) => {
        prev.push(next.id)
        return prev
      }, [])
    },
    // 分享带的参数。
    shareData() {
      return {
        shareType: 'callingCard',
        mtdsUserId: this?.userInfo?.id,
        saleOrgId: this?.userInfo?.orgId,
        title: this.callingCardInfo?.name ? `${this.callingCardInfo?.name}的名片信息` : '分享名片'
      }
    }
  },
  methods: {
    resetCallingCardInfo() {
      const wxworkQrcode = this.callingCardInfo.wxworkQrcode
      this.callingCardInfo = null
      this.callingCardInfo = {
        tmplType: 'template1', // 模板类型
        name: '',
        mobile: '',
        tel: '',
        position: '',
        address: '',
        introduction: '',
        avatar: '',
        qrcodeType: 'WECHAT',
        wxworkQrcode: wxworkQrcode,
        qrcode: '',
        caseList: [],
        articleList: [],
        customerNum: '',
        serviceLength: '',
        orgName: '',
        orgGroupName: '欧派家居集团',
        cardShareContent: `会员积分|甄选好物\n海量案例|装修避坑\n优惠活动|直播爆品\n微信扫码|立享特权`
      }
    },
    // 获取名片信息
    async getBizcard(loading = true, isReset = false) {
      const { status, data, message } = await this.$http(
        'callingCard/getBizcard',
        {},
        {
          loading: loading ? '获取名片信息...' : false
        }
      )
      if (!status) {
        uni.showToast({ title: message || '名片信获取失败', icon: 'none' })
        return
      }
      if (data) {
        Object.keys(this.callingCardInfo).forEach((item) => {
          data[item] && (this.callingCardInfo[item] = data[item])
          if (item === 'articleList') {
            this.callingCardInfo[item] = data[item].map((x) => ({ ...x, businessType: 'MATERIAL', title: x.title || x.name }))
          }
        })

        // 储存本地名片信息
        if (isReset) {
          const { id: userInfoId } = this.userInfo
          let bizcardKey = null
          if (userInfoId) {
            bizcardKey = `bizcard-${userInfoId}`
            storage.setItem(bizcardKey, data)
          }
        }
      }
    },
    // 保存名片信息
    async setBizcard(isReset = false, loading = '保存名片...') {
      if (!this.checkParams()) {
        return false
      }
      const callingCardInfo = this.$deepClone(this.callingCardInfo)
      delete callingCardInfo.caseList
      delete callingCardInfo.articleList
      const { status, message } = await this.$http('callingCard/setBizcard', callingCardInfo, {
        loading
      })
      if (!status) {
        uni.showToast({ title: message || '名片保存失败', icon: 'none' })
        return false
      }
      loading && uni.showToast({ title: '名片保存成功' })
      if (isReset) {
        setTimeout(() => {
          this.resetCallingCardInfo()
          this.getBizcard(!!loading, isReset)
        }, 1500)
      }
      uni.$emit('CALLING_CARD_SAVED')
      return true
    },
    // 预览名片
    callingCardPreview() {
      this.$storage.setItem('CALLING_CARD_PREVIEW_INFO', this.callingCardInfo)
      this.$jumpTo({
        name: 'calling-card-preview',
        params: {
          type: 'preview'
        }
      })
    },
    checkParams() {
      if (!this.callingCardInfo?.name) {
        this.$Toast('请填写姓名')
        return false
      }
      if (!this.callingCardInfo?.mobile || !isMobile(this.callingCardInfo?.mobile)) {
        this.$Toast('请填写正确的手机号')
        return false
      }
      if (!this.callingCardInfo?.avatar) {
        this.$Toast('请上传头像')
        return false
      }
      if (!this.callingCardInfo?.position) {
        this.$Toast('请填写职位信息')
        return false
      }
      if (!this.callingCardInfo?.qrcode) {
        this.$Toast('请上传二维码')
        return false
      }
      if (!this.callingCardInfo?.address) {
        this.$Toast('请填写地址信息')
        return false
      }
      if (!this.callingCardInfo?.introduction) {
        this.$Toast('请填写个人介绍')
        return false
      }
      if (!this.callingCardInfo?.orgName) {
        this.$Toast('请填写商场名称')
        return false
      }
      if (!this.callingCardInfo?.orgGroupName) {
        this.$Toast('请填写集团名称')
        return false
      }
      if (!this.callingCardInfo?.cardShareContent) {
        this.$Toast('请填写名片宣传语')
        return false
      }
      return true
    },
    // 名片分享
    async handleShare() {
      if (!this.checkParams()) {
        return
      }
      this.setBizcard(false, false)
      this.$refs.canvasScreenshotsRef.show()
    },
    // 绘制结束生成URL成功
    handleImgOk(data) {
      this.$refs.canvasScreenshotsRef.handleImgOk(data)
    },
    // 绘制结束生成URL失败
    handleImgErr(e) {
      this.$refs.canvasScreenshotsRef.handleImgErr(e)
    },
    // 绘制结束
    handleDidShow() {
      this.$refs.canvasScreenshotsRef.handleDidShow()
    },
    painterConfigChange(painterConfig) {
      console.log('painterConfig', painterConfig)
      this.painterConfig = painterConfig
    }
  },
  async onLoad(query) {
    query?.title &&
      uni.setNavigationBarTitle({
        title: query.title
      })
    this.userInfo?.mobile && (this.callingCardInfo.mobile = this.userInfo.mobile)
    this.userInfo?.orgName && (this.callingCardInfo.orgName = this.userInfo.orgName)
    this.mtdsUserId = query?.userId || query?.mtdsUserId
    this.getBizcard()
    // 模板切换回调
    uni.$on('TEMPLATE_TOGGLE_SUCCESS', (tmplType) => {
      this.callingCardInfo.tmplType = tmplType
      // this.setBizcard(true)
    })
    // 案例选择回调
    uni.$on('CALLING_CARD_CASE', () => {
      this.getBizcard()
      uni.$emit('CALLING_CARD_SAVED')
    })
    // 素材选择回调
    uni.$on('CALLING_CARD_MATERIAL', () => {
      this.getBizcard()
      uni.$emit('CALLING_CARD_SAVED')
    })
  },
  onUnload() {
    uni.$off('TEMPLATE_TOGGLE_SUCCESS')
    uni.$off('CALLING_CARD_CASE')
    uni.$off('CALLING_CARD_MATERIAL')
  }
}
</script>
<style lang="scss" scoped>
.calling-card__container {
  padding-bottom: 150rpx;
  .content-container {
    padding: 12rpx 24rpx;
    .cell-group {
      box-sizing: border-box;
      padding: 24rpx 0;
      font-size: 30rpx;
      color: #303133;
    }
    .cell-image-box {
      border: 1px solid #f2f2f2;
      background-color: #dedede;
      &.radius {
        border-radius: 100%;
      }
    }
  }
  .introduce {
    &-container {
      .info {
        font-size: 26rpx;
        font-weight: 400;
        color: #666666;
        line-height: 37rpx;
        margin-top: 24rpx;
      }
      .add-data {
        font-size: 25rpx;
        font-weight: 400;
        color: #4378ff;
      }
    }
  }
  .foot-container {
    background-color: #fff;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 999;
    box-shadow: 0px 0px 15rpx 0rpx rgba(0, 0, 0, 0.1);
  }
  .share {
    height: 328rpx;
    border-top-left-radius: 20rpx;
    border-top-right-radius: 20rpx;

    &-title {
      height: 110rpx;
      line-height: 110rpx;
      color: #7b7b7b;
    }

    &-text {
      margin-top: 10rpx;
      color: #666666;
      font-size: 22rpx;
      line-height: 30rpx;
      height: 30rpx;
    }
    .cancel-btn {
      font-size: 36rpx;
      height: 90rpx;
      text-align: center;
      line-height: 90rpx;
      color: #7b7b7b;
    }
  }
}
</style>
