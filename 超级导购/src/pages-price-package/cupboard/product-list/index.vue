<template>
  <view class="pages-price-package__product-list">
    <!-- 滚动列表模块 -->
    <sl-scroll-page :list="dataList" :total="total" @reachBottom="reachBottom" :loading="loading" ref="opScrollList" style="width: 650rpx">
      <view slot="head">
        <sl-search
          :disabled="type === 'select'"
          placeholder="输入关键字搜索"
          v-model="params.keywords"
          @onSearch="onSearch"
          showAction
          clearabled
          backgroundColor="#fff"
          bgColor="#f5f5f5"
          class="op-case-search"
        ></sl-search>
      </view>
      <view v-if="dataList.length" slot="content" class="scroll-list__content">
        <view v-for="(item, index) in dataList" :key="index" class="product-item">
          <view class="op-flex">
            <view class="op-flex-xy-center product-item__image">
              <sl-image-custom
                :lazyLoad="true"
                :src="handlePath(item.url, 720)"
                width="240rpx"
                height="240rpx"
                radius="4rpx"
              ></sl-image-custom>
            </view>
            <view class="op-flex-1 op-flex-column op-flex-between">
              <view class="product-item__title op-m-l-lg">{{ item.title }}</view>
              <view class="product-item__price op-m-l-lg">¥{{ item.extendInfoJson.price || 0 }}</view>
              <view class="op-flex-self-end" style="width: 200rpx">
                <u-button type="primary" plain size="mini" shape="circle" @tap="handlerSelect(item)">选择</u-button>
              </view>
            </view>
          </view>
        </view>
      </view>
    </sl-scroll-page>
  </view>
</template>

<script>
import { handlePath, isJSON } from '@/utils/tools'
export default {
  data() {
    return {
      loading: '',
      params: {
        categoryId: '40304',
        keyWord: '',
        orderBy: '',
        desc: true,
        pageSize: 20,
        pageNo: 1
      },
      total: 0, // 总条数
      dataList: []
    }
  },
  methods: {
    handlePath(url, process = '720') {
      return handlePath(url, process, true)
    },
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    // 输入框搜索
    async onSearch() {
      this.getDataList()
    },
    // 获取列表数据
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return
      }
      pageNo === 1 && (this.dataList = [])
      this.loading = 'loading'
      const { status, data, message } = await this.$http('material/materialArticlePage', this.params)
      if (!status) {
        this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
        this.$Toast(message || '数据获取失败')
        return
      }
      const list = (data.records || []).reduce((prev, next) => {
        prev.push({
          ...next,
          title: next.name || '',
          extendInfoJson: isJSON(next?.extendInfo) ? JSON.parse(next?.extendInfo) : {}
        })
        return prev
      }, [])
      this.dataList = this.dataList.concat(list)
      this.params.total = data?.total || 0
      this.loading = this.dataList.length < this.params.total ? 'loadmore' : 'nomore'
    },
    // 选择当前数据
    handlerSelect(item) {
      uni.$emit('ON_CUPBOARD_PRODUCT_SELECT', item)
      this.$nextTick(() => {
        this.$back()
      })
    }
  },
  onLoad() {
    this.getDataList()
  }
}
</script>

<style lang="scss" scoped>
.pages-price-package__product-list {
  .scroll-list__content {
    overflow: auto;
    padding: 24rpx 24rpx 0;
    box-sizing: border-box;
    .product-item {
      width: 100%;
      background-color: white;
      border-radius: 15rpx;
      padding: 24rpx;
      box-sizing: border-box;
      margin-bottom: 24rpx;
      &:last-child {
        margin-bottom: 0;
      }
      .product-item__image {
        border: 1rpx solid #f5f5f5;
        border-radius: 4rpx;
        overflow: hidden;
      }
      .product-item__title {
        font-size: 26rpx;
        font-weight: 500;
        max-width: 350rpx;
        color: #333;
      }
      .product-item__price {
        font-size: 26rpx;
        font-weight: 600;
        max-width: 350rpx;
        margin-top: 24rpx;
      }
    }
  }
}
</style>
