<template>
  <view class="category-tabs__list">
    <view class="list-container op-flex">
      <view v-for="(item, index) in tabList" :key="index" class="item op-flex">
        <view class="name">{{ item.name }}</view>
        <view class="type">{{ item.type }}</view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  props: {
    tabList: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data() {
    return {}
  },
  computed: {},
  onLoad() {},
  onUnload() {}
}
</script>
<style lang="scss" scoped>
.category-tabs__list {
  padding: 30rpx;
  .item {
    margin: 0 20rpx;
    .type {
      padding: 8rpx;
      background: #d8d4d4;
    }
    &.active {
    }
  }
}
</style>
