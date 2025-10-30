<template>
  <view class="scanCode_box">
    <sl-menu-button-left-area :showBack="true" backColor="#fff"></sl-menu-button-left-area>
    <camera
      device-position="back"
      frame-size="large"
      mode="scanCode"
      @scancode="scan"
      @initdone="initdone"
      @error="error"
      class="camera"
      v-if="showCamera"
    >
      <cover-view class="animation" :animation="animation" :style="{ top: `${menuButton.top + menuButton.height + 50}px` }"></cover-view>
    </camera>
    <view class="bottom op-m-t-80 op-flex op-flex-center">
      <view class="tip op-m-t-60" v-if="!showTips">
        <u-text text="扫小样板上的二维码" color="#fff" :size="14"></u-text>
      </view>
      <view class="help op-m-t-80" v-else @click="openPage">
        <u-text text="未扫描到二维码？获取帮助" color="#fff" :size="14"></u-text>
      </view>
      <!-- <view class="help op-m-t-80" @click="testHandleSweepCode">
        <u-text text="测试二维码" color="#fff" :size="14"></u-text>
      </view> -->
    </view>
  </view>
</template>

<script>
import { Alert } from '@/utils/dialog'
import env from '@/utils/env'
const animation = uni.createAnimation({})
const innerAudioContext = uni.createInnerAudioContext()
innerAudioContext.src = 'https://mtdsosscdn.oppein.com/MCSY/music/wx_scan_music.mp3'

export default {
  data() {
    return {
      // userInfo: {},
      isShow: false,
      flag: false,
      account: '',
      timer: null,
      animation,
      showTips: false,
      second: 0,
      showCamera: true,
      // 胶囊按钮的位置
      menuButton: {
        height: 0,
        width: 0,
        left: 0,
        right: 0,
        top: 0,
        bottom: 0
      }
    }
  },
  computed: {
    height() {
      let h = 0
      uni.getSystemInfo({
        success: (res) => {
          console.log(res)
          h = res.screenHeight
        }
      })
      return h
    }
  },
  onShow() {
    this.donghua()
  },
  mounted() {
    const menuButton = uni.getMenuButtonBoundingClientRect()
    Object.keys(menuButton).forEach((key) => {
      this.menuButton[key] = menuButton[key]
    })
  },
  methods: {
    initdone() {
      console.log('initdone')
      this.timer = setInterval(() => {
        this.second += 1
        if (this.second >= 10) {
          clearInterval(this.timer)
          this.showTips = true
        }
      }, 1000)
    },
    donghua() {
      const that = this
      let scode = true
      setInterval(
        function () {
          if (scode) {
            const height = this.height * 0.8
            animation.translateY(height - 150).step({
              duration: 2000
            })
            scode = !scode
          } else {
            animation.translateY(-10).step({
              duration: 2000
            })
            scode = !scode
          }
          that.animation = animation.export()
        }.bind(this),
        2000
      )
    },

    error(e) {
      if (e) {
        uni.showModal({
          content: '授权扫码失败',
          showCancel: false
        })
      }
    },
    /* testHandleSweepCode() {
      wx.scanCode({
        onlyFromCamera: true,
        scanType: ['qrCode'],
        success: (e) => {
          console.log(e)
          const result = e.result
          const xycodeSite = ['customer1571042296222', 'customer1571210882467']
          const codeLeft = `${env.h5Url}/${env.nodeEnvType === 'PRO' ? xycodeSite[1] : xycodeSite[0]}/customer.html#/?xysalescode=`
          const isProxy = result.includes(codeLeft)
          if (isProxy) {
            this.$jumpTo({
              name: 'customShow-scanCase',
              params: {
                xysalescode: result.split(codeLeft)[1]
              }
            })
            this.showCamera = false
            setTimeout(() => {
              this.flag = false
              this.showCamera = true
            }, 100)
            return
          } else if (result.includes(xycodeSite[0]) || result.includes(xycodeSite[1])) {
            return Alert('小样品二维码：环境不对')
          }
        }
      })
    }, */
    async scan(e) {
      //成功后将flag置为true防止多次扫码
      if (this.flag) {
        return
      }
      this.flag = true
      innerAudioContext.play()
      if (e) {
        if (!e.target.result) {
          uni.showModal({
            content: '二维码无效',
            showCancel: false
          })
          this.flag = false
          return
        }
        try {
          const result = e.detail.result
          const isWxUrlLink = result.indexOf('https://wxaurl.cn') === 0
          if (isWxUrlLink) {
            const queryStr = result.split('?')[1]
            if (!queryStr) {
              return Alert('无效的二维码')
            }
            const params = Object.fromEntries(
              queryStr.split('&').map((x) => {
                const arr = x.split('=')
                const first = arr.shift()
                return [first, arr.join('=')]
              })
            )
            if (params.type === 'qrcode-login') {
              // https://wxaurl.cn/lVqPs0Gtatf?type=qrcode-login&uuid=4282d52874a34843b12590b30d6b234b
              this.$jumpTo({
                name: 'qrcode-login',
                params
              })
              this.flag = false
              this.showCamera = false
              setTimeout(() => {
                this.showCamera = true
              }, 100)
            } else {
              Alert('无效的二维码')
            }
            return
          }
          const xycodeSite = ['customer1571042296222', 'customer1571210882467']
          const codeLeft = `${env.h5Url}/${env.nodeEnvType === 'PRO' ? xycodeSite[1] : xycodeSite[0]}/customer.html#/?xysalescode=`
          const isProxy = result.includes(codeLeft)
          if (isProxy) {
            this.$jumpTo({
              name: 'customShow-scanCase',
              params: {
                xysalescode: result.split(codeLeft)[1]
              }
            })
            this.showCamera = false
            setTimeout(() => {
              this.flag = false
              this.showCamera = true
            }, 100)
            return
          } else if (result.includes(xycodeSite[0]) || result.includes(xycodeSite[1])) {
            return Alert('小样品二维码：环境不对')
          }
          Alert('无效的二维码')
          //e 扫码的结果
          //该处进行接口调用等操作
        } catch (e) {
          //失败后能再次扫码
          this.flag = false
        }
      }
    },
    openPage() {
      this.$jumpTo({ name: 'scan-code-help' })
      this.showCamera = false
      setTimeout(() => {
        this.showCamera = true
      }, 100)
    }
  }
}
</script>

<style lang="scss" scoped>
.scanCode_box {
  width: 100%;
  // height: 100%;
  height: 100vh;
  // display: flex;
  // flex-direction: column;
  background-color: #333333;
  // position: fixed;
  // align-items: center;
  // justify-content: space-around;
}
.camera {
  width: 100%;
  height: 80%;
  border-radius: 6rpx;
  // margin: 30rpx;
}
.animation {
  position: absolute;
  top: 10rpx;
  left: 0;
  width: 100%;
  height: 10rpx;
  background-color: #4cd964;
  border-radius: 50%;
  box-shadow: 0rpx -20rpx 20rpx 0rpx #4cd964;
}
.tip {
  box-shadow: 0px 0px 10rpx 0px rgba(183, 183, 183, 0.5);
  padding: 8rpx 120rpx;
}
.help {
  padding: 15rpx 120rpx;
  background: #00000066;
  border-radius: 50rpx;
}
.bottom {
  width: 100%;
}
</style>
