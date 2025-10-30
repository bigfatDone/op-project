<template>
  <view>
    <view id="screenBox">
      <sl-search
        v-model="params.keyWord"
        @onClear="getDataList()"
        @onSearch="onSearch"
        @onSelect="onSearch"
        :showAction="true"
        :actionStyle="{
          fontSize: '24rpx',
          color: '#4378ff',
          borderRadius: '32rpx',
          background: '#c6d6ff',
          padding: '12rpx 0'
        }"
      ></sl-search>
    </view>
    <view style="background: #fff; padding: 0 24rpx"><u-tabs :list="tabsList" @click="tabsClick"></u-tabs></view>
    <view id="caseScrollList">
      <sl-b-case-scroll-list
        :loading="loading"
        :dataList="dataList"
        :height="scrollHeight"
        @scrolltolower="reachBottom"
        businessType="product"
        :marketClassify="marketClassify"
      ></sl-b-case-scroll-list>
    </view>
  </view>
</template>

<script>
import { btnCollector, handlePath } from '@/utils/tools'
import CommonMixin from '@/pages-measuring/static/mixins/CommonMixin'
export default {
  mixins: [CommonMixin],
  data() {
    return {
      showPopup: false,
      scrollHeight: 'calc(100vh)',
      loading: 'loadmore',
      params: {
        categoryIds: [],
        keyWord: '',
        orderBy: '',
        desc: true,
        businessId: '',
        pageSize: 20,
        pageNo: 1
      },
      total: 0,
      dataList: [],
      tabsList: []
    }
  },
  computed: {},
  methods: {
    biCollectFn() {
      btnCollector(`sale-tool-good-things-list-click`)
    },
    handlePath(path, size = 512) {
      return handlePath(path, size, true)
    },
    onSearch(e) {
      this.biCollectFn()
      this.params.keyWord = e
      this.getDataList()
    },
    tabsClick(e) {
      this.params.categoryIds = e.id
      this.dataList = []
      this.getDataList()
    },
    async getScrollHeight() {
      const caseScrollList = await this.$u.getRect('#caseScrollList')
      this.scrollHeight = `calc(100vh - ${caseScrollList.top}px)`
    },
    // 获取tabs数据
    async getTabsList(module) {
      const { status, data, message } = await this.$http(
        'measuring/cmsList',
        {
          module,
          pageSize: 10,
          pageNo: 1
        },
        {
          loading: false,
          hasToast: false
        }
      )
      if (!status) {
        this.loading = 'nomore'
        this.$Toast(message || '数据获取失败')
        return
      }
      this.tabsList = (data.children || []).map((item) => {
        if (item.name.indexOf('产品') > -1) {
          const nameArr = item.name.split('-')
          item.id = nameArr[1].split(',')
          item.name = nameArr[0]
        } else {
          item.id = item.id.split(',')
        }
        item.show = true
        return item
      })
      if (this.tabsList.length) {
        this.params.categoryIds = this.tabsList[0]['id']
        this.getDataList()
      }
    },
    // 获取列表数据
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return
      }
      this.params.pageNo = pageNo
      this.params.pageNo === 1 && (this.dataList = [])
      const params = this.$deepClone(this.params)
      this.loading = 'loading'
      const { status, data, message } = await this.$http('material/materialArticlePage', params)
      if (!status) {
        this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
        this.$Toast(message || '数据获取失败')
        return
      }
      const list = (data.records || []).reduce((prev, next) => {
        prev.push({
          ...next,
          title: next.name || '',
          businessType: 'product',
          biType: 'material',
          coverImg: next.url && this.handlePath(next.url)
        })
        return prev
      }, [])
      this.dataList = this.dataList.concat(list)
      this.total = data?.total || 0
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    async init(query) {
      uni.setNavigationBarTitle({
        title: decodeURIComponent(query?.title)
      })
      this.$nextTick(async () => {
        if (query?.collectId) {
          await this.getTabsList(query.collectId)
        }
        await this.getScrollHeight()
      })
    }
  },
  async onLoad(query) {
    this.init(query)
  }
}
</script>

<style lang="scss" scoped>
.search-btn {
  padding: 0 20rpx;
  font-size: 24rpx;
  line-height: 54rpx;
  color: #4378ff;
  border-radius: 100rpx;
  text-align: center;
  background: #c6d6ff;
  padding: 0 20rpx;
}

.popup-close-box {
  width: 100%;
  padding: 0 20rpx;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  height: 100rpx;
  .popup-close {
    display: inline-block;
    padding: 10rpx;
    border-radius: 50rpx;
    background: rgba(0, 0, 0, 0.4);
  }
}
</style>
