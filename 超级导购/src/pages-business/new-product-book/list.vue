<template>
  <view class="pages__new-product-book-list">
    <sl-scroll-page :loading="loading" :list="dataList" :total="total" @reachBottom="reachBottom">
      <view slot="head">
        <sl-navbar :title="title"></sl-navbar>
      </view>
      <view slot="content" class="op-p-lg">
        <view class="book-item" v-for="(item, index) in dataList" :key="index" @click="jumpToInfo(item)">
          <view>
            <sl-image-custom mode="widthFix" width="100%" :src="handlePath(item.url)"></sl-image-custom>
          </view>
          <view class="book-name">{{ item.name }}</view>
        </view>
      </view>
    </sl-scroll-page>
  </view>
</template>
<script>
import { handlePath } from '@/utils/tools'
export default {
  data() {
    return {
      loading: 'loadmore',
      marketClassify: '',
      params: {
        keyWord: '',
        orderBy: 'orderNo',
        articleId: '',
        categoryId: '',
        pageNo: 1,
        pageSize: 10
      },
      title: '新品画册列表',
      total: 0,
      dataList: []
    }
  },
  methods: {
    handlePath(path, size = 1024) {
      return handlePath(path, size)
    },
    reachBottom() {
      if (this.dataList.length < this.total) {
        this.getPageList(this.params.pageNo + 1)
      }
    },
    async getPageList(pageNo = 1) {
      if (pageNo === 1) {
        this.dataList = []
      }
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      this.params.pageNo = pageNo
      const { status, data } = await this.$http('material/materialArticlePage', this.params, { hasToast: true })
      if (!status) {
        this.loading = 'nomore'
        return
      }
      const list = (data.records || []).reduce((prev, next) => {
        prev.push({
          ...next,
          title: next.name || '',
          businessType: next.businessType,
          coverImg: next.url && this.handlePath(next.url)
        })
        return prev
      }, [])
      this.total = data?.total || 0
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
    },
    jumpToInfo(item) {
      this.$jumpTo({
        name: 'mcs-article-detail',
        params: {
          businessType: item?.businessType,
          categoryId: item.categoryId,
          articleId: item.id
        }
      })
    }
  },
  onLoad(query) {
    this.params.categoryId = query?.categoryId
    if (query?.title) {
      uni.setNavigationBarTitle({
        title: query.title
      })
      this.title = query?.title
    }
    this.getPageList()
  }
}
</script>
<style lang="scss" scoped>
.pages__new-product-book-list {
  .book-item {
    //  op-p-20 op-m-b-20 op-bg-fff
    position: relative;
    border-radius: 16rpx;
    overflow: hidden;
    margin-bottom: 24rpx;
  }
  .book-name {
    font-size: 32rpx;
    font-weight: 500;
    text-align: center;
    color: #333333;
    padding: 26rpx 0;
    background: #fff;
  }
}
</style>
