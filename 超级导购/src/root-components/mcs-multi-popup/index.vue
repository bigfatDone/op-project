<template>
  <view class="multi-info__detail op-p-lg">
    <view class="multi-header op-flex">
      <view class="image">
        <sl-image-custom
          width="100%"
          height="100%"
          :radius="8"
          mode="aspectFill"
          :src="handlePath(imageUrl || DEFAULT_NO_DATA_IMAGE, 720)"
        />
      </view>
      <view class="info">
        <view class="market-classify op-flex" @click="showMarketclassify = true">
          <view style="margin-right: 20rpx">{{ selectClassifyItem.label || '' }}</view>
          <u-icon name="arrow-down" size="12"></u-icon>
        </view>
        <view class="price" v-if="showPrice && selectItem.standardPrice">
          <span style="font-size: 26rpx">￥</span>
          {{ selectItem.standardPrice || '' }}
        </view>
      </view>
    </view>
    <view class="multi-info__detail-search op-flex op-flex-xy-center">
      <view class="des">分类</view>
      <u-search
        placeholder="请输入关键字"
        v-model="name"
        bgColor="#fff"
        borderColor="#ccc"
        :showAction="false"
        @clear="loadData"
        @search="loadData"
        @focus="loadData"
        @blur="loadData"
      ></u-search>
    </view>

    <view class="multi-info__detail-content">
      <scroll-view scroll-y style="height: 500rpx">
        <view class="op-flex op-flex-wrap">
          <view
            class="item-type"
            v-for="(item, index) in classifySpecList"
            :key="index"
            @click="selectIndex = index"
            :class="{ active: selectIndex === index }"
          >
            {{ item.commodityName }}
          </view>
        </view>
      </scroll-view>
    </view>

    <u-picker
      :show="showMarketclassify"
      :columns="[marketclassifyList]"
      keyName="label"
      @confirm="changeMarketclassify"
      :closeOnClickOverlay="true"
      @close="showMarketclassify = false"
      @cancel="showMarketclassify = false"
    ></u-picker>
  </view>
</template>
<script>
import { handlePath } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import env from '@/utils/env'
import { mapActions } from 'vuex'
export default {
  props: {
    specificationList: {
      type: Array,
      default: () => []
    },
    showPrice: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      name: '',
      DEFAULT_NO_DATA_IMAGE,
      keys: '',
      selectIndex: 0,
      imageUrl: `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/spec-picture.jpg`,
      marketclassifyList: [],
      classifySpecList: [],
      showMarketclassify: false,
      selectClassifyItem: {}
    }
  },
  computed: {
    selectItem() {
      this.$emit('selectItem', this.classifySpecList[this.selectIndex])
      return this.classifySpecList[this.selectIndex]
    }
  },
  mounted() {
    this.getMarketclassify()
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    handlePath(src, process) {
      return handlePath(src, process, this.isPro)
    },
    loadData(val = '') {
      if (val) {
        this.classifySpecList = this.classifySpecList.filter((item) => {
          return item.commodityName.includes(val)
        })
      } else {
        this.handleSpecData()
      }
    },
    handleSpecData() {
      this.selectIndex = 0
      this.classifySpecList = this.specificationList.filter((item) => {
        return item.marketClassify === this.selectClassifyItem.value
      })
    },
    changeMarketclassify({ value }) {
      this.selectClassifyItem = value[0]
      this.showMarketclassify = false
      this.handleSpecData()
    },
    async getMarketclassify() {
      const data = await this.selectDictMapByCon({
        dictTypeList: ['ROOT_market_classify']
      })
      this.marketclassifyList = data['ROOT_market_classify'].map((item) => {
        return {
          label: item.label,
          value: item.value
        }
      })
      this.marketclassifyList = this.marketclassifyList.filter((item) => {
        const index = this.specificationList.findIndex((spe) => {
          return spe.marketClassify === item.value
        })
        return index > -1
      })
      this.selectClassifyItem = this.marketclassifyList[0]
      this.handleSpecData()
    }
  }
}
</script>
<style lang="scss">
.multi-info__detail {
  .multi-header {
    align-items: flex-end;
    .image {
      height: 250rpx;
      width: 300rpx;
      margin-right: 20rpx;
    }
    .info {
      .price {
        margin-bottom: 10rpx;
        color: #f44336;
        font-size: 44rpx;
        font-weight: bold;
      }
    }
    .market-classify {
      margin-bottom: 40rpx;
      border: 2rpx solid #d3d2d2;
      border-radius: 10rpx;
      padding: 6rpx 10rpx;
      font-size: 26rpx;
    }
  }
  .multi-info__detail-search {
    margin: 24rpx 0;
    width: 80%;
    .des {
      margin-right: 20rpx;
      color: #000;
      font-weight: bold;
    }
  }
  .multi-info__detail-content {
    .item-type {
      margin-top: 20rpx;
      margin-right: 20rpx;
      background: #f7f5f5;
      border-radius: 10rpx;
      border: 2rpx solid transparent;
      padding: 10rpx 20rpx;
      font-size: 26rpx;
      &.active {
        border: 2rpx solid #ec6157;
        background: #f9e1e1;
        color: #ec6157;
      }
    }
  }
}
</style>
