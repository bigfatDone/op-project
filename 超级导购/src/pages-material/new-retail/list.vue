<template>
  <view class="op-height-100vh">
    <view>
      <sl-search v-model="params.keyWord" @onSearch="onSearch" @onSelect="onSearch" placeholder="搜索标题找内容"></sl-search>
    </view>
    <div class="op-bg-fff op-p-x-lg op-p-t-base">
      <sl-u-tabs
        :list="tabList"
        lineWidth="20"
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
        @change="tabListClick"
        :scrollable="false"
      ></sl-u-tabs>
    </div>
    <view class="tabsList" v-if="tabsList.length && tabChecked === 'duanshipinsucai'">
      <sl-u-tabs
        :list="tabsList"
        lineWidth="0"
        :activeStyle="{
          color: '#4378ff',
          fontWeight: '600',
          backgroundColor: '#d1deff',
          fontSize: '14px !important',
          padding: '8px 12px',
          borderRadius: '28px'
        }"
        :inactiveStyle="{
          color: '#333',
          fontWeight: '400',
          backgroundColor: '#fff',
          fontSize: '14px !important',
          padding: '8px 12px',
          borderRadius: '28px'
        }"
        itemStyle="height: 94rpx;padding: 0 10px 0 0"
        @change="changeTabs"
      ></sl-u-tabs>
    </view>
    <view id="caseScrollList" v-if="tabChecked === 'duanshipinsucai'">
      <sl-b-case-scroll-list
        :loading="loading"
        :dataList="dataList"
        :height="scrollHeight"
        :changeSort="changeSort"
        @scrolltolower="reachBottom"
      ></sl-b-case-scroll-list>
    </view>
    <view class="op-p-lg content" v-if="tabChecked !== 'duanshipinsucai' && jumpPageObj.url">
      <view class="img" @click="jumpPage">
        <sl-image-custom width="100%" :src="jumpPageObj.url" mode="widthFix"></sl-image-custom>
      </view>
      <!-- <view class="img" @click="jumpPage" v-for="(tabs, index) in tabsList" :key="index">
        <sl-image-custom width="100%" :src="tabs.picture" mode="widthFix"></sl-image-custom>
      </view> -->
    </view>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import { handlePath, isJSON } from '@/utils/tools'
import env from '@/utils/env'
export default {
  data() {
    return {
      loading: 'loadmore',
      scrollHeight: 'calc(100vh)',
      params: {
        categoryId: '',
        desc: true,
        keyWord: '',
        orderBy: '',
        pageNo: 1,
        pageSize: 20
      },
      total: 0,
      dataList: [],
      tabList: [],
      tabChecked: '',
      changeSort: {},
      tabsList: [],
      shareToDownload: false,
      jumpPageObj: {}
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    tabListClick(item) {
      this.tabChecked = item.mark
      this.tabsList = item.children || []
      if (this.tabChecked === 'duanshipinsucai') {
        this.params.categoryId = this.tabsList.length ? this.tabsList[0].id : ''
        this.shareToDownload = this.tabsList.length
          ? this.tabsList[0].expandInfoJson && this.tabsList[0].expandInfoJson?.shareToDownload === 'yes'
          : ''
        this.onSearch()
      } else {
        this.jumpPageObj = item
      }
    },
    handlePath(path, size = 512) {
      return handlePath(path, size)
    },
    async getScrollHeight() {
      const caseScrollList = await this.$u.getRect('#caseScrollList')
      this.scrollHeight = `calc(100vh - ${caseScrollList.top}px)`
    },
    reachBottom() {
      if (this.tabChecked !== 'duanshipinsucai') {
        return
      }
      if (this.dataList.length < this.total) {
        this.getPageList(this.params.pageNo + 1)
      }
    },
    async onSearch() {
      if (this.tabChecked !== 'duanshipinsucai') {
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
          biType: 'material',
          shareToDownload: this.shareToDownload
        })
        return prev
      }, [])
      this.total = data?.total || 0
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
      this.update()
    },
    changeTabs(item) {
      this.params.categoryId = item.id
      this.shareToDownload = item.expandInfoJson?.shareToDownload === 'yes'
      this.getPageList()
    },
    // 获取新零售专区目录结构
    async getCatalogList() {
      const catalogId = {
        UAT: '1008789820480970754',
        PRO: '1011243326312423426'
      }
      const { status, data, message } = await this.$http(
        'business/getTreeByRootId',
        {
          id: catalogId[env.nodeEnvType]
        },
        { loading: '正在加载目录' }
      )
      if (!status) {
        this.$Toast(message || '目录获取失败')
        return
      }
      this.tabList =
        data?.children.map((item) => {
          const _expandInfo = isJSON(item?.expandInfo) ? JSON.parse(item?.expandInfo || '{}') : {}
          return {
            name: item.name,
            val: item.id,
            url: item.picture,
            mark: item.mark,
            expandInfoJson: _expandInfo,
            children: (item.children || []).reduce((prev, next) => {
              const _expandInfo = isJSON(next?.expandInfo) ? JSON.parse(next?.expandInfo || '{}') : {}
              prev.push({
                ...next,
                expandInfoJson: _expandInfo
              })
              return prev
            }, [])
          }
        }) || []
      this.tabListClick(this.tabList[0])
    },
    update() {
      this.$nextTick(async () => {
        if (this.$refs.opWaterfallRef) {
          this.$refs.opWaterfallRef.update()
        }
      })
    },
    jumpPage() {
      let expandInfoJson = this.jumpPageObj?.expandInfoJson
      if (expandInfoJson?.jumpType === 'h5') {
        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(expandInfoJson?.jumpUrl),
            title: expandInfoJson?.title
          }
        })
      }
      // else {
      // }
    }
  },
  onLoad(query) {
    query?.title &&
      uni.setNavigationBarTitle({
        title: query.title
      })
    this.$nextTick(async () => {
      await this.getScrollHeight()
    })
    this.getCatalogList()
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
.img {
  border-radius: 20rpx;
  overflow: hidden;
  margin-bottom: 20rpx;
}
.content {
  height: calc(100% - 280rpx);
  overflow: auto;
}
</style>
