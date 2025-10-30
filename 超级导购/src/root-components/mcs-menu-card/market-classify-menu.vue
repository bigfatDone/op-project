<template>
  <view class="market-classify-menu">
    <div v-if="data.length > 1" class="menu-line">
      <div v-if="showLabel" class="label">品牌</div>
      <div class="content">
        <scroll-view style="width: 100%" :scroll-x="true">
          <div class="op-flex">
            <view
              class="market-classify-menu-item"
              v-for="(item, index) in data"
              :key="index"
              :class="{ active: index === current }"
              @click="handleClick(item, index)"
            >
              {{ item.name }}
            </view>
          </div>
        </scroll-view>
      </div>
    </div>
    <div v-if="childList.length > 1" class="menu-line">
      <div v-if="showLabel" class="label">品类</div>
      <div class="content">
        <scroll-view style="width: 100%" :scroll-x="true">
          <div class="op-flex">
            <view
              class="market-classify-menu-item"
              v-for="(item, index) in childList"
              :key="index"
              :class="{ active: index === childCurrent }"
              @click="handleClickChild(item, index, current)"
            >
              {{ item.name }}
            </view>
          </div>
        </scroll-view>
      </div>
    </div>
  </view>
</template>
<script>
import { isJSON } from '@/utils/tools'
export default {
  props: {
    data: {
      type: Array,
      default: () => []
    },
    current: {
      type: Number,
      default: 0
    },
    showLabel: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      childList: [],
      childCurrent: -1
    }
  },
  created() {
    this.handleClick(this.data[this.current], this.current)
  },
  methods: {
    handleClick(item, index) {
      // 配置在目录上的拓展数据 例如：{"includes":["oppein"],"brand":"brand_oppein","showLevel2":true}
      // showLevel2：是否在顶部展示二级目录
      const _expandInfo = isJSON(item?.expandInfo) ? JSON.parse(item?.expandInfo || '{}') : {}
      if (!_expandInfo?.showLevel2) {
        this.childList = []
        this.childCurrent = -1
        this.$emit('onClick', { item, index })
      } else {
        this.childList = item.children
        this.handleClickChild(this.childList[0], 0, index)
      }
    },
    handleClickChild(item, index, parentIndex) {
      if (this.childCurrent === index && this.current === parentIndex) {
        return
      }
      this.childCurrent = index
      this.$emit('onClick', { item, index: parentIndex })
    }
  }
}
</script>
<style lang="scss" scoped>
.market-classify-menu {
  padding: 16rpx 24rpx;
  background-color: #fff;
}
.menu-line {
  display: flex;
  .label {
    margin-right: 24rpx;
    width: fit-content;
    height: 64rpx;
    line-height: 64rpx;
    color: #333;
  }
  .content {
    flex: 1;
    overflow: hidden;
  }
}
.menu-line:not(:first-child) {
  margin-top: 16rpx;
}
.market-classify-menu-item {
  min-width: 200rpx;
  height: 64rpx;
  line-height: 64rpx;
  background-color: #f5f5f5;
  border-radius: 40px;
  margin-right: 16rpx;
  font-size: 28rpx;
  font-weight: 400;
  color: #333;
  text-align: center;
  &.active {
    background-color: #2e79ff;
    font-weight: 500;
    color: #fff;
  }
}
</style>
