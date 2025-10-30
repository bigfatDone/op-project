<template>
  <div class="main-wrap">
    <div class="describe-text">{{ desc[status] }}</div>
    <div class="jump-button" v-if="status === 'fail'" @click="jump">手动打开小程序</div>
  </div>
</template>

<script>
export default {
  components: {
    // CustomButton
  },
  data() {
    return {
      json: {},
      status: 'loading',
      desc: {
        loading: '正在跳转，请稍候……',
        success: '',
        fail: '跳转失败，请手动打开'
      },
      timmer: null
    }
  },
  methods: {
    jump() {
      uni.navigateToMiniProgram({
        ...this.json,
        success: () => {
          this.status = 'success'
          uni.navigateBack()
        },
        fail: () => {
          this.status = 'fail'
        }
        // complete() {
        //   uni.navigateBack()
        // }
      })
    }
  },
  onLoad(query) {
    // this.query = query;
    this.json = JSON.parse(decodeURIComponent(query.json))
  },
  onReady() {
    this.jump()
  }
  // onHide() {
  //   clearTimeout(this.timmer);
  // },
  // onUnload() {
  //   clearTimeout(this.timmer);
  // }
}
</script>
<style lang="scss" scoped>
.main-wrap {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-flow: column;
  .describe-text {
    padding: 40rpx;
    text-align: center;
    font-size: 28rpx;
    color: #333;
  }
  .jump-button {
    background-color: #00bf00;
    color: #ffffff;
    padding: 0 40rpx;
    font-size: 28rpx;
    line-height: 60rpx;
    border-radius: 30rpx;
  }
}
</style>
