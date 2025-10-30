<template>
  <view class="template-case-wrapper">
    <view id="navBox"><sl-navbar searchType="TEMPLATE_CASE"></sl-navbar></view>
    <view id="scrollRect" class="scrollRect">
      <sl-b-case-scroll-list
        :loading="loading"
        :dataList="dataList"
        :height="scrollHeight"
        @scrolltolower="reachBottom"
        @onScroll="onScroll"
        :businessType="caseType"
        :recommend="recommendData"
      >
        <view id="screenBox">
          <CaseTagScreen
            biType="template-case"
            ref="tagScreenRef"
            @confirm="onConfirm"
            :suspensionControl="suspensionControl"
            :currentBrand="currentBrand"
            :total="total"
            @controlChange="controlChange"
            :navBoxHeight="navBoxHeight + 'px'"
          ></CaseTagScreen>
        </view>
        <template #bottom>
          <HotRecommend ref="HotRecommend" :list="dataList" v-if="loading !== 'loading' && !dataList.length"></HotRecommend>
        </template>
      </sl-b-case-scroll-list>
    </view>
    <FindpageSharePopup :shareData="shareData"></FindpageSharePopup>
  </view>
</template>

<script>
import { btnCollector, getHotCase } from '@/utils/tools'
import CaseTagScreen from './case-tag-screen'
import HotRecommend from '../components/hot-recommend/index.vue'
import FindpageSharePopup from '@/root-components/findpage-share-popup'
export default {
  components: { CaseTagScreen, HotRecommend, FindpageSharePopup },
  data() {
    return {
      suspensionControl: {
        show: false,
        style: ''
      },
      caseType: 'TEMPLATE_CASE',
      // 案例类型tabs下标
      caseTabCurrent: 0,
      tabCurrent: 0,
      loading: 'loadmore',
      scrollOffsetTop: 0,
      params: {
        caseType: 'TEMPLATE_CASE',
        searchType: '',
        title: '',
        caseIds: '',
        tags: [],
        orderBy: 'createTime',
        scope: '',
        marketCode: '',
        desc: true,
        pageNo: 1,
        pageSize: 20
      },
      dataList: [],
      total: 0,
      scrollTopHeight: 0, // 滚动列表距离页面顶部距离
      screenBoxHeight: 0, // 筛选组件高度
      navBoxHeight: 0,
      recommendData: false,
      currentBrand: ''
    }
  },
  computed: {
    scrollHeight() {
      return `calc(100vh - ${this.showSearch ? this.searchBoxHeight : 0}px)`
    },
    shareData() {
      return {
        fromFindpageToModule: 'template-case',
        isOboli: this.currentBrand === 'brand_oboli' ? 'yes' : '',
        isOboni: this.currentBrand === 'brand_oboni' ? 'yes' : ''
      }
    }
  },
  methods: {
    biCollectFn() {
      btnCollector(`sale-tool-template-case-list-click`)
    },
    orderByClick(e) {
      this.params.orderBy = e.type
      this.getDataList()
    },
    async getScrollTop() {
      const scrollRect = await this.$u.getRect('#scrollRect')
      this.scrollTopHeight = scrollRect.top
    },
    async getTagList() {
      this.params.tags = []
      const params = {
        userType: 'B',
        businessType: 'TEMPLATE_CASE'
      }
      const { status, data, message } = await this.$http('case/overallTagList', params)
      if (!status) {
        this.$Toast(message || '标签获取失败')
        return
      }

      await this.$refs.tagScreenRef.getCaseTags(data)
      await this.getScrollTop()
    },
    // 获取列表数据
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      this.params.pageNo = pageNo
      const params = this.$deepClone(this.params)
      params.caseType = this.caseType
      params.scope = ''
      params.searchType = ''
      if (pageNo === 1) {
        this.dataList = []
      }
      this.loading = 'loading'
      const { status, data, message } = await this.$http('case/getCaseListV2', params, {
        loading: pageNo === 1 ? '请求数据中' : false
      })
      if (!status) {
        this.loading = 'nomore'
        this.$Toast(message || '数据获取失败')
        return
      }
      const list = (data.records || []).reduce((prev, next) => {
        prev.push({
          ...next,
          image: next.coverImg,
          businessType: this.caseType,
          searchType: data.recommendData ? '' : this.params.searchType,
          biType: 'template-case'
        })
        return prev
      }, [])
      this.recommendData = data.recommendData
      if (this.params.orderBy !== 'hot') {
        getHotCase(list)
      }
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      if (!this.dataList.length) {
        setTimeout(() => {
          this.$refs.HotRecommend && this.$refs.HotRecommend.initData(this.caseType)
        }, 500)
      }
      this.total = data.total
      if (this.recommendData) {
        this.total = 0
      }
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
    },
    async onScroll({ detail }) {
      if (!this.screenBoxHeight) {
        const screenBox = await this.$u.getRect('#screenBox')
        this.screenBoxHeight = screenBox.height
      }
      if (detail.scrollTop > this.screenBoxHeight) {
        // 有已选标签的时候
        this.suspensionControl.show = true
        this.suspensionControl.style = `top:${this.navBoxHeight}px`
      } else {
        this.suspensionControl.show = false
        this.suspensionControl.style = ''
      }
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    controlChange() {
      this.suspensionControl.show = false
      this.suspensionControl.style = ''
    },
    onConfirm({ caseTags, marketCode, brandSelect, orderBy }) {
      if (marketCode === 'OB-OBL1' || brandSelect === 'brand_oboli') {
        this.currentBrand = 'brand_oboli'
      }
      if (marketCode === 'OP-MM0' || brandSelect === 'brand_oboni') {
        this.currentBrand = 'brand_oboni'
      }
      this.biCollectFn()
      const handleCaseTags = () => {
        return Object.keys(caseTags).reduce((prev, next) => {
          if (caseTags[next].length) {
            caseTags[next].forEach((item) => {
              prev.push({
                typeCode: next,
                code: item
              })
            })
          }
          return prev
        }, [])
      }
      this.params.tags = handleCaseTags()
      this.params.marketCode = marketCode
      this.params.orderBy = orderBy
      if (!this.params.caseType) {
        this.params.caseType = this.caseType
      }
      this.getDataList()
    }
  },
  async onLoad(query) {
    this.$nextTick(() => {
      this.$refs.tagScreenRef && this.$refs.tagScreenRef.handleComposeDeleteAll(false)
    })
    this.currentBrand = query?.brand
    const fromPage = query?.from || ''
    // 不是从产品列表-定制系列进入 清空tags
    if (fromPage !== 'goods-thing') {
      this.$storage.setItem('goods-thing-case-tags', [])
    }
    await this.getTagList()
    if (query?.from === 'findpage' && query?.toId) {
      this.$jumpTo({
        name: 'case-info',
        params: {
          biType: 'template-case',
          businessType: 'TEMPLATE_CASE',
          caseId: query.toId,
          marketClassify: query?.marketClassify || ''
        }
      })
    }
    if (!this.navBoxHeight) {
      const navBox = await this.$u.getRect('#navBox')
      this.navBoxHeight = navBox.height
    }
  }
}
</script>

<style lang="scss" scoped>
.template-case-wrapper {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  .scrollRect {
    flex: 1;
  }
}
</style>
