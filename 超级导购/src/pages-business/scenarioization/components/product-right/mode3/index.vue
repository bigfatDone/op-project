<template>
  <view class="product-right-mode3">
    <!-- mode3：接收上一级标题，展示标题。接收上一级目录ID，catalogId。接收一维数组数据，一行三个布局，支持加载更多逻辑。 -->
    <view class="title" v-if="title && title !== '-'">{{ title }}</view>
    <ProductList :total="total" :list="dataList" :loading="loading" @loadmore="reachBottom">
      <view slot="content" class="fourth-content op-flex op-flex-wrap">
        <view class="item" v-for="(item, index) in dataList" :key="index" @click="handleClickItem(item)">
          <sl-image-custom
            width="130rpx"
            height="130rpx"
            :src="handlePath(item.coverImage, 130)"
            bgColor="transparent"
            radius="16rpx"
          ></sl-image-custom>
          <view class="name">{{ item.title }}</view>
        </view>
      </view>
    </ProductList>
  </view>
</template>

<script>
import { handlePath } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'

import ProductList from '@/pages-business/scenarioization/components/product-right/product-list/index.vue'

export default {
  name: 'ProductRightMode3',
  components: {
    ProductList
  },
  // #ifdef MP-WEIXIN
  // 将自定义节点设置成虚拟的，更加接近Vue组件的表现，能更好的使用flex属性
  options: {
    virtualHost: true
  },
  // #endif
  props: {
    title: {
      type: String,
      default: ''
    },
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
.product-right-mode3 {
  width: 100%;
  .title {
    padding-left: 42rpx;
    color: #333;
    font-size: 28rpx;
    font-weight: 600;
    line-height: 40rpx;
    margin-bottom: 22rpx;
  }
  .fourth-content {
    margin-bottom: 8rpx;
    padding-left: 42rpx;
    .item {
      width: 130rpx;
      margin-right: 36rpx;
      margin-bottom: 14rpx;
    }
    .name {
      color: #333;
      text-align: center;
      font-size: 22rpx;
      font-weight: 400;
      line-height: 26rpx;
      margin-top: 10rpx;
      white-space: nowrap;
    }
  }
}
</style>
