<template>
  <u-popup :show="show" mode="center" round="12rpx" :safeAreaInsetBottom="false">
    <text class="title">选择标注空间</text>
    <div class="op-p-lg">
      <sl-image :src="path"></sl-image>
    </div>

    <div class="spaceList op-flex op-flex-wrap">
      <div class="item op-flex-xy-center" v-for="(item, index) in spaceList" :key="index" @click="itemChecked(index)">
        <div class="txt" :class="{ active: current === index }">{{ item.name }}</div>
      </div>
    </div>
    <div class="op-p-lg">
      <button class="btn" @click="submit">确定</button>
    </div>
  </u-popup>
</template>
<script>
import CommonMixin from '@/pages-measuring/static/mixins/CommonMixin'
export default {
  mixins: [CommonMixin],
  props: {
    spaceList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      locked: false,
      show: false,
      path: '',
      current: 0
    }
  },
  methods: {
    init(path) {
      this.show = true
      this.path = path
      this.current = this.spaceList.findIndex((x) => x.checked)
    },
    itemChecked(index) {
      this.current = index
    },
    async submit() {
      if (this.locked) {
        return
      }
      this.locked = true
      await this.buttonClickCollect('sale-tool-confirm')
      this.show = false
      this.$emit('submit', {
        path: this.path,
        space: this.spaceList[this.current],
        index: this.current
      })

      setTimeout(() => {
        this.locked = false
      }, 1500)
    }
  }
}
</script>
<style lang="scss" scoped>
.title {
  text-align: center;
  line-height: 100rpx;
  font-size: 36rpx;
}
.spaceList {
  width: 648rpx;
  box-sizing: border-box;
  padding: 0 24rpx;
  .item {
    width: 120rpx;
    text-align: center;
    margin-bottom: 16rpx;
    .txt {
      width: 100rpx;
      background: #f5f5f5;
      border-radius: 25rpx;
      height: 50rpx;
      line-height: 50rpx;

      font-size: 24rpx;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #333333;
      &.active {
        font-weight: 500;
        color: #4378ff;
        background: #d1deff;
      }
    }
  }
}
.btn {
  height: 80rpx;
  line-height: 80rpx;
  border-radius: 50rpx;
  color: #ffffff;
  font-size: 36rpx;
  font-family: PingFang SC;
  // font-weight: 600;
  background: $main-color;
  text-align: center;
}
</style>
