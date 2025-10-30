<template>
  <view class="op-case-item" :class="type" v-if="item">
    <view class="u-flex" @click="handleToDetail(item)">
      <view class="op-case-item-head op-flex-1">
        <view class="op-case-item-image op-flex-x-center" style="overflow: hidden">
          <image
            v-if="!isError && item.url"
            style="width: 100%; border-radius: 8rpx; min-height: 150rpx"
            :src="handlePath(item.url, 720)"
            :mode="source === 'relatedDetail' ? '' : 'widthFix'"
            :style="{ height: source === 'relatedDetail' ? '260rpx' : 'auto' }"
          />
          <view v-else style="width: 100%">
            <u-icon :name="noPicture" width="100%" height="260rpx"></u-icon>
          </view>
        </view>
        <view class="op-case-item-sign op-flex-xy-center op-flex-between">
          <view class="sign-item left" v-if="item.panorama">720全景</view>
          <!-- <view class="sign-item right" v-if="item.realPicture">实景</view> -->
        </view>
        <view class="op-case-item-info" op-collect-id="op-case-detail">
          <view class="op-case-item-info-name" :class="{ 'op-nowrap': source === 'relatedDetail' }">{{ item.name }}</view>
          <view class="op-m-t-base op-flex op-flex-wrap">
            <view v-for="(tag, index) in getTags" :key="index" class="op-case-item-info-tag">
              {{ tag.name }}
            </view>
            <!-- <view class="op-case-item-footer-menu">
              <u-icon
                :label="handleCount(item.viewNum)"
                labelPos="right"
                labelSize="24rpx"
                labelColor="#999"
                name="eye"
                color="#999"
                size="15"
              ></u-icon>
            </view>
            <view class="op-case-item-footer-menu" v-if="item.caseType !== 'localCase'">
              <u-icon
                :label="handleCount(item.collectNum)"
                labelPos="right"
                labelSize="26rpx"
                labelColor="#999"
                name="heart"
                color="#999"
                size="15"
              ></u-icon>
            </view> -->
          </view>
        </view>
      </view>
      <text class="op-right-top-new" v-if="item.isNew">NEW</text>
    </view>
  </view>
</template>

<script>
import { handlePath, handleCount } from '@/utils/tools'
import env from '@/utils/env'

const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images`
const noPicture = `${imageOssPath}/common/no-picture.png`
export default {
  props: {
    item: {
      type: Object,
      default: null
    },
    type: {
      type: String,
      default: ''
    },
    // 从哪里引入的案例组件
    // 案例详情中的猜你喜欢非瀑布流布局
    // 兼容在案例详情中展示猜你喜欢的处理
    source: {
      type: String,
      default: ''
    },
    isInset: {
      type: String,
      default: null
    }
  },
  data() {
    return {
      isError: false,
      noPicture: noPicture
    }
  },
  computed: {
    options() {
      return this.item?.groupOptions
    },
    getTags() {
      // 这里要求筛选 面积+风格
      const itemTags = []
      const caseTags = this.item?.caseTags || []
      caseTags.reduce((prev, next) => {
        if (next.groupCode === 'mianji') {
          if (!prev[next.groupCode] && next) {
            prev[next.groupCode] = next
            itemTags.unshift(next)
          }
        }
        if (next.groupCode === 'fengge') {
          if (!prev[next.groupCode] && next) {
            prev[next.groupCode] = next
            itemTags.push(next)
          }
        }
        return prev
      }, {})
      return itemTags
    }
  },
  mounted() {
    handleCount
  },
  methods: {
    handlePath: handlePath,
    // 跳转案例库详情
    handleToDetail(item) {
      // 从智能设计引入 不跳转
      if (this.isInset === 'yes') {
        return
      }
      // 跳转到案例详情
      const routeParams = {
        name: 'group-case-detail',
        params: { ...this.options, caseId: item.id }
      }
      this.$jumpTo(routeParams)
    },
    // 图片加载失败
    onErrorHandler() {
      console.log('qweqw')
      this.isError = true
    }
  }
}
</script>
<style lang="scss" scoped>
.op-case-item {
  position: relative;
  overflow: hidden;
  margin-bottom: 12rpx;
  border-radius: 12rpx;
  background-color: #fff;
  &-head {
    border-radius: 8rpx;
    overflow: hidden;
  }
  &-sign {
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    .sign-item {
      &.left {
        background-color: rgba(0, 0, 0, 0.5);
        border-radius: 8px 0px 8px 0px;
        color: #fff;
        font-size: 24rpx;
        font-weight: 400;
        line-height: 33rpx;
        padding: 12rpx;
      }
      &.right {
        background-color: #e4b66b;
        border-radius: 8px 0px 0px 8px;
        color: #fff;
        font-size: 24rpx;
        font-weight: 400;
        line-height: 33rpx;
        padding: 12rpx;
      }
    }
  }
  &-info {
    background-color: #fff;
    font-size: 26rpx;
    font-weight: 400;
    line-height: 42rpx;
    color: #333333;
    position: relative;
    width: 100%;
    padding: 12rpx 12rpx 24rpx;
    box-sizing: border-box;
    border-bottom-left-radius: 8rpx;
    border-bottom-right-radius: 8rpx;
    &-tag {
      background-color: #f1f3f5;
      color: #666;
      border-radius: 4rpx;
      margin-left: 10rpx;
      margin-bottom: 10rpx;
      line-height: 1;
      padding: 8rpx 16rpx;
      font-size: 24rpx;
      font-weight: 400;
      &:first-child {
        margin-left: 0;
      }
    }
    &-name {
      word-break: break-word;
      margin-top: 12rpx;
      font-size: 28rpx;
      font-weight: 500;
      color: #333;
    }
  }
  // &-footer {
  //   display: flex;
  //   margin-top: 28rpx;
  //   /deep/ .u-icon {
  //     margin-right: 6rpx;
  //   }
  //   &-menu {
  //     font-size: 24rpx;
  //     color: #333333;
  //     white-space: nowrap;
  //     /deep/ .u-icon {
  //       color: #444444;
  //       font-size: 24rpx;
  //       margin-right: 10rpx;
  //     }
  //   }
  // }
}
</style>
