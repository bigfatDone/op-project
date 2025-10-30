<template>
  <view>
    <view id="screenBox">
      <sl-navbar searchType="PRODUCT"></sl-navbar>
    </view>
    <view v-if="thirdCategoryList.length">
      <MarketClassifyMenu :data="thirdCategoryList" :current="currentThirdCategory" @onClick="clickThirdCategory"></MarketClassifyMenu>
    </view>
    <view id="caseScrollList">
      <sl-b-case-scroll-list
        :loading="loading"
        :dataList="dataList"
        :height="scrollHeight"
        :showProductPrice="showProductPrice"
        :catalogPath="catalogPath"
        @scrolltolower="reachBottom"
        businessType="'product'"
        :marketClassify="marketClassify"
      >
        <template #bottom>
          <MaterialMore
            ref="HotRecommend"
            v-if="loading && loading !== 'loading' && dataList.length < 10"
            :categoryId="recommendCategoryId"
            :categoryIdDisabled="params.categoryId"
            :materialExist="true"
            :list="dataList"
            title="猜你喜欢"
          ></MaterialMore>
        </template>
      </sl-b-case-scroll-list>
    </view>
    <FindpageSharePopup
      :shareData="shareData"
      :priceIcon="priceIcon"
      :showPriceIcon="isShowPriceButton"
      @price-handle="handlePriceShow"
    ></FindpageSharePopup>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { objectToStyle } from '@/utils/tools'
import { btnCollector } from '@/utils/tools'
import { Confirm } from '@/utils/dialog'

import MarketClassifyMenu from '@/pages-material/components/menu-permission-card/market-classify-menu.vue'
import FindpageSharePopup from '@/root-components/findpage-share-popup'
import MaterialMore from '@/root-components/material-more'

export default {
  components: { MarketClassifyMenu, FindpageSharePopup, MaterialMore },
  data() {
    return {
      scrollHeight: 'calc(100vh)',
      priceIcon: 'xianshijiage',
      catalogPath: '',
      showProductPrice: true,
      loading: '',
      total: 0,
      dataList: [],
      params: {
        categoryId: '',
        keyWord: '',
        orderBy: '',
        desc: true,
        pageSize: 10,
        pageNo: 1
      },
      tabList: [
        { name: '默认', orderBy: '' },
        { name: '浏览量', orderBy: 'view', iconSize: '18rpx', desc: true },
        { name: '收藏量', orderBy: 'collect', iconSize: '18rpx', desc: true }
      ],
      marketClassify: '',
      currentThirdCategory: 0,
      recommendCategoryId: null,
      thirdCategoryList: [],
      pageQuery: {}
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    transtionStyle() {
      return objectToStyle({
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 10002,
        width: '100%',
        height: '100%'
      })
    },
    isGroup() {
      return this.userInfo?.orgId === '1'
    },
    isShowPriceButton() {
      // if (this.marketClassify === 'ouboni') {
      //   return false
      // }
      if (this.userInfo?.orgId === '1') {
        return true
      }
      if (this.userInfo?.account === 'admin') {
        return true
      }
      const roleList = this.userInfo?.roleList.map((item) => item.code)
      return roleList.includes('marketAdmin') || roleList.includes('MTDS_XSPDDJR')
    },
    shareData() {
      return {
        fromFindpageToModule: 'good-things-two-list',
        pathOboli: 'pages/ouboli/caseInfoPlugin/good-things/list',
        title: this.pageQuery.title,
        keepTitle: true,
        recommendCategoryId: this.pageQuery.recommendCategoryId,
        categoryId: this.pageQuery.categoryId
      }
    }
  },
  methods: {
    biCollectFn() {
      btnCollector(`sale-tool-good-things-list-click`)
    },
    async getScrollHeight() {
      const caseScrollList = await this.$u.getRect('#caseScrollList')
      this.scrollHeight = `calc(100vh - ${caseScrollList.top}px)`
    },
    changeTab(item, index) {
      this.biCollectFn()
      if (item.orderBy) {
        if (this.params.orderBy !== item.orderBy) {
          this.params.orderBy = item.orderBy
          this.params.desc = true
          this.tabList.forEach((tab) => {
            tab.desc = true
          })
        } else {
          this.params.desc = !item.desc
          this.tabList[index]['desc'] = !this.tabList[index]['desc']
        }
      } else {
        this.params.orderBy = ''
        this.params.desc = true
      }
      this.getDataList()
    },
    // 获取列表数据
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      this.params.pageNo = pageNo
      if (pageNo === 1) {
        this.dataList = []
      }
      this.loading = 'loading'
      // this.isNewSource ? 'material/getArticleDetailPage'
      const apiUrl = 'material/materialArticlePage'
      const { status, data, message } = await this.$http(apiUrl, this.params, {
        loading: pageNo === 1 ? '请求数据中' : false
      })
      if (!status) {
        this.loading = 'nomore'
        this.$Toast(message || '数据获取失败')
        return
      }
      const records = data?.records
      const list = records.reduce((prev, next) => {
        prev.push({
          ...next,
          title: next.name,
          businessType: 'product',
          biType: this.articleInfo?.businessType,
          marketClassify: this.marketClassify,
          sidebarId: this.sidebarId
        })
        return prev
      }, [])
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total || 0
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
      // 毅征说返回的总条数和列表总条数对不上，是因为去重的原因
      if (!data.records.length && this.dataList.length < this.total) {
        this.loading = 'nomore'
      }
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    clickThirdCategory({ item, index }) {
      if (this.currentThirdCategory !== index) {
        this.currentThirdCategory = index
        this.params.categoryId = item.id
        this.getDataList()
      }
    },
    async init(query) {
      this.marketClassify = query?.marketClassify
      this.params.categoryId = query.categoryId || ''
      const thirdCategory = uni.getStorageSync('goodThingsThirdCategory')
      this.params.tags = thirdCategory.tagCOS || []
      const list = (thirdCategory?.children || []).filter((x) => !!x.name)
      if (list && list.length) {
        this.thirdCategoryList = [{ id: thirdCategory.id, name: '全部' }, ...list]
      } else {
        this.thirdCategoryList = []
      }
      uni.setNavigationBarTitle({
        title: query.title || decodeURIComponent(thirdCategory.name)
      })
      this.$nextTick(async () => {
        await this.queryPriceConfig()
        await this.getScrollHeight()
        await this.getDataList()
      })
    },
    async queryPriceConfig() {
      const { status, data } = await this.$http('material/priceConfig', { userId: this.userInfo?.id, key: 'showProductPrice' })
      if (!status) {
        return
      }
      if (data === false) {
        this.priceIcon = 'yincangjiage'
        this.showProductPrice = false
      }
    },
    handlePriceShow() {
      const handleTips = (txt, icon) => {
        Confirm({
          title: '温馨提示',
          content: txt,
          showCancel: true,
          complete: async (res) => {
            if (res.confirm) {
              const { status } = await this.$http('material/savePriceConfig', { showProductPrice: !this.showProductPrice })
              if (!status) {
                return
              }
              this.showProductPrice = !this.showProductPrice
              this.priceIcon = icon
              await this.getDataList()
            }
          }
        })
      }

      if (this.showProductPrice) {
        if (this.isGroup) {
          handleTips('关闭后，本账号及转发出去链接/海报，客户打开该模块配套产品所有价格都不显示。', 'yincangjiage')
          return
        }
        handleTips('关闭后，本商场所有员工/客户该模块配套产品所有价格不显示。', 'yincangjiage')
      } else {
        if (this.isGroup) {
          handleTips('开启后，本账号及转发出去链接/海报，客户打开该模块配套产品所有价格都会显示。', 'xianshijiage')
          return
        }
        handleTips('开启后，本商场所有员工/客户该模块配套产品价格将显示。', 'xianshijiage')
      }
    }
  },
  async onLoad(query) {
    this.pageQuery = query
    this.recommendCategoryId = query.recommendCategoryId || null
    this.isNewSource = query.isNewSource || false
    this.catalogPath = query?.catalogPath || ''
    this.init(query)
    if (query?.from === 'findpage' && query?.toId) {
      this.$jumpTo({
        name: 'mcs-article-detail',
        params: {
          biType: 'good-things',
          businessType: 'product',
          categoryId: query.categoryId,
          articleId: query.toId,
          marketClassify: query?.marketClassify || ''
        }
      })
    }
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
