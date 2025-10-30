<template>
  <view>
    <view class="sign-icon" :style="{ marginTop: isSignIn ? '280rpx' : '240rpx' }">
      <u-image v-if="isSignIn" :src="iconImage1" width="144rpx" height="144rpx"></u-image>
      <u-image v-else :src="iconImage2" width="412rpx" height="352rpx"></u-image>
    </view>
    <view class="sign-detail">
      <template v-if="isSignIn">
        <view class="sign-detail-address">
          <u-icon name="map" size="20" color="#bbb"></u-icon>
          <text class="address">{{ params.measureSignAddress }}</text>
        </view>
        <view class="sign-detail-time">
          {{ $u.timeFormat(params.measureSignDt, 'yyyy-mm-dd hh:MM:ss') }}
        </view>
        <view class="sign-detail-btn">
          <view class="re-get-address" @click="getAddress">重新定位</view>
        </view>
      </template>
      <view class="sign-detail-btn" v-else>
        <view class="get-address" @click="getAddress">定位签到</view>
      </view>
    </view>
    <fixedFooter type="signin" @handle="footHandle" v-if="isSignIn"></fixedFooter>
  </view>
</template>

<script>
import env from '@/utils/env'
const iconImage1 = `${env.ossUrl}/MTDS/sale-tool-frontend/images/customer/measure_success.png`
const iconImage2 = `${env.ossUrl}/MTDS/sale-tool-frontend/images/customer/measure_address.png`
import { getLocation, coordinateToAddress } from '@/utils/uniapi'
import fixedFooter from '../fixed-footer'
export default {
  components: { fixedFooter },
  data() {
    return {
      iconImage1,
      iconImage2,
      params: {
        measureSignAddress: '',
        measureSignRegion: '',
        measureSignDt: ''
      }
    }
  },
  computed: {
    isSignIn() {
      return !!this.params.measureSignAddress
    }
  },
  methods: {
    initData(data) {
      if (data?.measure_sign?.content) {
        this.params = data['measure_sign']['content']
      }
    },
    async getAddress() {
      this.$emit('biClick', 'measure_sign')
      const res = await getLocation()
      const { latitude, longitude } = res
      const { status, regeocode } = await coordinateToAddress({ latitude, longitude })
      if (status) {
        const code = regeocode?.addressComponent?.towncode || ''
        this.params.measureSignAddress = regeocode.formatted_address
        this.params.measureSignRegion = code
        this.params.measureSignDt = new Date().getTime()
      } else {
        uni.showToast({ title: '定位失败，请检查手机定位服务是否已开启', icon: 'none' })
        return
      }
    },
    footHandle(type, check = true) {
      this.$emit('biClick', 'measure_sign')
      // 保存不校验，下一步校验，后面不保存
      if (check) {
        if (!this.isSignIn) {
          return
        }
        // 校验省市区
        const customerRegionText = uni.getStorageSync('customerRegionText') || ''
        if (customerRegionText) {
          const regionArr = customerRegionText.split('.')
          if (regionArr.length > 3) {
            regionArr.pop()
          }
          const hasRegion = regionArr.every((item) => {
            return this.params.measureSignAddress.indexOf(item) > -1
          })
          if (!hasRegion) {
            this.$Toast('当前定位的省市区与客户地址不一致')
            return
          }
        }
      }
      this.$emit('handle', 'measure_sign', type, this.params)
    }
  }
}
</script>

<style lang="scss" scoped>
.sign-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}
.sign-detail {
  padding: 0 36rpx;
  .sign-detail-address {
    display: flex;
    align-items: flex-start;
    margin-top: 50rpx;
    .address {
      font-size: 30rpx;
      font-weight: 500;
      color: #333;
      margin-left: 16rpx;
    }
  }
  .sign-detail-time {
    margin: 24rpx 0;
    font-size: 28rpx;
    color: #999;
    font-weight: 400;
    text-align: center;
  }
  .sign-detail-btn {
    text-align: center;
  }
  .re-get-address,
  .get-address {
    display: inline-block;
    font-size: 32rpx;
    font-weight: 500;
    padding: 25rpx 100rpx;
    border-radius: 50rpx;
    background: #4378ff;
    color: #fff;
  }
  .get-address {
    margin: 100rpx auto 0;
  }
  .re-get-address {
    margin: 24rpx auto 0;
  }
}
.next-box {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  .next {
    background: #4378ff;
    color: #fff;
    margin: 0 auto;
  }
}
</style>
