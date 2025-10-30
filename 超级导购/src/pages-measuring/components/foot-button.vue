<template>
  <view class="op_position_fixed op_zindex9 op_width100 foot_button" @tap="footClick()" v-if="isHaveAdd === 'yes'">
    <view class="title">
      <text>{{ title }}</text>
    </view>
  </view>
</template>

<script>
import CommonMixin from '@/pages-measuring/static/mixins/CommonMixin'
export default {
  mixins: [CommonMixin],
  props: {
    title: {
      type: String,
      default: ''
    },
    isHaveAdd: {
      type: String,
      default: ''
    }
  },
  data() {
    return {}
  },
  computed: {},
  mounted() {},
  methods: {
    footClick() {
      this.$emit('footClick', true)
    }
  }
}
</script>
<style lang="scss">
@import '../static/op_flex.scss';

.foot_button {
  bottom: 0;
  left: 0;
  padding: 24rpx 49rpx;
  background: #f1f3f5;
  .title {
    width: 654rpx;
    height: 94rpx;
    line-height: 94rpx;
    border-radius: 47rpx;
    background: #4378ff;
    color: #ffffff;
    text-align: center;
    text {
      font-size: 32rpx;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 500;
      color: #ffffff;
      line-height: 45rpx;
    }
  }
}
</style>
