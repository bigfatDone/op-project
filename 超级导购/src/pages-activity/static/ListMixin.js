export default {
  data() {
    return {
      list: [],
      pageNo: 1,
      pageSize: 10,
      loading: 'loading',
      total: 0
    }
  },
  methods: {
    setListData(data) {
      this.loading = this.list.length === data.total ? 'nomore' : 'loadmore'
      this.total = data.total
    },
    async refresh() {
      this.list = []
      this.pageNo = 1
      await this.getList()
    }
  },
  // 下拉刷新
  async onPullDownRefresh() {
    await this.refresh()
    uni.stopPullDownRefresh()
  },
  // 上推加载
  async onReachBottom() {
    if (this.loading === 'nomore') {
      return
    }
    this.pageNo++
    await this.getList()
  }
}
