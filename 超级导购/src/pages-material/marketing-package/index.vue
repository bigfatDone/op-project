<template>
  <view>
    <sl-search v-model="packageParams.searchText" @onSearch="onSearch" @onSelect="onSearch" placeholder="搜索套餐名称"></sl-search>
    <view class="package-list-tabs" v-if="isShowTab">
      <sl-u-tabs
        :list="tabsList"
        lineWidth="40"
        line-height="2"
        lineColor="#4378ff"
        :activeStyle="{
          color: '#4378ff',
          fontWeight: '600'
        }"
        :inactiveStyle="{
          color: '#333',
          fontWeight: '400'
        }"
        itemStyle="height: 94rpx;"
        @change="changeTabs"
      ></sl-u-tabs>
    </view>
    <view class="package-list-tags" v-if="tagsList.length">
      <u-scroll-list :indicator="false">
        <view
          class="market-classify-menu-item"
          v-for="(item, index) in tagsList"
          :key="index"
          :class="{ active: index === tagsChecked }"
          @click="changeTags(item, index)"
        >
          {{ item.name }}
        </view>
      </u-scroll-list>
    </view>
    <view id="caseScrollList">
      <PackageList
        :loading="loading"
        :dataList="packageList"
        :height="scrollHeight"
        :imgRadius="0"
        @scrolltolower="reachBottom"
      ></PackageList>
    </view>
  </view>
</template>
<script>
import PackageList from '../family-picture-book/components/package-list.vue'
import { mapGetters } from 'vuex'
export default {
  components: { PackageList },
  data() {
    return {
      loading: 'loadmore',
      scrollHeight: 'calc(100vh)',
      packageParams: {
        searchText: '',
        pageNo: 1,
        pageSize: 10,
        type: 'agent',
        status: 'put_on_shelves',
        searchType: 'mtds_superguide',
        tags: [] // 分类标签
      },
      packageList: [],
      packageTotal: 0,
      isShowTab: false,
      tabsList: [
        {
          name: '本地套餐',
          value: 'agent'
        },
        {
          name: '集团套餐',
          value: 'oppein'
        }
      ],
      tagsList: [],
      tagsChecked: 0
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    async getPackageList(pageNo = 1, firstInit = false) {
      if (pageNo === 1) {
        this.packageList = []
      }
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      this.packageParams.pageNo = pageNo
      const { status, data } = await this.$http('pricePackage/getCustomPackageList', this.packageParams, { hasToast: true })
      if (!status) {
        this.loading = 'nomore'
        return
      }
      const list = data.records || []
      this.packageTotal = data?.total || 0
      this.packageList = pageNo === 1 ? list : this.packageList.concat(list)
      this.loading = this.packageList.length < this.packageTotal ? 'loadmore' : 'nomore'
      // 判断商场有本地案例才显示，商场没有本地案例则加载集团案例
      if (firstInit && !list.length && this.packageParams.type === 'agent') {
        this.isShowTab = false
        this.packageParams.type = 'oppein'
        this.getPackageList()
      }
    },
    onSearch() {
      this.getPackageList()
    },
    reachBottom() {
      if (this.packageList.length < this.packageTotal) {
        this.getPackageList(this.packageParams.pageNo + 1)
      }
    },
    changeTabs(item) {
      this.tagsChecked = 0
      this.packageParams.tags = []
      this.packageParams.type = item.value
      this.getPackageList()
    },
    changeTags(item, index) {
      this.tagsChecked = index
      this.packageParams.tags = item.value ? [item.value] : []
      this.getPackageList()
    },
    async getTags() {
      const { status, data } = await this.$http('business/selectLabelGroupInfo', {
        groupCode: 'ZYYXTCFLZ'
      })

      if (!status) {
        return
      }
      this.tagsList = data.labelList.map((item) => {
        return {
          name: item.labelName,
          value: item.labelCode
        }
      })
      this.tagsList.length && (this.packageParams.tags = [this.tagsList[0].value])
      // this.tagsList.unshift({
      //   name: '全部',
      //   value: ''
      // })
    },
    async initData() {
      const orgId = this.userInfo?.orgId || ''
      if (orgId !== '1') {
        this.isShowTab = true
      }
      this.packageParams.type = orgId === '1' ? 'oppein' : 'agent'
      await this.getPackageList(1, true)
      this.getScrollHeight()
    },
    async getScrollHeight() {
      const caseScrollList = await this.$u.getRect('#caseScrollList')
      this.scrollHeight = `calc(100vh - ${caseScrollList.top}px)`
    }
  },

  // 下拉刷新触发对应组件的刷新事件
  onPullDownRefresh() {
    this.loading = ''
    this.dataList = []
    this.getArticleDetailPage().finally(() => {
      uni.stopPullDownRefresh()
    })
  },
  async onLoad(query) {
    await this.getTags()
    await this.initData()
  }
}
</script>
<style lang="scss" scoped>
.package-list-tabs {
  margin-top: -24rpx;
  margin-bottom: 24rpx;
}
#caseScrollList {
  padding: 0 24rpx;
}
.market-classify-menu-item {
  min-width: 150rpx;
  height: 64rpx;
  line-height: 64rpx;
  padding: 0 10rpx;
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
.package-list-tags {
  padding: 0 24rpx 10rpx;
}
</style>
