<template>
  <view class="user-select-footer op-flex">
    <view class="scroll-wrapper op-flex-1">
      <scroll-view scroll-x>
        <view class="op-flex-y-center scroll-content" :class="[expand ? 'show-more' : '']">
          <template v-if="isSelectUser">
            <view v-for="(item, index) in list" :key="index">
              <image class="user-avatar" :src="item.avatar || defaultHeadImg" @click="onDeleted(index)"></image>
            </view>
          </template>
          <template v-else>
            <view class="op-font-sm">已选：</view>
            <view v-for="(item, index) in list" :key="index">
              <view class="user-name" @click="onDeleted(index)">{{ item.nickName || item.name }}</view>
            </view>
          </template>
        </view>
      </scroll-view>
    </view>
    <view class="expand" @click="expand = !expand">{{ expand ? '收起' : '展开' }}</view>
    <text class="submit-btn rounded-1" @click="onConfirm">确定({{ list.length }})</text>
  </view>
</template>
<script>
import env from '@/utils/env'
export default {
  components: {},
  props: {
    list: {
      type: Array,
      default: () => []
    },
    isSelectUser: {
      type: Boolean,
      default: false
    },
    max: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      expand: false,
      defaultHeadImg: `${env.ossCdnUrl}/MTDS/sale-tool-frontend/images/common/defaultHead.png`
    }
  },
  methods: {
    onDeleted(index) {
      const list = this.list
      const deleteItem = list.splice(index, 1)
      this.$emit('onDeleted', deleteItem[0])
    },
    onConfirm() {
      if (this.max > 0 && this.list.length > this.max) {
        this.$Toast(`最多选择${this.max}个`)
        return
      }
      this.$emit('onConfirm')
    }
  }
}
</script>
<style lang="scss" scoped>
.user-select-footer {
  width: 100%;
  min-height: 100rpx;
  padding: 14rpx 20rpx;
  box-sizing: border-box;
  background-color: #f9f7f7;
  align-items: center;
  white-space: nowrap;
  .user-avatar {
    width: 50rpx;
    height: 50rpx;
    margin-right: 10rpx;
  }
  .user-name {
    font-size: 24rpx;
    line-height: 36rpx;
    margin-right: 10rpx;
    text-decoration: underline;
  }
  .expand {
    font-size: 28rpx;
    margin: 0 24rpx;
    color: $main-color;
  }
  .scroll-wrapper {
    overflow: hidden;
    white-space: nowrap;
  }
  .scroll-content.show-more {
    flex-wrap: wrap;
  }
  .submit-btn {
    padding: 10rpx 10rpx;
    background-color: #347dff;
    font-size: 28rpx;
    color: #fff;
  }
}
</style>
