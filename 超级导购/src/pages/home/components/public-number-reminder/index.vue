<template>
  <!-- 欧派营销支持公众号提醒 -->
  <view class="reminder_box" v-if="showPopup">
    <view class="reminder_box-img">
      <sl-image :showMenuByLongpress="true" width="100%" height="100vh" :src="bgSrc"></sl-image>
    </view>
    <view class="reminder_box-button" @click="iSee">我知道了</view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
// import { objectToStyle } from '@/utils/tools.js'
import env from '@/utils/env'

export default {
  data() {
    return {
      showPopup: false,
      bgSrc: `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/public_number_reminder.jpg`
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
    // bgStyle() {
    //   return objectToStyle({
    //     backgroundImage: `url('${this.bgSrc}')`,
    //     backgroundRepeat: 'no-repeat',
    //     backgroundSize: '100% 100%'
    //   })
    // }
  },
  methods: {
    initPopup() {
      this.showPopup = false
      // const lastDate = uni.getStorageSync('lastWxServicePopupDate')
      // const currentDate = this.getCurrentDay()
      // if (lastDate && lastDate === currentDate) {
      //   return
      // }
      this.queryPopupInfo()
    },
    async queryPopupInfo() {
      const params = {
        nextShowDays: 1, // 下次弹窗提醒天数
        mainUserId: '' // 主用户ID
      }
      const { status, message, data } = await this.$http('home/showWxServiceNoPopup', params)
      if (!status) {
        return this.$Toast(message)
      }
      console.log('showWxServiceNoPopup', data)
      this.showPopup = data
    },
    getCurrentDay() {
      const date = new Date()
      const year = date.getFullYear()
      const month = date.getMonth()
      const day = date.getDay()
      return `${year}-${month}-${day}`
    },
    iSee() {
      // const date = this.getCurrentDay()
      // uni.setStorageSync('lastWxServicePopupDate', date)
      this.showPopup = false
    }
  }
}
</script>
<style lang="scss" scoped>
.reminder_box {
  position: fixed;
  z-index: 99999;
  width: 100%;
  height: 100%;
  background: rgba($color: #000000, $alpha: 0.7);
  &-button {
    position: fixed;
    display: inline-block;
    color: #ffff;
    width: 608rpx;
    height: 110rpx;
    border-radius: 55rpx;
    background: linear-gradient(180deg, #fd7f2d 0%, #f15e42 100%);
    font-size: 36rpx;
    font-weight: 600;
    text-align: center;
    line-height: 110rpx;
    bottom: 5vh;
    left: 71rpx;
  }
}
</style>
