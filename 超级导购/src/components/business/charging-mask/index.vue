<template>
  <div v-if="showChargingBtn" class="charging-mask" :class="[top && 'top-radius']" :style="computedStyle">
    <sl-image-custom width="520rpx" mode="widthFix" :src="tipsImage" bgColor="transparent" :showLoading="false"></sl-image-custom>
    <div class="btn-outer" @click="gotoCharging">
      <div class="btn">立即开通</div>
      <div class="finger">
        <sl-image-custom width="75rpx" mode="widthFix" :src="fingerImage" bgColor="transparent" :showLoading="false"></sl-image-custom>
      </div>
    </div>
    <div class="op-flex-xy-center" style="height: 180rpx">
      <div class="op-color-fff" @click="close" v-if="showClose">暂不开通</div>
    </div>
  </div>
</template>
<script>
import { mapGetters } from 'vuex'
import { handlePath, objectToStyle } from '@/utils/tools'
import env from '@/utils/env'
const ossUrl = 'MTDS/sale-tool-frontend/images/home/'
const addUnit = (x, unit = 'px') => (x.toString().includes(unit) ? x : x + unit)
export default {
  props: {
    top: {
      type: [Number, String],
      default: 0
    },
    bottom: {
      type: [Number, String],
      default: 0
    }
  },
  data() {
    return {
      show: true,
      showClose: env.nodeEnvType === 'UAT',
      fingerImage: handlePath(ossUrl + 'charging-popup-finger.png', null, true),
      tipsImage: handlePath(ossUrl + 'charging-popup-tips.png', null, true),
      now: new Date().getTime()
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'chargingRole', 'chargingFnDisabled']),
    showChargingBtn() {
      return this.show && this.chargingFnDisabled
    },
    computedStyle() {
      return objectToStyle({
        top: addUnit(this.top),
        bottom: addUnit(this.bottom)
      })
    }
  },
  watch: {
    // 禁用页面滚动
    showChargingBtn: {
      deep: true,
      handler(value) {
        this.checkScroll()
      }
    }
  },
  mounted() {
    if (this.chargingRole !== '') {
      // 若数据已初始化，手动触发锁页
      this.checkScroll()
    }
  },
  methods: {
    checkScroll() {
      wx.setPageStyle({
        style: {
          overflow: this.showChargingBtn ? 'hidden' : 'unset'
        }
      })
      this.$emit('change', this.showChargingBtn)
    },
    close() {
      this.show = false
      // this.$store.commit('setChargingRole', 'paid') // 模拟已支付
    },
    gotoCharging() {
      this.$jumpTo({ name: 'charging-index' })
    }
  }
}
</script>
<style scoped lang="scss">
.charging-mask {
  position: fixed;
  z-index: 10001;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  flex-flow: column;
  justify-content: center;
  align-items: center;
  &.top-radius {
    border-top-left-radius: 50rpx;
    border-top-right-radius: 50rpx;
  }
  .btn-outer {
    margin-top: 20rpx;
    background-color: rgba(74, 123, 255, 0.41);
    border-radius: 50rpx;
    width: 406rpx;
    padding: 8rpx;
    position: relative;
  }
  .btn {
    box-sizing: border-box;
    height: 84rpx;
    line-height: 84rpx;
    border-radius: 42rpx;
    background-color: #4a7bff;
    font-weight: 400;
    font-size: 28rpx;
    text-align: center;
    color: #fefefe;
    overflow: hidden;
    position: relative;
    &::after {
      content: '';
      display: block;
      position: absolute;
      height: 200rpx;
      width: 20rpx;
      transform: rotate(20deg);
      background-color: rgba(255, 255, 255, 0.2);
      top: -50rpx;
      left: -20%;
      animation-name: flicker;
      animation-duration: 3s;
      // animation-iteration-count: infinite;
      animation-iteration-count: 3; // 设置运行3次
      animation-timing-function: linear;
    }
  }
  .finger {
    position: absolute;
    right: 0;
    top: 50rpx;
  }
}
@keyframes flicker {
  from {
    left: -20%;
  }
  50% {
    left: 120%;
  }
  to {
    left: 120%;
  }
}
</style>
