<template>
  <view class="group-info-mask">
    <u-popup :show="showPopup" bgColor="transparent" mode="center" :safeAreaInsetBottom="false">
      <view class="group-info">
        <!--    未开启    -->
        <view v-if="hasRedpacket || needLogin" class="redpack-wrap" @click="receiveRedEnvelope">
          <sl-image-custom
            width="100%"
            bgColor=""
            mode="widthFix"
            :src="handlePath('/MTDS/sale-tool-frontend/images/redpacket/redpacket.png')"
          ></sl-image-custom>
          <view class="get-btn">
            <sl-image-custom
              class="repacket-get"
              width="120rpx"
              height="120rpx"
              bgColor=""
              mode="aspectFit"
              :src="handlePath('/MTDS/sale-tool-frontend/images/redpacket/redpacket-get.png')"
            ></sl-image-custom>
          </view>
        </view>
        <!--    已开启且中奖    -->
        <view v-else-if="money" class="redpack-wrap">
          <sl-image-custom
            width="100%"
            bgColor=""
            mode="widthFix"
            :src="handlePath('/MTDS/sale-tool-frontend/images/redpacket/redpacket-open.png')"
          ></sl-image-custom>
          <view class="money">
            <text class="money-icon">￥</text>
            {{ money }}
          </view>
          <view class="close" @click="closePopup">
            <u-icon name="close" color="#ffffff" size="40"></u-icon>
          </view>
        </view>
        <!--    已开启未中奖    -->
        <view v-else class="redpack-wrap">
          <sl-image-custom
            width="100%"
            bgColor=""
            mode="widthFix"
            :src="handlePath('/MTDS/sale-tool-frontend/images/redpacket/redpacket-out.png')"
          ></sl-image-custom>
          <view class="close" @click="closePopup">
            <u-icon name="close" color="#ffffff" size="40"></u-icon>
          </view>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import { toLoginPage } from '@/utils/uniapi.js'
import { handlePath } from '@/utils/tools'
import { mapGetters } from 'vuex'
import env from '@/utils/env'
export default {
  props: {
    needLogin: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      showPopup: false,
      money: 0,
      hasRedpacket: false
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    // 是否已登录
    isLogined() {
      return this.userInfo && this.userInfo?.id
    }
  },
  watch: {
    isLogined: {
      immediate: true,
      deep: true,
      handler: async function (value) {
        if (value) {
          this.checkStatus()
        }
      }
    },
    needLogin(value) {
      if (value) {
        this.handleShow()
      }
    }
  },
  created() {
    uni.$on('homePopupShow', (value) => {
      if (value === 'redpacket') {
        this.show()
      }
    })
  },
  mounted() {
    if (this.needLogin) {
      this.handleShow()
    }
    if (this.isLogined) {
      this.checkStatus()
    }
  },
  methods: {
    handlePath,
    show() {
      this.showPopup = true
    },
    closePopup() {
      this.showPopup = false
      this.$emit('close')
    },
    handleShow() {
      if (!this.showPopup) {
        this.$emit('show')
      }
    },
    // 获取是否能抢红包状态
    async checkStatus() {
      if (this.userInfo.orgId === '1') {
        return
      }
      const params = {
        ucUserId: this.userInfo.id,
        mobile: this.userInfo.mobile,
        orgId: this.userInfo.orgId
      }
      const { status, data } = await this.$http('home/checkUserCanReceiveRedEnvelope', params)
      if (status && data) {
        this.hasRedpacket = true
        this.handleShow()
      }
    },
    // 抢红包
    async receiveRedEnvelope() {
      if (this.needLogin) {
        toLoginPage(true)
        return
      }
      const params = {
        ucUserId: this.userInfo.id,
        mobile: this.userInfo.mobile,
        orgId: this.userInfo.orgId,
        openid: this.$bi_collector.BIOption.openid
      }
      const { status, data } = await this.$http('home/receiveRedEnvelope', params, {
        headers: {
          appid: env.appid
        },
        hasToast: false,
        loading: 'loading'
      })
      this.hasRedpacket = false
      if (status && data) {
        this.money = data.amount
      }
    }
  }
}
</script>

<style scoped lang="scss">
.group-info {
  width: 750rpx;
  .redpack-wrap {
    position: relative;
    .get-btn {
      position: absolute;
      top: 50%;
      left: 50%;
      animation: repacket-get 1s linear infinite;
      @keyframes repacket-get {
        0% {
          transform: translate(-50%, -50%) scale(1);
        }
        50% {
          transform: translate(-50%, -50%) scale(1.3);
        }
        100% {
          transform: translate(-50%, -50%) scale(1);
        }
      }
    }
    .money {
      position: absolute;
      top: 530rpx;
      left: 0;
      width: 100%;
      text-align: center;
      color: #de2826;
      font-size: 72rpx;
      font-weight: bold;
      .money-icon {
        font-size: 28rpx;
      }
    }
    .close {
      position: absolute;
      bottom: 180rpx;
      left: 0;
      width: 100%;
      display: flex;
      justify-content: center;
    }
  }
}
</style>
