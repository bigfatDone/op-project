<template>
  <view class="fix-btn op-flex op-flex-between safe-bottom op-p-x-20">
    <view class="op-p-r-sm op-flex-1">
      <u-button type="primary" shape="circle" @click="handleSubmit('save')" :disabled="isHandleNow">保存任务</u-button>
    </view>
    <view class="op-p-l-sm op-flex-1">
      <u-button type="primary" shape="circle" @click="handleSubmit('update')" v-if="showUpdateBtn" :disabled="isHandleNow">
        任务完成
      </u-button>
      <u-button type="primary" shape="circle" @click="handleSubmit('rollback')" v-else :disabled="isHandleNow">回退任务</u-button>
    </view>
  </view>
</template>
<script>
export default {
  props: {
    showUpdateBtn: {
      type: Boolean,
      default: true
    },
    isHandleNow: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {}
  },
  methods: {
    handleSubmit(type) {
      console.log(type)
      this.$emit('handleSubmit', type)
    }
  }
}
</script>
<style lang="scss" scoped>
.fix-btn {
  position: fixed;
  bottom: 0;
  width: calc(100% - 40rpx);
  padding-bottom: 20rpx;
}
</style>
