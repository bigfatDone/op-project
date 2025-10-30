<template>
  <view class="op-height-100vh op-flex-column">
    <sl-navbar searchType="DESIGN_CASE"></sl-navbar>
    <div class="search-box op-bg-fff">
      <SelectCitySearch ref="SelectCitySearchRef" @regionChange="confirmCityData" @onSearch="handleSearch"></SelectCitySearch>
    </div>

    <div id="list-box" class="op-flex-1">
      <sl-b-case-scroll-list
        :loading="loading"
        :dataList="dataList"
        :height="scrollHeight"
        @scrolltolower="reachBottom"
      ></sl-b-case-scroll-list>
    </div>
  </view>
</template>
<script>
import SelectCitySearch from './components/select-city-search.vue'
export default {
  components: {
    SelectCitySearch
  },
  data() {
    return {
      toggle: false,
      loading: 'loadmore',
      params: {
        region: '',
        caseType: 'LOCAL_CASE',
        searchType: '',
        title: '',
        likeTitle: '',
        caseIds: '',
        orderBy: 'lastUpdateTime',
        desc: true,
        scope: 'all',
        pageNo: 1,
        pageSize: 20,
        activityIds: '',
        upShelf: 'ONLINE',
        isActivity: true // 是否是设计大赛案例
      },
      dataList: [],
      total: 0,
      scrollHeight: '0'
    }
  },
  methods: {
    showSelectCity() {
      this.$refs.SelectCityRef.show()
    },
    // 选择省市区回调
    async confirmCityData(data) {
      this.params.region = (data && data.id) || ''
      this.getCaseList()
    },
    handleSearch(text) {
      this.params.likeTitle = text
      this.getCaseList()
    },
    async getCaseList(pageNo = 1) {
      this.params.pageNo = pageNo
      pageNo === 1 && (this.dataList = [])
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      const { status, data, message } = await this.$http('case/getCaseListV2', this.params)
      if (!status) {
        this.loading = 'nomore'
        this.$Toast(message || '数据获取失败')
        return
      }
      const list = (data.records || []).map((x) => ({
        ...x,
        image: x.coverImg
      }))
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getCaseList(this.params.pageNo + 1)
      }
    }
  },
  async onLoad(query) {
    const listBox = await this.$u.getRect('#list-box')
    this.scrollHeight = listBox.height + 'px'
    this.params.region = query.region
    this.$refs.SelectCitySearchRef.initValue(this.params.region)
    this.getCaseList()
  }
}
</script>
<style lang="scss" scoped>
.search-box {
  padding: 16rpx 24rpx;
}
</style>
