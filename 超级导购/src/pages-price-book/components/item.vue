<template>
  <view class="price-book-item">
    <view class="op-flex op-flex-y-center op-flex-between op-m-b-sm">
      <view>
        <view class="title op-color-333">
          {{ itemObj.name || '传单后生成合同自编号' }}
          <span v-if="item.attributeName" class="op-p-l-sm">({{ item.attributeName }})</span>
        </view>
      </view>
      <!-- <view class="status op-flex op-flex-y-center" @click="itemObj.expand = !itemObj.expand">
        <span class="op-p-r-10">{{ itemObj.expand ? '收起' : '展开' }}</span>
        <u-icon :name="itemObj.expand ? 'arrow-up' : 'arrow-down'" color="#4367FF"></u-icon>
      </view> -->
    </view>
    <div v-for="(desc, index) in descList" :key="index">
      <view class="desc op-m-b-sm op-flex op-flex-y-center" v-show="itemObj.expand || (!itemObj.expand && index <= 2)">
        <view class="op-flex-1">{{ desc.title }}</view>
        <view class="op-flex-1 op-text-right" @longpress="onLongpress(itemObj[desc.key], desc.title)">
          <u-text :text="itemObj[desc.key] || '无'" :color="desc.color" :size="desc.size || 12" :bold="desc.bold" align="right"></u-text>
        </view>
      </view>
    </div>
  </view>
</template>
<script>
import { copyText } from '@/utils/uniapi'
export default {
  props: {
    item: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      descListAll: [
        { title: '标准销售价', key: 'salesPrice', bold: true, size: 14, color: '#333' },
        { title: '索引码', key: 'itemNum' },
        { title: '工艺编码', key: 'technologyCode' },
        { title: '顶贴面销售编码', key: 'topVeneerMaterialSalesCode' },
        { title: '材料|五金销售编码', key: 'materialSalesCode' },
        { title: '长度|高度', key: 'length' },
        { title: '宽度', key: 'width' },
        { title: '深度|厚度', key: 'height' },
        { title: '按展开', key: 'salesExpandAreaPrice' },
        { title: '按延米', key: 'salesMeterSizePrice' },
        { title: '按数量', key: 'salesQuantityPrice' },
        { title: '自定义属性分类', key: 'attributeType' }
      ],
      itemObj: { ...this.item, expand: true }
    }
  },
  computed: {
    descList({ itemObj }) {
      const list = this.descListAll.filter((item) => {
        return itemObj[item.key]
      })
      return list || []
    }
  },
  methods: {
    onLongpress(data, tips) {
      copyText(data.toString(), tips)
    }
  }
}
</script>
<style lang="scss" scoped>
.price-book-item {
  font-size: 28rpx;
  // line-height: 150%;
  background: #fff;
  margin: 0 24rpx 24rpx;
  padding: 24rpx;
  border-radius: 12rpx;

  .title {
    font-size: 26rpx;
    font-weight: 600;
    padding-right: 10rpx;
  }
  .status {
    color: $u-primary;
    font-weight: 400;
    font-size: 26rpx;
    white-space: nowrap;
  }
  .desc {
    font-size: 24rpx;
    color: #666;
  }
}
</style>
