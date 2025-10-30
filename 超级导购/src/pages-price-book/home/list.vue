<template>
  <sl-scroll-page
    :list="dataList"
    :total="total"
    @reachBottom="reachBottom"
    :loading="loadStatus"
    ref="opScrollList"
    :customStyle="scrollStyle"
    emptyText="暂无相关的价格信息"
  >
    <view slot="head">
      <sl-search @onSearch="handleSearch" v-model="params.keyword" placeholder="索引码/元件名称/工艺编码">
        <template #right>
          <div class="op-flex">
            <div class="icon-btn op-flex op-flex-xy-center op-m-l-sm" @click="openFilterPanel">
              <sl-icon name="shaixuan" size="40rpx"></sl-icon>
            </div>
          </div>
        </template>
      </sl-search>
    </view>
    <template #content>
      <Item v-for="item in dataList" :key="item.id" :item="item"></Item>
    </template>
    <template #foot>
      <FilterPanel ref="FilterPanel" v-model="params" :scopeList="scopeList" @confirm="getDataList()"></FilterPanel>
    </template>
  </sl-scroll-page>
</template>

<script>
import { mapGetters } from 'vuex'
import Item from '../components/item.vue'
import FilterPanel from '../components/filter-panel.vue'
export default {
  components: {
    Item,
    FilterPanel
  },
  data() {
    return {
      scrollStyle: {},
      total: 0,
      loadStatus: '',
      dataList: [],
      scopeList: [],

      params: {
        pageNo: 1,
        pageSize: 10,
        keyword: '',
        channel: '', //产品渠道
        length: '', //长度|高度
        itemNum: '', //索引码
        catalogId: '', //目录ID
        name: '', //名称
        width: '', //宽度
        category: '', //品类
        brand: '', //品牌
        materialSalesCode: '', //材料|五金销售码
        technologyCode: '', //工艺编码
        height: '' //深度|厚度
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo', 'environmentInfo'])
  },
  methods: {
    // 输入框搜索 change
    handleSearch(val) {
      this.params.keyword = val || ''
      this.loadStatus = 'loadmore'
      this.dataList = []
      this.getDataList()
    },
    openFilterPanel() {
      const panel = this.$refs.FilterPanel
      panel.open()
    },

    async getDataList(pageNo = 1) {
      if (this.loadStatus === 'loading') {
        return false
      }
      this.params.pageNo = pageNo
      pageNo === 1 && (this.dataList = [])
      this.loadStatus = 'loading'

      const { status, data } = await this.$http('priceBook/getSelectElementPage', this.params)
      if (!status) {
        this.loadStatus = 'error'
        return false
      }
      console.log(data)
      this.loadStatus = 'success'
      this.total = data.total
      const list = data.records
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    async initStart() {
      this.loadStatus = 'loadmore'
      this.dataList = []
      await this.getDataList()
      const scrollList = this.$refs.opScrollList
      scrollList.initScroll()
    }
  },
  // 下拉刷新触发对应组件的刷新事件
  onPullDownRefresh() {
    this.loadStatus = 'loadmore'
    this.dataList = []
    this.getDataList().finally(() => {
      uni.stopPullDownRefresh()
    })
  },
  async onLoad(query) {
    console.log(query)
    this.params.brand = query?.brand || ''
    this.params.category = query?.category || ''
    this.params.channel = query?.channel || ''
    this.params.keyword = query?.keyword || ''
    this.params.catalogId = query?.catalogId || ''
    // params: {
    //     pageNo: 1,
    //     pageSize: 10,
    //     channel: '', //产品渠道
    //     length: '', //长度|高度
    //     itemNum: '', //索引码
    //     catalogId: '', //目录ID
    //     name: '', //名称
    //     width: '', //宽度
    //     category: '', //品类
    //     brand: '', //品牌
    //     materialSalesCode: '', //材料|五金销售码
    //     technologyCode: '', //工艺编码
    //     height: '' //深度|厚度
    //   }
    this.initStart()
  }
}
</script>
