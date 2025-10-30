<template>
  <view>
    <!-- 分享场景底部弹窗 -->
    <u-popup
      :show="shareShow"
      mode="bottom"
      :customStyle="{
        borderRadius: '52rpx 52rpx 2rpx 2rpx',
        overflow: 'hidden'
      }"
      :closeOnClickOverlay="true"
      @close="shareShow = false"
    >
      <div class="share op-flex-y op-flex-between">
        <div class="share-content op-flex op-flex-around">
          <div class="op-flex-1 op-flex-y op-flex-items-center" @click="shareMiniProgram()">
            <view class="share-icon-bg bg-wechat op-flex-xy-center">
              <sl-icon name="fenxiang3" color="#FFF" size="26"></sl-icon>
            </view>
            <view class="share-text">小程序分享</view>
          </div>
          <div class="op-flex-1 op-flex-y op-flex-items-center" @click="showSelectRulePopup()">
            <view class="share-icon-bg bg-qrcode op-flex-xy-center">
              <sl-icon name="icon-erweima1" color="#FFF" size="26"></sl-icon>
            </view>
            <view class="share-text">生成邀请码</view>
          </div>
          <div class="op-flex-1 op-flex-y op-flex-items-center" @click="showCoordinatorChangePopup()">
            <view class="share-icon-bg bg-qrcode op-flex-xy-center">
              <sl-icon name="icon-erweima1" color="#FFF" size="26"></sl-icon>
            </view>
            <view class="share-text">变更合作</view>
          </div>
        </div>
        <div class="cancel-btn" @click="shareShow = false">取消</div>
      </div>
    </u-popup>

    <!-- 选择佣金模板弹窗 -->
    <u-popup
      :show="selectRuleShow"
      :round="10"
      :customStyle="{
        borderRadius: '24rpx 24rpx 2rpx 2rpx',
        overflow: 'hidden'
      }"
      mode="bottom"
      :closeOnClickOverlay="true"
      @close="selectRuleShow = false"
      :safeAreaInsetBottom="true"
    >
      <view class="rule-popup">
        <view class="rule-title">邀请合作</view>
        <view class="rule-content op-flex op-flex-y-cenyer op-flex-between">
          <view class="op-required">合作单位</view>
          <view class="op-flex op-flex-xy-center">
            <u-radio-group v-model="partnerType" placement="row" @change="partnerTypeChange">
              <view><u-radio name="personal" shape="circle">个人</u-radio></view>
              <view class="op-m-l-base"><u-radio name="enterprise" shape="circle">企业/工作室</u-radio></view>
            </u-radio-group>
          </view>
        </view>
        <view class="rule-content-line"></view>
        <view v-if="partnerType === 'personal'">
          <view class="rule-content op-flex op-flex-y-cenyer op-flex-between">
            <view class="op-required">佣金规则模板</view>
            <view class="op-flex op-flex-xy-center" @click="handleSelectRule()">
              {{ templateInfo.name || '请选择佣金模板' }}
              <view class="memu-arrow op-flex-xy-center op-m-l-base">
                <u-icon name="arrow-right" color="#CECECE" size="28rpx"></u-icon>
              </view>
            </view>
          </view>
        </view>
        <view v-else>
          <view class="rule-content op-flex op-flex-y-cenyer op-flex-between">
            <view class="op-required">企业名称</view>
            <view class="op-flex op-flex-xy-center" @click="handleSelectRule()">
              {{ templateInfo.companyName || '请选择企业' }}
              <view class="memu-arrow op-flex-xy-center op-m-l-base">
                <u-icon name="arrow-right" color="#CECECE" size="28rpx"></u-icon>
              </view>
            </view>
          </view>
          <view class="rule-content-line" v-if="templateInfo.id"></view>
          <view class="rule-content op-flex op-flex-y-cenyer op-flex-between" v-if="templateInfo.id">
            <view>企业负责人</view>
            <view class="op-flex op-flex-xy-center">
              {{ templateInfo.contactName || '' }}
            </view>
          </view>
        </view>

        <view class="rule-content-line"></view>
        <view class="rule-content-info" v-if="templateInfo.id">
          <view class="rule-content-info-title op-flex op-flex-y-center">
            <sl-icon name="icon-order" color="#333" size="24rpx" class="op-m-r-10"></sl-icon>
            佣金规则明细如下
          </view>
          <view class="rule-content-info-content">
            <scroll-view scroll-y style="max-height: 500rpx">
              <RuleInfo
                :rules="templateInfo.detailList"
                :remarks="templateInfo.remarks"
                :isSmall="true"
                v-if="partnerType === 'personal'"
              />
              <view v-else>
                <view class="rule-content-info-name op-m-b-base">当报备客户满足以下情况时：</view>
                <RuleSteps :commissionNodeRatioList="commissionNodeRatioList"></RuleSteps>
              </view>
            </scroll-view>
          </view>
          <view class="remark-wrap" v-if="enterpriseRemark && partnerType === 'enterprise'">备注：{{ enterpriseRemark }}</view>
        </view>

        <view class="popup-footer op-flex-xy-center op-flex-between op-p-t-30">
          <view class="popup-footer-btn cancel" @click="selectRuleShow = false">取消</view>
          <view class="popup-footer-btn" @click="generateInvitationCode()">确认生成邀请码</view>
        </view>
      </view>
    </u-popup>

    <!-- 二维码弹窗 -->
    <u-popup
      :show="qrcodeShow"
      :customStyle="{
        borderRadius: '16rpx',
        overflow: 'hidden',
        width: '80%'
      }"
      mode="center"
      :closeOnClickOverlay="true"
      @close="qrcodeShow = false"
    >
      <view class="qrcode-popup">
        <view class="op-flex op-flex-xy-center" v-if="qrcodeUrl">
          <sl-image-custom width="350rpx" mode="widthFix" :src="qrcodeUrl" bgColor="transparent" :showLoading="false"></sl-image-custom>
        </view>

        <view class="popup-footer op-flex-xy-center op-flex-between op-p-t-30">
          <view class="popup-footer-btn cancel" @click="qrcodeShow = false">取消</view>
          <view class="popup-footer-btn" @click="downloadInvitationCode()">下载邀请码</view>
        </view>
      </view>
    </u-popup>
    <!-- 对接人二维码弹窗 -->
    <u-popup
      :show="coordinatorQrcodeShow"
      :customStyle="{
        borderRadius: '16rpx',
        overflow: 'hidden',
        width: '80%'
      }"
      mode="center"
      :closeOnClickOverlay="false"
      @close="coordinatorQrcodeShow = false"
    >
      <view class="qrcode-popup coordinator-qrcode-box">
        <view class="op-flex op-flex-xy-center">
          <canvas canvas-id="qrcode" class="qrcode-img"></canvas>
          <!-- <sl-image-custom width="350rpx" mode="widthFix" :src="qrcodeUrl" bgColor="transparent" :showLoading="false"></sl-image-custom> -->
        </view>
        <view class="text-hint">如需变更新的对接人请提供此</view>
        <view class="text-hint">二维码给中介扫码变更</view>
        <view class="op-flex-xy-center op-p-t-30 op-p-b-20">
          <view class="footer-btn cancel" @click="coordinatorQrcodeShow = false">关闭</view>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import RuleInfo from '@/pages-super-broker/components/RuleInfo.vue'
import { OP_BROKER_MP_APPID } from '@/utils/_var'
import env from '@/utils/env'
import { asyncdDelay, handlePath, objectToQuery } from '@/utils/tools'
import { checkAuthor } from '@/utils/uniapi'
import UQRCode from 'uqrcodejs'
import { mapGetters } from 'vuex'
import RuleSteps from '../RuleSteps.vue'

export default {
  components: {
    RuleInfo,
    RuleSteps
  },
  props: {
    // 模板ID
    templateId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      // 分享场景底部弹窗
      shareShow: false,
      // 选择佣金模板弹窗
      selectRuleShow: false,
      // 二维码弹窗
      qrcodeShow: false,
      // 佣金模板信息
      templateInfo: {
        name: ''
      },
      partnerType: 'enterprise',
      commissionNodeRatioList: [],

      // 二维码图片
      qrcodeUrl: '',
      enterpriseRemark: '',
      // 变更人二维码
      coordinatorQrcodeShow: false,
      coordinatorQrcodeUrl: '',
      channelMode: 1
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  mounted() {
    uni.$on('selectRule', (templateInfo) => {
      console.log(' uni.$on templateInfo:', templateInfo)
      this.templateInfo = templateInfo || { name: '' }
    })
    uni.$on('selectEnterprise', async (templateInfo) => {
      console.log(' uni.$on templateInfo:', templateInfo)
      this.templateInfo = templateInfo || { name: '' }
      if (this.templateInfo.companyId) {
        const { status, data } = await this.$http('broker/getCommissionNodeRatioInfo', {
          businessId: this.templateInfo.companyId,
          orgId: this?.userInfo?.orgId,
          supplementNode: false,
          selectLast: false,
          type: 'enterprise'
        })
        if (!status) {
          return
        }
        this.commissionNodeRatioList = data.commissionNodeRatioList || []
        this.enterpriseRemark = data?.remarks
      }
    })
  },
  beforeDestroy() {
    uni.$off('selectRule')
    uni.$off('selectEnterprise')
  },
  methods: {
    createQrcode() {
      // 获取uQRCode实例
      const qr = new UQRCode()
      // 设置二维码内容
      const data = {
        userId: this.userInfo.id
      }
      qr.data = JSON.stringify(data)
      // 设置二维码大小，必须与canvas设置的宽高一致
      qr.size = 160
      // 调用制作二维码方法
      qr.make()
      // 获取canvas上下文
      const canvasContext = uni.createCanvasContext('qrcode', this)
      // 设置uQRCode实例的canvas上下文
      qr.canvasContext = canvasContext
      // 调用绘制方法将二维码图案绘制到canvas上
      qr.drawCanvas()
    },
    partnerTypeChange(type) {
      this.partnerType = type
      this.templateInfo = { name: '' }
    },
    show(currentPage, channelMode) {
      // 默认显示企业还是个人
      this.partnerType = currentPage === 0 ? 'personal' : 'enterprise'
      this.channelMode = channelMode
      this.shareShow = true
    },
    // 小程序分享
    shareMiniProgram() {
      const sharePath = 'pages-common/invited/index'
      const shareParams = {
        mtdsUserId: this?.userInfo?.id,
        orgId: this?.userInfo?.orgId,
        commissionTempId: '',
        fromApplication: 'sale-tool',
        partnerType: this.partnerType,
        channelMode: this.channelMode
      }

      const consoleStyle = 'color: #fff; background: #2d2d2d; padding:5px; border-radius: 4px;'
      console.info(`%c小程序分享 跳转应用：渠道合伙人`, consoleStyle)
      console.info(`%c小程序分享 sharePage： ${sharePath}`, consoleStyle)
      console.info(`%c小程序分享 extraData： ${objectToQuery(shareParams)}`, consoleStyle)
      console.info(`%c小程序分享 extraData： ${JSON.stringify(shareParams)}`, consoleStyle)

      uni.navigateToMiniProgram({
        appId: OP_BROKER_MP_APPID,
        path: sharePath,
        extraData: shareParams,
        envVersion: env.envVersion,
        success: () => {
          this.shareShow = false
          this.$emit('confirm')
        },
        fail: () => {},
        complete: () => {}
      })
    },
    // 选择佣金模板
    handleSelectRule() {
      if (this.partnerType === 'personal') {
        this.$jumpTo({
          name: 'broker-rule-template',
          params: {
            hasSelectRule: 'yes',
            channelMode: this.channelMode
          }
        })
      } else {
        this.$jumpTo({
          name: 'broker-enterprises-list',
          params: {}
        })
      }
    },
    // 显示选择佣金模板弹窗
    showSelectRulePopup() {
      this.selectRuleShow = true
      this.shareShow = false
      this.templateInfo = { name: '' }
      this.qrcodeUrl = ''
    },
    // 显示变更对接人
    showCoordinatorChangePopup() {
      this.coordinatorQrcodeShow = true
      this.createQrcode()
      this.shareShow = false
    },
    // 生成邀请码
    async generateInvitationCode() {
      let commissionTempId = ''
      if (this.partnerType === 'personal') {
        if (!this.templateInfo.id) {
          return this.$Toast('请选择佣金模板')
        }
        const { status, data, message } = await this.$http(
          'broker/getTempShareId',
          {
            id: this.templateInfo.id
          },
          {
            loading: '正在生成二维码...'
          }
        )
        if (!status) {
          return this.$Toast(message || '生成分享佣金模板失败')
        }
        commissionTempId = data?.id
        if (!commissionTempId) {
          return this.$Toast('生成分享佣金模板失败')
        }
      } else if (!this.templateInfo.companyId) {
        return this.$Toast('请选择企业列表')
      }

      const sharePath = 'pages-common/invited/shared'
      const shareParams = {
        orgId: this?.userInfo?.orgId,
        mtdsUserId: this?.userInfo?.id,
        inviterId: '',
        commissionTempId,
        partnerType: this.partnerType
      }
      if (this.partnerType === 'enterprise') {
        shareParams.enterpriseId = this.templateInfo.id
        // 企业合作重置状态
        await this.$http('broker/updateCooperation', {
          companyId: this.templateInfo.companyId,
          orgId: this?.userInfo?.orgId,
          status: 'cooperate_confirming'
        })
      }

      const consoleStyle = 'color: #fff; background: #2d2d2d; padding:5px; border-radius: 4px;'
      console.info(`%c小程序分享 跳转应用：渠道合伙人`, consoleStyle)
      console.info(`%c小程序分享 sharePage： ${sharePath}`, consoleStyle)
      console.info(`%c小程序分享 extraData： ${objectToQuery(shareParams)}`, consoleStyle)
      console.info(`%c小程序分享 extraData： ${JSON.stringify(shareParams)}`, consoleStyle)

      const originalScene = JSON.stringify(shareParams)
      const qrCodeData = {
        encrypt: true,
        appid: OP_BROKER_MP_APPID,
        page: sharePath,
        originalScene,
        envVersion: env.envVersion,
        width: 500,
        autoColor: true,
        isHyaline: false,
        lineColorR: '67',
        lineColorG: '120',
        lineColorB: '255'
      }
      // 接口文档 http://10.10.1.244:3000/project/43/interface/api/3946
      const qrcodeRes = await this.$http('common/qrCodeCreate', qrCodeData, { loading: '正在生成二维码...' }).then((res) => {
        return res.data || { qrcodeUrl: '' }
      })
      console.log('qrcodeRes', qrcodeRes)
      if (qrcodeRes.qrcodeUrl) {
        this.qrcodeUrl = handlePath(qrcodeRes.qrcodeUrl)
        console.log(' generateInvitationCode this.qrcodeUrl:', this.qrcodeUrl)
        this.selectRuleShow = false
        this.qrcodeShow = true
      } else {
        this.$Toast('生成邀请码失败')
      }
    },
    // 下载邀请码
    async downloadInvitationCode() {
      const _photos = await checkAuthor('scope.writePhotosAlbum')

      if (_photos !== 1) {
        this.$Toast('相册权限获取失败')
        return
      }
      this.$showLoading('下载中...')
      uni.downloadFile({
        url: this.qrcodeUrl,
        success: (res) => {
          this.$hideLoading()
          uni.saveImageToPhotosAlbum({
            filePath: res.tempFilePath,
            success: async () => {
              this.$Toast('已保存至相册')
              await asyncdDelay(300)
              this.qrcodeShow = false
            }
          })
        },
        fail: async (error) => {
          console.error(error)
          this.$hideLoading()
          this.$Toast('图片下载失败')
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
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
    &.bg-qrcode {
      background-color: #4367ff;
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
.rule-popup {
  background-color: #fff;
  padding: 50rpx 36rpx;
  .rule-title {
    font-size: 36rpx;
    color: #333333;
    margin-bottom: 50rpx;
    font-weight: 500;
    text-align: center;
    color: #333;
  }
  .rule-content {
    font-size: 30rpx;
    font-weight: 400;
    color: #333;
  }
  .rule-content-line {
    width: 100%;
    height: 1rpx;
    background-color: #e8e8e8;
    margin: 24rpx 0;
  }
  .rule-content-info {
    .rule-content-info-title {
      height: 40rpx;
      font-weight: 400;
      font-size: 28rpx;
      color: #333333;
    }
    .rule-content-info-content {
      padding: 24rpx;
      background: #f1f8ff;
      border: 1rpx solid #c9e3ff;
      border-radius: 8rpx;
      margin-top: 24rpx;
    }
  }
}
.qrcode-popup {
  padding: 36rpx;
  .qrcode-img {
    width: 160px;
    height: 160px;
    margin-top: 20rpx;
    margin-bottom: 40rpx;
  }
}
.popup-footer {
  .popup-footer-btn {
    font-size: 32rpx;
    font-weight: 400;
    width: calc(100% / 2 - 24rpx);
    height: 88rpx;
    color: #ffffff;
    text-align: center;
    line-height: 88rpx;
    border: 1rpx solid #e5f0fd;
    background: #4378ff;
    border-radius: 44rpx;
    &.cancel {
      background: #efefef;
      color: #666666;
    }
  }
}
.remark-wrap {
  margin-top: 20rpx;
  font-size: 24rpx;
  font-weight: 400;
  color: #666666;
}
.coordinator-qrcode-box {
  padding-bottom: 0;
  .text-hint {
    color: #666;
    text-align: center;
  }
  .footer-btn {
    display: flex;
    justify-content: center;
    align-items: center;
    background: #efefef;
    color: #666666;
    border: 1rpx solid #e5f0fd;
    width: 120rpx;
    height: 56rpx;
    font-size: 24rpx;
    border-radius: 8rpx;
  }
}
</style>
