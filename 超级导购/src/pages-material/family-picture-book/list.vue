<template>
  <view>
    <view>
      <sl-search v-model="params.keyWord" @onSearch="onSearch" @onSelect="onSearch" placeholder="搜索标题找内容"></sl-search>
    </view>
    <div class="op-bg-fff op-p-x-lg op-p-t-base">
      <u-scroll-list :indicator="false">
        <view
          class="market-classify-menu-item"
          v-for="(item, index) in tabList"
          :key="index"
          :class="{ active: item.val === tabChecked }"
          @click="tabListClick(item)"
        >
          {{ item.name }}
        </view>
      </u-scroll-list>
    </div>
    <view class="package-list-tabs" v-show="tabChecked === 'package-list' && isShowTab">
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
    <view id="caseScrollList">
      <sl-b-case-scroll-list
        v-show="tabChecked !== 'package-list'"
        :loading="loading"
        :dataList="dataList"
        :height="scrollHeight"
        :changeSort="changeSort"
        @scrolltolower="reachBottom"
        :marketClassify="marketClassify"
      ></sl-b-case-scroll-list>
      <view v-show="tabChecked === 'package-list'" class="package-box">
        <PackageList :loading="packageLoading" :dataList="packageList" :height="scrollHeight" @scrolltolower="reachBottom"></PackageList>
      </view>
    </view>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import { handlePath } from '@/utils/tools'

import PackageList from './components/package-list.vue'

export default {
  components: { PackageList },
  data() {
    return {
      loading: 'loadmore',
      scrollHeight: 'calc(100vh)',
      marketClassify: '',
      params: {
        categoryId: '',
        orderBy: 'orderNo',
        desc: true,
        keyWord: '',
        pageNo: 1,
        pageSize: 20
      },
      total: 0,
      dataList: [],
      packageLoading: 'loadmore',
      // 套餐请求参数
      packageParams: {
        searchText: '',
        pageNo: 1,
        pageSize: 10,
        type: 'agent',
        status: 'put_on_shelves',
        searchType: 'mtds_superguide'
      },
      packageTotal: 0,
      // 套餐列表
      packageList: [],
      tabList: [
        {
          name: '套餐',
          val: 'package-list'
        },
        {
          name: '画册',
          val: 50301
        },
        {
          name: '视频',
          val: 50302
        }
      ],
      tabChecked: 'package-list',
      changeSort: {},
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
      ]
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    tabListClick(item) {
      this.tabChecked = item.val
      if (this.tabChecked !== 'package-list') {
        this.params.categoryId = item.val
        this.categoryId = item.val
      }
      this.onSearch()
    },
    handlePath(path, size = 512) {
      return handlePath(path, size, true)
    },
    async getScrollHeight() {
      const caseScrollList = await this.$u.getRect('#caseScrollList')
      this.scrollHeight = `calc(100vh - ${caseScrollList.top}px)`
    },
    reachBottom() {
      if (this.tabChecked === 'package-list') {
        if (this.packageList.length < this.packageTotal) {
          this.getPackageList(this.packageParams.pageNo + 1)
        }
        return
      }
      if (this.dataList.length < this.total) {
        this.getPageList(this.params.pageNo + 1)
      }
    },
    async onSearch() {
      if (this.tabChecked === 'package-list') {
        await this.getPackageList()
        return
      }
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
    changeTabs(item) {
      this.packageParams.type = item.value
      this.getPackageList()
    },
    // packageList
    async getPackageList(pageNo = 1, firstInit = false) {
      if (pageNo === 1) {
        this.packageList = []
      }
      if (this.packageLoading === 'loading') {
        return false
      }
      this.packageLoading = 'loading'
      this.packageParams.pageNo = pageNo
      this.packageParams.searchText = this.params.keyWord
      const { status, data } = await this.$http('pricePackage/getCustomPackageList', this.packageParams, { hasToast: true })
      if (!status) {
        this.packageLoading = 'nomore'
        return
      }
      const list = data.records || []
      this.packageTotal = data?.total || 0
      this.packageList = pageNo === 1 ? list : this.packageList.concat(list)
      this.packageLoading = this.packageList.length < this.packageTotal ? 'loadmore' : 'nomore'
      // 判断商场有本地案例才显示，商场没有本地案例则加载集团案例
      if (firstInit && !list.length && this.packageParams.type === 'agent') {
        this.isShowTab = false
        this.packageParams.type = 'oppein'
        this.getPackageList()
      }
    },
    // 获取发现页所有栏目
    async getCatalogList() {
      this.tabList = []
      try {
        const { status, data, message } = await this.$http('business/getTreeByRootId', {
          id: this.categoryId
        })
        if (!status) {
          this.$Toast(message || '目录获取失败')
          return
        }
        this.tabList = data.children.map((item) => {
          return { name: item.name, val: item.id }
        })
        this.tabListClick(this.tabList[0])
      } catch (error) {
        throw new Error(error)
      }
    },
    async initial(query) {
      if (query.tabChecked === 'package-list') {
        this.tabChecked = query.tabChecked
      }
      if (this.tabChecked === 'package-list') {
        const orgId = this.userInfo?.orgId || ''
        // 集团没有本地套餐
        if (orgId !== '1') {
          this.isShowTab = true
          this.packageParams.type = 'agent'
          await this.getPackageList(1, true)
        }
        if (!this.isShowTab) {
          this.packageParams.type = 'oppein'
          await this.getPackageList()
        }
      } else if (query?.catalogCode) {
        this.params.categoryId = query?.categoryId
        this.categoryId = query?.categoryId
        await this.getCatalogList()
      } else {
        await this.getPageList()
      }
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
  min-width: 148rpx;
  height: 64rpx;
  line-height: 64rpx;
  padding-left: 16rpx;
  padding-right: 16rpx;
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
.package-list-tabs {
  margin-bottom: 12rpx;
  margin-left: 20rpx;
}
.package-box {
  padding: 24rpx 24rpx 0;
}
</style>
