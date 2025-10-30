<template>
  <view class="pages-material__home">
    <view style="height: 100vh; background-color: #fff" class="op-flex op-flex-xy-center" v-if="isFirstLoad">
      <u-loadmore status="loading" loading-text="努力加载中" bgColor="transparent" />
    </view>
    <McsMenuCard ref="McsMenuCardRef" :categoryId="categoryId" @confirm="onConfirm">
      <view slot="head">
        <sl-navbar searchType="MATERIAL"></sl-navbar>
      </view>
      <view slot="content-right" class="op-height-100">
        <scroll-view
          scroll-y="true"
          :scroll-top="scrollTop"
          :scroll-with-animation="true"
          :scroll-anchoring="true"
          @scrolltolower="reachBottom"
          class="op-flex-1 op-bg-fff op-height-100"
        >
          <view class="op-p-x-20">
            <view v-for="(item, index) in materialArticleList" :key="index">
              <CaseItem :marketClassify="marketClassify" :item="item"></CaseItem>
            </view>
            <view class="op-p-b-10">
              <u-loadmore
                v-if="loading === 'loading' || (loading !== 'loading' && materialArticleList.length)"
                :status="loading"
                loading-text="努力加载中"
                loadmore-text="轻轻上拉"
                nomore-text="我是有底线的"
                bgColor="transparent"
              />
            </view>
            <u-empty
              v-if="(!materialArticleList || !materialArticleList.length) && loading !== 'loading'"
              mode="list"
              text="暂无数据"
              icon="https://mtdsosscdn.oppein.com/empty/list.png"
            ></u-empty>
          </view>
        </scroll-view>
      </view>
    </McsMenuCard>
    <FindpageSharePopup :shareData="shareData"></FindpageSharePopup>
  </view>
</template>
<script>
import { handlePath, getFlexPerchLength } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import env from '@/utils/env'

import McsMenuCard from '@/root-components/mcs-menu-card'
import CaseItem from '@/components/business/case-scroll-list/item.vue'
import FindpageSharePopup from '@/root-components/findpage-share-popup'

// mcs - 目录 - 超级导购 - 装修话题
const catalogIdConfig = {
  UAT: '986683976629059585',
  PRO: '986683976629059585'
}

export default {
  components: { McsMenuCard, CaseItem, FindpageSharePopup },
  data() {
    return {
      // 是否第一次加载
      // 组件为异步加载，判断是否第一次加载，显示加载状态
      isFirstLoad: true,
      // 默认占位图
      DEFAULT_NO_DATA_IMAGE: DEFAULT_NO_DATA_IMAGE,
      // 加载状态
      loading: 'loading',
      categoryId: catalogIdConfig[env.nodeEnvType],
      params: {
        pageNo: 1,
        pageSize: 10,
        categoryId: ''
      },
      total: 0,
      onConfirmData: {},
      scrollTop: 0,
      // 列表数据
      materialArticleList: [],
      currentBrand: ''
    }
  },
  computed: {
    marketClassify() {
      let marketClassify = ''
      if (this.currentBrand === 'brand_oboli') {
        marketClassify = 'ouboli'
      } else if (this.currentBrand === 'brand_oboni') {
        marketClassify = 'ouboni'
      }
      return marketClassify
    },
    shareData() {
      return {
        fromFindpageToModule: 'material-home',
        isOboli: this.currentBrand === 'brand_oboli' ? 'yes' : '',
        isOboni: this.currentBrand === 'brand_oboni' ? 'yes' : ''
      }
    }
  },
  methods: {
    getFlexPerchLength,
    handlePath(path, size = 512) {
      return handlePath(path, size, true)
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.materialArticleList.length < this.total) {
        this.getMaterialArticlePage(this.params.pageNo + 1)
      }
    },
    goToPage(item = null) {
      this.$jumpTo({
        name: 'mcs-article-detail',
        params: {
          articleId: item.id,
          categoryId: item.categoryId,
          businessType: item.businessType
        }
      })
    },
    // 根据品类id获取文章内容
    async getMaterialArticlePage(pageNo = 1) {
      this.isFirstLoad = false
      this.params.pageNo = pageNo
      if (pageNo === 1) {
        // scrollTop的值不变化 滚动组件不会滚动到顶 加个随机数就行了
        this.scrollTop = 0 + Math.random()
        this.materialArticleList = []
      }
      if (!this.params.categoryId) {
        this.materialArticleList = []
        console.error('文章内容id不存在')
        return
      }
      try {
        this.loading = 'loading'
        const { status, data, message } = await this.$http('material/materialArticlePage', this.params, { hasToast: false })
        if (!status) {
          this.loading = this.materialArticleList.length < this.total ? 'loadmore' : 'nomore'
          this.$Toast(message || '数据获取失败')
          return
        }

        const list = (data.records || []).reduce((prev, next) => {
          prev.push({
            ...next,
            title: next.name || '',
            coverImg: next.url && this.handlePath(next.url)
          })
          return prev
        }, [])
        this.total = data?.total || 0
        this.materialArticleList = pageNo === 1 ? list : this.materialArticleList.concat(list)
        this.loading = this.materialArticleList.length < this.total ? 'loadmore' : 'nomore'
      } catch (error) {
        console.error('getMaterialArticlePage', error)
      }
    },
    // 权限菜单组件回调
    onConfirm({ data }) {
      // 配置在目录上的拓展数据 例如：{"includes":["oppein"],"brand":"brand_oppein","showLevel2":true}
      // brand：当前目录所属品牌
      // 第一层目录的拓展数据
      const marketClassifyExpandInfo = data?.marketClassifyExpandInfo || {}
      this.currentBrand = marketClassifyExpandInfo.brand
      this.onConfirmData = data
      this.params.categoryId = data?.id
      this.getMaterialArticlePage(1)
    }
  },
  // 下拉刷新
  async onPullDownRefresh() {
    await this.getMaterialArticlePage(1)
    uni.stopPullDownRefresh()
  },
  onUnload() {
    uni.$off('changeFooter')
  },
  onShow() {
    uni.hideTabBar({ animation: false })
  },
  onLoad(query) {
    this.currentBrand = query?.brand
    uni.$on('changeFooter', (obj) => {
      const find = this.materialArticleList.findIndex((e) => e.id === obj.id)
      if (find !== undefined && find !== -1) {
        this.$set(this.materialArticleList[find], 'praiseNum', obj.praiseNum)
        this.$set(this.materialArticleList[find], 'collectNum', obj.collectNum)
        this.$set(this.materialArticleList[find], 'viewNum', obj.viewNum)
      }
    })
  }
}
</script>

<style lang="scss" scoped>
/deep/ .u-scroll-list {
  padding: 0 !important;
}
</style>
