<template>
  <!-- 收费弹窗 -->
  <u-popup :show="visible" mode="center" :safeAreaInsetBottom="false" bgColor="transparent">
    <div class="charging-popup" v-if="!chargingExpireDt">
      <div class="picture-placeholder" style="height: 520rpx"></div>
      <div class="close-panel op-flex-xy-center" @click="iKnow">
        <u-icon name="close-circle-fill" size="50rpx" color="#ADC3E8"></u-icon>
      </div>
      <div class="red op-m-b-base">
        一次付费，即可拥有四大系统的一年使用权，包括优惠宝、装管家、超级导购、我的欧派APP。超级导购包含最新总部展厅案例、全国精品案例、可上传商场本地案例、可查看全量配套产品信息、各类证书手册等资料。
      </div>
      <div class="btn-panel op-flex-xy-center">
        <div class="btn i-see" @click="iKnow">我知道了{{ cd ? `(${cd})` : '' }}</div>
        <div class="btn goto-charging" @click="gotoCharging">去购买</div>
      </div>
    </div>
    <div class="charging-popup-renewal" v-else>
      <div class="picture-placeholder"></div>
      <div class="charging-popup-renewal-content">
        <div class="title op-m-b-base">温馨提示</div>
        <div class="desc op-m-b-base" v-if="expireDay >= 0">
          您的超级导购会员还有
          <span class="red">{{ expireDay }}天</span>
          到期，为了不影响您的正常使用，请点击续费哦~ 提前续费，享受集团50%补贴，数量有限，补完即止！
        </div>
        <div class="desc op-m-b-base" v-else>
          您的超级导购会员已于
          <span class="red">{{ formatDate(chargingExpireDt, 'yyyy年MM月dd日') }}</span>
          到期，为了不影响您的正常使用，请点击续费哦~ 立即续费，享受集团50%补贴，数量有限，补完即止！
        </div>
        <div class="apply-btn" @click="gotoCharging">{{ chargingObj.actionType === 'apply' ? '申请' : '立即' }}续费</div>
      </div>
      <div class="close-panel op-flex-xy-center" @click="close">
        <u-icon name="close-circle-fill" size="60rpx" color="#dddddddd"></u-icon>
      </div>
    </div>
  </u-popup>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import { handlePath, formatDate } from '@/utils/tools'
const ossUrl = 'MTDS/sale-tool-frontend/images/home/'

export default {
  data() {
    return {
      loading: false,
      bgImage: handlePath(ossUrl + 'charging-popup-bg.png', null, true),
      renewalBgImage: handlePath(ossUrl + 'charging-popup-renewal.png', null, true),
      // visible: true,
      visible: false,
      now: new Date().getTime(),
      cd: 0, // 我知道了显示事件
      timmer: null,
      day: 0,
      hour: 0,
      minute: 0,
      second: 0
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'chargingFnDisabled']),
    chargingObj() {
      return this.$store.state.user.chargingObj
    },
    chargingExpireDt() {
      return this.chargingObj.expireDt
    },
    expireDay() {
      if (!this.chargingExpireDt) {
        return 0
      }
      const expire = new Date(formatDate(this.chargingExpireDt, 'yyyy/MM/dd 00:00:00')).getTime()
      const nowDate = new Date(formatDate(new Date(), 'yyyy/MM/dd 00:00:00')).getTime()
      return (expire - nowDate) / (24 * 60 * 60 * 1000)
    },
    isRenewal() {
      return this.chargingExpireDt && this.expireDay <= 30
    }
  },
  mounted() {
    uni.$on('showChargingPopup', () => {
      this.visible = true
      this.$emit('show')
    })
  },
  methods: {
    ...mapActions(['getChargingRole']),
    formatDate,
    async init() {
      if (this.loading) {
        return
      }
      this.loading = true
      // console.log('触发收费提醒弹窗 --- 查询收费信息', new Date())
      await this.getChargingRole()
      if (this.chargingObj.dontNotify || (!this.chargingFnDisabled && !this.isRenewal)) {
        return false
      }
      // console.log('触发收费提醒弹窗 --- 触发今日弹窗')
      // uni.setStorageSync('SHOW_CHARGING_POPUP', null) // test
      const guideCloseDate = uni.getStorageSync('SHOW_CHARGING_POPUP') || {}
      const nowDate = this.$u.timeFormat(new Date(), 'yyymmdd')
      // 判断当前账号今天是否已弹出
      const id = this.userInfo.id
      // 没有弹窗记录、上次弹窗已超过1天，则预设显示（续费逻辑有特殊规定见下方）
      let visible = !!(!guideCloseDate[id] || nowDate - guideCloseDate[id] >= 1)
      if (visible && this.isRenewal && this.expireDay > 0) {
        // 在商场导购会员到期时间为30天、15天、7天、3天、1天时只有在用户当天登录时才弹窗，其他时间不弹窗。
        visible = [30, 15, 10, 7, 3, 1].includes(this.expireDay)
      }
      console.log('触发收费提醒弹窗 --- 今日弹窗最终结果', visible, this.expireDay, id)
      if (visible) {
        this.visible = true
        this.$emit('show')
        guideCloseDate[id] = nowDate
        uni.setStorageSync('SHOW_CHARGING_POPUP', guideCloseDate) // 记录今天已弹
        this.cd = 5
        this.startCoolDown()
        // this.getDifferDate(new Date().getTime())
        // this.timmer = setInterval(() => {
        //   this.getDifferDate(new Date().getTime())
        // }, 1000)
      }
      this.loading = false
    },
    startCoolDown() {
      if (this.cd > 0) {
        this.cd--
        setTimeout(() => {
          this.startCoolDown()
        }, 1000)
      }
    },
    // getDifferDate(now) {
    //   this.now = now
    //   const differAll = this.endTime - this.now
    //   this.day = Math.floor(differAll / (1000 * 60 * 60 * 24))
    //   const differDay = differAll - this.day * (1000 * 60 * 60 * 24)
    //   this.hour = Math.floor(differDay / (1000 * 60 * 60))
    //   const differHour = differDay - this.hour * (1000 * 60 * 60)
    //   this.minute = Math.floor(differHour / (1000 * 60))
    //   const differMinute = differHour - this.minute * (1000 * 60)
    //   this.second = Math.floor(differMinute / 1000)
    // },
    iKnow() {
      if (this.cd > 0) {
        return
      }
      // clearInterval(this.timmer)
      this.close()
    },
    show() {
      this.visible = true
    },
    close() {
      this.visible = false
      this.$emit('close')
    },
    gotoCharging() {
      this.$jumpTo({ name: 'charging-index' })
    }
  }
}
</script>
<style scoped lang="scss">
.charging-popup {
  width: 590rpx;
  background-color: #c5e6fe;
  background-image: url('https://mtdsosscdn.oppein.com/MTDS/sale-tool-frontend/images/home/charging-popup-bg.png');
  background-repeat: no-repeat;
  background-size: 100% auto;
  background-position: 0 0;
  position: relative;
  border-radius: 40rpx;
  // &.renewal {
  //   // background-image: linear-gradient(0deg, #FFFFFF 0%, #FFF3E8 70%);
  //   background-image: url('https://mtdsosscdn.oppein.com/MTDS/sale-tool-frontend/images/home/charging-popup-renewal.png');
  // }
  .close-panel {
    position: absolute;
    right: 25rpx;
    top: 25rpx;
    width: 50rpx;
    height: 50rpx;
  }
  .red {
    padding: 0 48rpx;
    font-weight: 400;
    font-size: 24rpx;
    color: red;
  }
  .tips {
    font-weight: 400;
    font-size: 28rpx;
    text-align: center;
    color: #08173e;
  }
  .number {
    background: linear-gradient(100deg, #377ef6 0%, #5bc7f9 100%);
    width: 50rpx;
    text-align: center;
    height: 40rpx;
    line-height: 40rpx;
    color: #fff;
    font-size: 24rpx;
    font-weight: 400;
    margin: 0 16rpx;
    border-radius: 8rpx;
  }
  .text {
    color: #08173e;
    font-size: 24rpx;
  }
  .btn-panel {
    padding: 24rpx 0 50rpx;
  }
  .btn {
    height: 80rpx;
    line-height: 80rpx;
    text-align: center;
    border-radius: 40rpx;
    font-weight: 600;
    font-size: 28rpx;
    min-width: 250rpx;
    & + .btn {
      margin-left: 24rpx;
    }
  }
  .i-see {
    border: 1rpx solid #3982f6;
    background-color: #fff;
    color: #3b85f6;
  }
  .goto-charging {
    // border: 1rpx solid #000;
    background: linear-gradient(100deg, #377ef6 0%, #5bc7f9 100%);
    color: #fff;
  }
}
.charging-popup-renewal {
  width: 560rpx;
  position: relative;
  margin-top: -100rpx;
  .picture-placeholder {
    width: 100%;
    height: 300rpx;
    background-image: url('https://mtdsosscdn.oppein.com/MTDS/sale-tool-frontend/images/home/charging-popup-renewal.png');
    background-repeat: no-repeat;
    background-size: 100% auto;
    background-position: 0 0;
  }
  &-content {
    background-image: linear-gradient(0deg, #ffffff 0%, #fff3e8 70%);
    border-radius: 0 0 30rpx 30rpx;
    padding-bottom: 50rpx;
  }
  .title {
    line-height: 86rpx;
    height: 86rpx;
    font-family: AlimamaShuHeiTi-Bold;
    font-weight: 700;
    font-size: 42rpx;
    color: #000000;
    text-align: center;
    margin-bottom: 7rpx;
  }
  .desc {
    padding: 0 51rpx 75rpx;
    color: #333333;
    font-size: 30rpx;
    font-family: PingFangSC;
    font-weight: 400;
    line-height: 49rpx;
    .red {
      color: #fd6a00;
      padding: 0 10rpx;
      font-size: 40rpx;
      font-family: PingFangSC;
      font-weight: 600;
      line-height: 49rpx;
    }
  }
  .apply-btn {
    margin: 0 auto;
    width: 512rpx;
    height: 90rpx;
    background-image: linear-gradient(90deg, #462525 1%, #000000 99%);
    border: 5rpx solid #ffe3c8;
    border-radius: 49rpx;

    line-height: 90rpx;
    font-family: PingFangSC-SNaNrpxibold;
    font-weight: 600;
    font-size: 32rpx;
    color: #ffffff;
    text-align: center;
  }
  .close-panel {
    margin-top: 52rpx;
  }
}
</style>
