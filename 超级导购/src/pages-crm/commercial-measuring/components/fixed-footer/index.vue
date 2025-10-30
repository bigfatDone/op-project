<template>
  <view>
    <view style="height: 150rpx"></view>
    <view class="commercial-foot">
      <view
        class="btn"
        :style="{ marginRight: btnList.length > 1 && btnList.length !== index + 1 ? '16rpx' : 0 }"
        v-for="(item, index) in btnList"
        :key="index"
        @click="btnClick(item.type)"
      >
        {{ item.title }}
      </view>
    </view>
  </view>
</template>

<script>
export default {
  props: {
    type: {
      type: String,
      default: 'signin'
    }
  },
  data() {
    return {
      list: {
        signin: [{ title: '下一步', type: 'next' }],
        communication: [
          { title: '保存', type: 'save' },
          { title: '下一步', type: 'next' }
        ],
        space: [
          { title: '上一步', type: 'prev' },
          { title: '保存', type: 'save' },
          { title: '下一步', type: 'next' }
        ],
        appointment: [
          { title: '上一步', type: 'prev' },
          { title: '保存', type: 'save' },
          { title: '保存并提交', type: 'submit' }
        ],
        task: [{ title: '提交任务', type: 'submit' }]
      }
    }
  },
  computed: {
    btnList() {
      return this.list[this.type]
    }
  },
  methods: {
    btnClick(type) {
      this.$emit('handle', type)
    }
  }
}
</script>

<style lang="scss" scoped>
.commercial-foot {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  padding: 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-around;
  box-sizing: border-box;
  background: #fff;
  z-index: 1000;
  .btn {
    flex: 1;
    padding: 22rpx 0;
    background: #4378ff;
    color: #fff;
    border-radius: 100rpx;
    text-align: center;
  }
}
</style>
