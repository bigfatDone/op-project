<template>
  <view class="group-info-mask">
    <u-popup :show="showPopup" round="8" mode="center" :safeAreaInsetBottom="false">
      <view class="group-info">
        <view class="close-icon" @click="closePopup">
          <u-icon name="close" size="20px" color="#b4b6ba"></u-icon>
        </view>
        <view class="popup-title">活动新海报已上架</view>
        <view class="image">
          <sl-image-custom
            width="100%"
            height="360rpx"
            mode="aspectFit"
            :src="handlePath(activity.coverImage || DEFAULT_NO_DATA_IMAGE, 720)"
          ></sl-image-custom>
        </view>
        <view class="btn-box">
          <view class="btn close" @click="closePopup">关闭</view>
          <view class="btn confirm" @click="jumpToMore">查看详情</view>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import { handlePath } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
export default {
  props: {
    activityPoster: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      showPopup: false,
      DEFAULT_NO_DATA_IMAGE,
      activity: {}
    }
  },
  watch: {
    activityPoster(value) {
      if (!value.businessId) {
        this.activity = {}
        return
      }
      const [id, coverImage] = value.businessId.split(',')
      this.activity = {
        id,
        coverImage
      }
    }
  },
  mounted() {},
  methods: {
    handlePath,
    show() {
      this.showPopup = true
    },
    closePopup() {
      this.showPopup = false
      this.$emit('close')
    },
    jumpToMore() {
      this.closePopup()
      this.$http('announcement/msgRead', {
        messageIds: [this.activityPoster.id]
      })
      this.$jumpTo({
        name: 'activity-admin-index',
        params: {
          id: this.activity.id,
          toPoster: true
        }
      })
    }
  }
}
</script>

<style scoped lang="scss">
.group-info-mask {
  .group-info {
    background: #fff;
    width: 670rpx;
    box-sizing: border-box;
    border-radius: 16rpx;
    .close-icon {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      padding: 24rpx 24rpx 10rpx 0;
    }
    .popup-title {
      text-align: center;
      font-size: 40rpx;
      font-weight: 600;
      color: #333;
    }
    .image {
      margin-top: 40rpx;
      margin-bottom: 50rpx;
    }
    .btn-box {
      padding: 0 24rpx 60rpx 24rpx;
      display: flex;
      align-items: center;
      justify-content: space-between;
      .btn {
        width: 300rpx;
        height: 90rpx;
        text-align: center;
        line-height: 90rpx;
        border-radius: 50rpx;
      }
      .close {
        border: 1rpx solid #ccc;
        color: #666;
      }
      .confirm {
        background: #4378ff;
        color: #fff;
      }
    }
  }
}
</style>
