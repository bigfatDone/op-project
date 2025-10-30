<!--
 * @Author: 周旭炽 zxuchi@163.com
 * @Date: 2025-08-20 10:04:51
 * @LastEditors: 周旭炽 zxuchi@163.com
 * @LastEditTime: 2025-08-20 11:53:46
 * @FilePath: \sale-tool-frontend\src\pages-super-broker\components\BtnTabs.vue
-->
<template>
  <scroll-view scroll-x="true">
    <view class="tabs-warp op-flex">
      <view
        v-for="item in list"
        :key="item.value"
        class="tab-btn op-flex-1"
        :class="{ active: value === item.value }"
        @click="handleClick(item)"
      >
        {{ item.label }}
        <div v-if="item.badge" class="badge-box">
          <u-badge numberType="overflow" type="error" max="999" :value="item.badge"></u-badge>
        </div>
      </view>
    </view>
  </scroll-view>
</template>

<script>
export default {
  name: 'BtnTabs',
  props: {
    list: {
      type: Array,
      default: () => []
    },
    value: {
      type: [String, Number],
      default: ''
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {}
  },
  methods: {
    handleClick(item) {
      if (this.disabled) {
        return
      }
      this.$emit('input', item.value)
      this.$emit('change', item)
    }
  }
}
</script>

<style lang="scss" scoped>
.tabs-warp {
  padding: 16rpx 0 16rpx 24rpx;
  background: #fff;
  flex-wrap: nowrap;
  .tab-btn {
    position: relative;
    padding: 12rpx 32rpx;
    background: #eee;
    border-radius: 8rpx;
    margin-right: 16rpx;
    color: #666;
    font-size: 28rpx;
    text-align: center;
    min-width: fit-content;
    white-space: nowrap;
  }
  .tab-btn.active {
    background: #4378ff;
    color: #fff;
  }
  .badge-box {
    position: absolute;
    top: -4rpx;
    right: -14rpx;
    z-index: 10;
    width: fit-content;
  }
}
</style>
