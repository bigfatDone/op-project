<template>
  <view @click="onDetail" class="group__item">
    <view class="image-wrapper">
      <sl-image-custom
        :src="handlePath((item.Pictures.length && item.Pictures[0].Url) || awaitUpdateUrl, 400)"
        width="100%"
        :height="imageHeight + 'rpx'"
        :mode="item.Pictures.length ? 'aspectFill' : 'heightFix'"
      ></sl-image-custom>
      <view v-if="tagPosition === 'left'" class="left-tag">
        <view class="tag-item tag1" v-if="item.IsBigHome">大家居</view>
        <view class="tag-item tag2" v-if="getTopic">{{ getTopic }}</view>
      </view>
      <template v-else>
        <view class="is-big-home" v-if="item.IsBigHome">大家居</view>
        <view class="live-tag" v-if="getTopic">{{ getTopic }}</view>
      </template>
      <view class="messge-box" @click="toMessage(true, 'all')" v-if="item.UnreadFileCount">
        <u-badge numberType="overflow" type="error" :value="item.UnreadFileCount" :max="99" bgColor="#FF3141"></u-badge>
      </view>
    </view>
    <view class="op-flex title-wrapper op-flex-wrap">
      <view class="title" :class="{ 'op-ellipsis': !showChannelStatuses }">
        <span>{{ getProductName(item) }}</span>
        <u-icon name="error-circle" color="#FF3141" size="16" class="item-history" @click="toChangeHistory" v-if="item.Updated"></u-icon>
      </view>
    </view>

    <view class="info op-flex op-flex-wrap" v-if="channelStatuses && channelStatuses.length && item.IsBigHome && showChannelStatuses">
      <view class="tag" v-for="(category, categoryIndex) in channelStatuses" :key="categoryIndex">
        {{ category.ProductType === '集成家居' ? '衣柜' : category.ProductType }}
      </view>
    </view>

    <view class="info op-flex op-flex-wrap" v-if="showCategoryName && (item.FirstFrontendCategoryName || item.SecondFrontendCategoryName)">
      <view class="tag">
        {{
          (item.FirstFrontendCategoryName || '') +
          (item.FirstFrontendCategoryName && item.SecondFrontendCategoryName ? ' / ' : '') +
          (item.SecondFrontendCategoryName || '')
        }}
      </view>
    </view>

    <!-- 应用范围 -->
    <view class="info op-flex op-flex-wrap" v-if="item.Scopes.length">
      <view class="tag">
        {{ item.Scopes.join('/') }}
      </view>
    </view>

    <view class="state" :style="{ background: getBgColor }">
      {{ getBgName }}
    </view>
  </view>
</template>
<script>
import { handlePathV2 } from '@/utils/tools'
import { _getBgColor, _getBgName } from '../tool'
import env from '@/utils/env'
export default {
  components: {},
  props: {
    item: {
      type: Object,
      default: () => {}
    },
    // 类型
    type: {
      type: String,
      default: ''
    },
    // 标签显示的位置
    tagPosition: {
      type: String,
      default: ''
    },
    // 列表页是否大家居进入
    isBigHome: {
      type: Boolean,
      default: false
    },
    // 是否为列表关联材料
    isRelated: {
      type: Boolean,
      default: false
    },
    // 是否为单渠道
    isOneChannel: {
      type: Boolean,
      default: false
    },
    imageHeight: {
      type: Number,
      default: 350
    },
    showCategoryName: {
      type: Boolean,
      default: false
    },
    showChannelStatuses: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      awaitUpdateUrl: `${env.ossUrl}/MTDS/sale-tool-frontend/images/scenarioization/awaitUpdate.png`
    }
  },
  computed: {
    channelStatuses() {
      let ProductChannelStatuses = this.item.ProductChannelStatuses || []
      if (ProductChannelStatuses && ProductChannelStatuses.length) {
        // 去重
        ProductChannelStatuses = ProductChannelStatuses.reduce((acc, cur) => {
          const hasDuplicate = acc.some((item) => item.ProductType === cur.ProductType)
          if (!hasDuplicate) {
            acc.push(cur)
          }
          return acc
        }, [])
      }
      return ProductChannelStatuses
    },
    getTopic() {
      if (!this.item) {
        return ''
      }
      const list = (this.item?.Topics || []).filter((e) => e && e !== '无') || []
      return list.length > 0 ? list[0] : ''
    },
    getBgColor() {
      if (!this.item) {
        return ''
      }
      return _getBgColor(this.item, this.isBigHome, this.isRelated)
    },
    getBgName() {
      if (!this.item) {
        return ''
      }
      return _getBgName(this.item, this.isBigHome, this.isRelated)
    }
  },
  methods: {
    toMessage() {
      this.$jumpTo({
        name: 'group-product-announcement',
        params: {
          type: this.type,
          status: 'unread'
        }
      })
    },
    getProductName(item) {
      let productName = item.ProductName

      // 产品、非大家居单渠道取销售渠道名称 单渠道定义（1、非大家居and非关联 2、非大家居and渠道编码单一）
      if (['产品'].includes(item.CategoryGroupType) && !item.IsSet && !this.isBigHome && (this.isOneChannel || !this.isRelated)) {
        productName = item.ProductChannelStatuses.length ? item.ProductChannelStatuses[0].ChannelSaleName : ''
      }
      // 产品篇加载二级目录
      if (['product', 'finished'].includes(this.type) || (item.CategoryGroupType === '产品' && !item.IsSet)) {
        const name =
          (item.ProductCode || '') +
          (item.ProductCode && item.SecondFrontendCategoryName ? '/' : '') +
          (item.SecondFrontendCategoryName || '') +
          (item.ProductCode && productName ? '/' : '') +
          (productName || '')
        return name
      } else {
        return (item.ProductCode || '') + (item.ProductCode && productName ? '/' : '') + (productName || '')
      }
    },
    handlePath(path, size = 1024) {
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    onDetail() {
      this.$emit('onDetail', this.item)
    },
    toChangeHistory() {
      this.$emit('onHistory', this.item)
    }
  }
}
</script>
<style lang="scss" scoped>
.group__item {
  width: 100%;
  height: 100%;
  border-radius: 12rpx;
  background: #fff;
  position: relative;
  border: 2rpx solid #ededed;
  box-sizing: border-box;
  box-shadow: 0 0 10rpx 0 #d3d3d380;
  .title-wrapper {
    padding: 16rpx;
    .title {
      font-size: 26rpx;
      font-weight: 400;
      color: #333;
    }
  }
  .info {
    padding: 0 16rpx;
    .tag {
      margin-right: 10rpx;
      font-size: 22rpx;
      color: #5e84e7;
      background: #e9efff;
      border-radius: 6rpx;
      padding: 8rpx 12rpx;
      margin-bottom: 16rpx;
    }
  }
  .image-wrapper {
    position: relative;
    .is-big-home,
    .live-tag {
      position: absolute;
      width: 90rpx;
      height: 40rpx;
      border-radius: 6rpx;
      font-size: 22rpx;
      font-weight: 400;
      text-align: center;
      line-height: 40rpx;
    }
    .is-big-home {
      left: 10rpx;
      bottom: 10rpx;
      background: rgba(170, 112, 4, 0.4);
      color: #ffffff;
    }
    .live-tag {
      right: 10rpx;
      bottom: 10rpx;
      background: rgba(0, 0, 0, 0.4);
      color: #ffffff;
    }
    .left-tag {
      position: absolute;
      left: 15rpx;
      bottom: 0;
      .tag-item {
        width: 90rpx;
        height: 40rpx;
        border-radius: 6rpx;
        font-size: 22rpx;
        text-align: center;
        line-height: 40rpx;
      }
      .tag1 {
        background: rgba(170, 112, 4, 0.4);
        color: #ffffff;
        margin-bottom: 15rpx;
      }
      .tag2 {
        background: rgba(0, 0, 0, 0.4);
        color: #ffffff;
        margin-bottom: 15rpx;
      }
    }
    .messge-box {
      position: absolute;
      right: -10rpx;
      top: -10rpx;
    }
  }
  .state {
    position: absolute;
    left: 0;
    top: 0;
    width: 88rpx;
    height: 50rpx;
    text-align: center;
    line-height: 50rpx;
    background: #4ad7a6;
    border-radius: 8rpx 0 8rpx 0;
    font-size: 24rpx;
    color: #ffffff;
  }
}
</style>
