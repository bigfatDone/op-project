<template>
  <view class="pages__jiadiantaocan-list">
    <view>
      <sl-navbar></sl-navbar>
    </view>
    <view>
      <sl-search v-model="params.keyWord" @onSearch="onSearch" @onSelect="onSearch" placeholder="搜索标题找内容"></sl-search>
    </view>
    <view id="caseScrollList">
      <sl-b-case-scroll-list
        :loading="loading"
        :dataList="dataList"
        :height="scrollHeight"
        contentMargin="0 24rpx"
        @scrolltolower="reachBottom"
      ></sl-b-case-scroll-list>
    </view>
  </view>
</template>
<script>
import { handlePath } from '@/utils/tools'
export default {
  data() {
    return {
      loading: 'loadmore',
      scrollHeight: '100vh',
      params: {
        keyWord: '',
        orderBy: 'orderNo',
        categoryId: '',
        pageNo: 1,
        pageSize: 20
      },
      total: 0,
      dataList: []
    }
  },
  methods: {
    handlePath(path, size = 512) {
      return handlePath(path, size, true)
    },
    async getScrollHeight() {
      const caseScrollList = await this.$u.getRect('#caseScrollList')
      this.scrollHeight = `calc(100vh - ${caseScrollList.top}px)`
    },
    reachBottom() {
      if (this.dataList.length < this.total) {
        this.getPageList(this.params.pageNo + 1)
      }
    },
    async onSearch() {
      await this.getPageList()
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
          coverImg: next.url && this.handlePath(next.url),
          biType: 'material'
        })
        return prev
      }, [])
      this.total = data?.total || 0
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
    }
  },
  onLoad(query) {
    this.getScrollHeight()
    this.params.categoryId = query?.categoryId
    this.getPageList()
  }
}
</script>
