<template>
  <view class="product-right-mode4">
    <!-- mode3：接收上一级目录ID，catalogId。接收一维数组数据，一行三个布局，支持上拉加载更多处理。 -->
    <ProductScrollList
      autoInit
      :list="dataList"
      :total="total"
      :loading="loading"
      :customStyle="{ backgroundColor: 'transparent' }"
      @reachBottom="reachBottom"
      :maxCount="100"
    >
      <div class="item-list" slot="content">
        <div class="product-item-one op-flex op-m-b-base" v-for="(item, index) in dataList" :key="index" @click="handleClickItem(item)">
          <sl-image-custom width="336rpx" height="174rpx" :src="handlePath(item.coverImage, 336)"></sl-image-custom>
          <div class="info-area op-flex-1 op-flex-y op-flex-end op-flex-items-center">
            <div class="name-btn op-flex-xy-center">
              <div class="name op-nowrap">{{ item.title }}</div>
              <u-icon name="arrow-right" color="#fff" size="22rpx"></u-icon>
            </div>
          </div>
        </div>
      </div>
    </ProductScrollList>
  </view>
</template>

<script>
import { handlePath } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'

import ProductScrollList from '@/pages-business/scenarioization/components/product-right/product-scroll-list/index.vue'

export default {
  name: 'ProductRightMode4',
  components: {
    ProductScrollList
  },
  // #ifdef MP-WEIXIN
  // 将自定义节点设置成虚拟的，更加接近Vue组件的表现，能更好的使用flex属性
  options: {
    virtualHost: true
  },
  // #endif
  props: {
    catalogId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      DEFAULT_NO_DATA_IMAGE,
      loading: '',
      total: 0,
      params: {
        categoryId: '',
        orderBy: 'orderNo',
        pageSize: 12,
        pageNo: 1
      },
      dataList: []
    }
  },
  mounted() {
    this.params.categoryId = this.catalogId
    this.catalogId && this.getDataList()
  },
  methods: {
    handlePath(path, size = 512, flag = true) {
      return handlePath(path, size, flag)
    },
    handleClickItem(item = null) {
      this.$emit('click', item)
    },
    async getDataList(pageNo = 1) {
      pageNo === 1 && (this.dataList = [])
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      this.params.pageNo = pageNo

      const { status, data, message } = await this.$http('material/materialArticlePage', this.params)
      this.loading = 'success'
      if (!status) {
        this.loading = 'error'
        this.$Toast(message || '列表获取失败')
        return
      }
      const list = (data.records || []).map((x) => ({ ...x.raw, ...x }))

      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total
    },
    // 上拉加载
    reachBottom() {
      this.getDataList(this.params.pageNo + 1)
    }
  }
}
</script>

<style lang="scss" scoped>
.product-right-mode4 {
  .item-list {
    padding: 0 24rpx;
  }
  .product-item-one {
    width: 492rpx;
    height: 174rpx;
    border-radius: 16rpx;
    overflow: hidden;
    .info-area {
      background: rgba(187, 172, 162, 0.5);
      padding-bottom: 20rpx;
    }
    .name-btn {
      padding: 0 20rpx;
      height: 40rpx;
      line-height: 40rpx;
      border-radius: 25rpx;
      background-color: $main-color;
    }
    .name {
      color: #fff;
      font-size: 22rpx;
      font-weight: 400;
      max-width: 66rpx;
    }
  }
}
</style>
