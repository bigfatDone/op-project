<template>
  <view>
    <view>
      <sl-search v-model="params.keyWord" @onSearch="onSearch" @onSelect="onSearch" placeholder="搜索标题找内容"></sl-search>
    </view>
    <view id="caseScrollList">
      <sl-b-case-scroll-list
        :loading="loading"
        :dataList="dataList"
        :height="scrollHeight"
        @scrolltolower="reachBottom"
        :marketClassify="marketClassify"
        :changeSort="changeSort"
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
      scrollHeight: 'calc(100vh)',
      marketClassify: '',
      params: {
        categoryId: 505,
        orderBy: 'orderNo',
        desc: true,
        keyWord: '',
        pageNo: 1,
        pageSize: 20
      },
      total: 0,
      dataList: [],
      changeSort: {}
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
    },
    async initial(query) {
      await this.getPageList()
      this.$nextTick(async () => {
        await this.getScrollHeight()
      })
    }
  },
  onLoad(query) {
    query?.title &&
      uni.setNavigationBarTitle({
        title: query.title
      })
    this.initial(query)
    uni.$on('changeFooter', (obj) => {
      const find = this.dataList.findIndex((e) => e.id === obj.id)
      if (find !== undefined && find !== -1) {
        this.$set(this.dataList[find], 'praiseNum', obj.praiseNum)
        this.$set(this.dataList[find], 'collectNum', obj.collectNum)
        this.changeSort = {
          index: find,
          ...obj
        }
      } else {
        this.changeSort = {}
      }
    })
  },
  onUnload() {
    uni.$off('changeFooter')
  }
}
</script>
<style lang="scss" scoped>
.market-classify-menu-item {
  min-width: 164rpx;
  height: 64rpx;
  line-height: 64rpx;
  background-color: #f5f5f5;
  border-radius: 40px;
  margin-right: 16rpx;
  font-size: 28rpx;
  font-weight: 400;
  color: #333;
  text-align: center;
  &.active {
    background-color: #d1deff;
    font-weight: 500;
    color: #4378ff;
  }
}
</style>
