<template>
  <view class="op_position_fixed op_width100 op_height100 popup_main op_zindex99999" v-if="popupIsShow">
    <view class="op_col_12 op_height100 popup_mask op_zindex99"></view>
    <view class="op_position_fixed op_width100 op_height100 popup_box op_zindex999">
      <view class="op_col_12 op_height100 op_flex_center">
        <view class="op_col_12 op_flex op-flex-column content_box" :style="minHeightStyle">
          <view class="op_flex" v-if="title">
            <view class="op_col_12 title">{{ title }}</view>
          </view>
          <view class="op_flex1">
            <slot name="content"></slot>
          </view>
          <view class="op_flex">
            <view class="op_col_12 op_flex confirm_box">
              <view class="op_flex1 cancel" @tap="popupCallback(buttonList.cancel)">{{ buttonList.cancel.title }}</view>
              <view class="op_flex1 confirm" @tap="popupCallback(buttonList.confirm)">{{ buttonList.confirm.title }}</view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  mixins: [],
  props: {
    title: {
      type: String,
      default: '温馨提示'
    },
    minHeight: {
      type: String,
      default: '463rpx'
    },
    buttonList: {
      type: Object,
      default() {
        return {
          cancel: {
            title: '取消',
            type: 'cancel'
          },
          confirm: {
            title: '确认',
            type: 'confirm'
          }
        }
      }
    }
  },
  data() {
    return {
      popupIsShow: false
    }
  },
  computed: {
    minHeightStyle() {
      return `min-height: ${this.minHeight}!important;`
    }
  },
  mounted() {},
  methods: {
    setPopup(val) {
      this.popupIsShow = val
    },
    popupCallback(item) {
      this.setPopup(false)
      this.$emit('popupCallback', item)
    }
  }
}
</script>
<style lang="scss">
@import '../static/op_flex.scss';

.popup_main {
  top: 0;
  left: 0;

  .popup_mask {
    background: rgba(0, 0, 0, 0.6);
  }

  .popup_box {
    top: 0;
    left: 0;
    padding: 0 32rpx;
    .content_box {
      background: #ffffff;
      border-radius: 16rpx;
      .title {
        text-align: center;
        font-size: 36rpx;
        font-family: PingFangSC-Medium, PingFang SC;
        font-weight: bold;
        color: #333333;
        line-height: 50rpx;
        margin: 51rpx 0 28rpx 0;
      }
      .confirm_box {
        border-top: 1rpx solid #e5e5e5;
        height: 96rpx;
        line-height: 96rpx;
        text-align: center;
        .confirm,
        .cancel {
          font-size: 36rpx;
          font-family: PingFangSC-Semibold, PingFang SC;
          font-weight: bold;
        }
        .cancel {
          color: #666666;
          border-right: 1rpx solid #e5e5e5;
        }
        .confirm {
          color: #4378ff;
        }
      }
    }
  }
}
</style>
