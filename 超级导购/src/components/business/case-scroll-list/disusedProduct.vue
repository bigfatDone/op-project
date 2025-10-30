<template>
  <view>
    <view class="op-flex op-bg-fff op-p-30 op-m-b-20 product_item" v-for="(item, index) in dataListDefault" :key="index">
      <view :class="item.imgSrc ? 'op-flex-1' : 'op-width-100'">
        <view class="op-flex op-color-333">
          <view class="product_item-title op-font-34">{{ item.title }}</view>
        </view>
        <view class="op-flex op-m-t-10 op-color-666 op-font-24">
          <view class="op-flex-1">产品编码</view>
          <view class="op-flex op-flex-end">{{ dealTag(item, 'productNo') }}</view>
        </view>
        <view class="op-flex op-m-t-10 op-color-666 op-font-24">
          <view class="op-flex-1">一级目录</view>
          <view class="op-flex op-flex-end">{{ dealTag(item, 'classify1') }}</view>
        </view>
        <view class="op-flex op-m-t-10 op-color-666 op-font-24">
          <view class="op-flex-1">二级目录</view>
          <view class="op-flex op-flex-end">{{ dealTag(item, 'classify2') }}</view>
        </view>
        <u-transition :show="item.showMore">
          <view class="op-flex op-m-t-10 op-color-666 op-font-24">
            <view class="op-flex-1">三级目录</view>
            <view class="op-flex op-flex-end">{{ dealTag(item, 'classify3') }}</view>
          </view>
          <view class="op-flex op-m-t-10 op-color-666 op-font-24">
            <view class="op-flex-1">四级目录</view>
            <view class="op-flex op-flex-end">{{ dealTag(item, 'classify4') }}</view>
          </view>
          <view class="op-flex op-m-t-10 op-color-666 op-font-24">
            <view class="op-flex-1">五级目录</view>
            <view class="op-flex op-flex-end">{{ dealTag(item, 'classify5') }}</view>
          </view>
          <view class="op-flex op-m-t-10 op-color-666 op-font-24">
            <view class="op-flex-1">六级目录</view>
            <view class="op-flex op-flex-end">{{ dealTag(item, 'classify6') }}</view>
          </view>
          <view class="op-flex op-m-t-10 op-color-666 op-font-24">
            <view class="op-flex-1">产品型号</view>
            <view class="op-flex op-flex-end">{{ dealTag(item, 'model') }}</view>
          </view>
          <view class="op-flex op-m-t-10 op-color-666 op-font-24">
            <view class="op-flex-1">单位</view>
            <view class="op-flex op-flex-end">{{ dealTag(item, 'unit') }}</view>
          </view>
        </u-transition>
        <view class="op-flex op-m-t-10 op-font-24">
          <view class="op-flex-1"></view>
          <view class="op-flex op-flex-end op-color-999 collapse_icon" @click="handleMoreFn(index)">
            {{ item.showMore ? '收起' : '展开' }}
            <u-icon :name="item.showMore ? 'arrow-up' : 'arrow-down'" color="#999999" size="19"></u-icon>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { isJSON } from '@/utils/tools.js'
export default {
  components: {},
  props: {
    dataList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {}
  },
  computed: {
    dataListDefault() {
      return this.dataList
    }
  },
  methods: {
    // 更多
    handleMoreFn(index) {
      this.dataListDefault[index].showMore = !this.dataListDefault[index].showMore
      this.$forceUpdate()
    },
    dealTag(item, code) {
      const content = isJSON(item.content) ? JSON.parse(item.content) : {}
      const str = (content && content[code]) || ''
      return str
    }
  }
}
</script>

<style lang="scss" scoped>
.product_item {
  border-radius: 10rpx;
}
</style>
