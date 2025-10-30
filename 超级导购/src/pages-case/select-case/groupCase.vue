<template>
  <view>
    <!-- <view id="navBox"><sl-navbar searchType="DESIGN_CASE"></sl-navbar></view> -->
    <view id="scrollRect">
      <sl-b-case-scroll-list
        :loading="loading"
        :dataList="dataList"
        :height="scrollHeight"
        @scrolltolower="reachBottom"
        @onScroll="onScroll"
        :businessType="caseType"
        :recommend="recommendData"
        :selectedList="selectedList"
        @select="onSelect"
      >
        <view id="screenBox" class="screenBox">
          <CaseTagScreen
            biType="group-case"
            ref="tagScreenRef"
            @confirm="onConfirm"
            :suspensionControl="suspensionControl"
            :currentBrand="currentBrand"
            :total="total"
            @controlChange="controlChange"
            :navBoxHeight="navBoxHeight + 'px'"
            showSelectCount
            :selectCount="selectedList.length"
          ></CaseTagScreen>
        </view>
        <template #bottom>
          <HotRecommend ref="HotRecommend" :list="dataList" v-if="loading !== 'loading' && !dataList.length"></HotRecommend>
        </template>
      </sl-b-case-scroll-list>
    </view>
  </view>
</template>

<script>
import { mapActions } from 'vuex'
import { btnCollector, getHotCase } from '@/utils/tools'
import CaseTagScreen from '@/pages-case/group-case/case-tag-screen'
import { ACCESS_TOKEN } from '@/utils/_var'
import HotRecommend from '@/pages-case/components/hot-recommend/index.vue'
export default {
  components: { CaseTagScreen, HotRecommend },
  props: {
    headHeight: {
      type: [String, Number],
      default: ''
    },
    selectedList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      suspensionControl: {
        show: false,
        style: ''
      },
      caseType: 'DESIGN_CASE',
      // 案例类型tabs下标
      caseTabCurrent: 0,
      tabCurrent: 0,
      loading: 'loadmore',
      scrollOffsetTop: 0,
      params: {
        caseType: 'DESIGN_CASE',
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
      recommendData: false,
      currentBrand: '',
      navBoxHeight: 0
    }
  },
  computed: {
    scrollHeight() {
      return `calc(100vh - ${this.showSearch ? this.searchBoxHeight : 0}px)`
    }
  },
  methods: {
    biCollectFn() {
      btnCollector(`sale-tool-template-case-list-click`)
    },
    ...mapActions(['userInfoInit']),
    orderByClick(e) {
      this.params.orderBy = e.type
      this.getDataList()
    },
    controlChange() {
      this.suspensionControl.show = false
      this.suspensionControl.style = ''
    },
    async getScrollTop() {
      const scrollRect = await this.$u.getRect('#scrollRect')
      this.scrollTopHeight = scrollRect.top
    },
    async getTagList() {
      this.params.tags = []
      const params = {
        userType: 'B',
        businessType: this.caseType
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
          biType: 'group-case',
          selectMode: true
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
        this.suspensionControl.style = `top:${this.scrollTopHeight}px`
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
    onConfirm({ caseTags, marketCode, brandSelect, orderBy }) {
      if (marketCode === 'OB-OBL1' || brandSelect === 'brand_oboli') {
        this.currentBrand = 'brand_oboli'
      }
      if (marketCode === 'OP-MM0' || brandSelect === 'brand_oboni') {
        this.currentBrand = 'brand_oboni'
      }
      console.log('onConfirm===', caseTags, marketCode, brandSelect, orderBy)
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
    },
    onSelect(item) {
      this.$emit('select', item)
    },
    async init(query) {
      if (query.token) {
        this.$store.commit('setToken', query.token)
        this.$storage.setItem(ACCESS_TOKEN, query.token)
        await this.userInfoInit()
      }
      this.$nextTick(() => {
        this.$refs.tagScreenRef && this.$refs.tagScreenRef.handleComposeDeleteAll(false)
      })
      this.currentBrand = query?.brand
      await this.getTagList()
      if (query.fromPage === 'measuring') {
        const tags = this.$storage.getItem('GROUP_CASE_TAGS_FROM_MEASURING')
        if (tags && tags.length) {
          this.params.tags = tags
          // this.$storage.removeItem('GROUP_CASE_TAGS_FROM_MEASURING') // 判断了入口 就不remove了
          if (this.$refs.tagScreenRef) {
            this.$refs.tagScreenRef.setLinkageComposes(tags)
            this.$refs.tagScreenRef.confirmData()
          }
        }
      } else {
        this.getDataList()
      }
      if (query?.from === 'findpage' && query?.toId) {
        this.$jumpTo({
          name: 'case-info',
          params: {
            biType: 'group-case',
            businessType: 'DESIGN_CASE',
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
  },
  async onLoad(query) {
    if (query.token) {
      this.$store.commit('setToken', query.token)
      this.$storage.setItem(ACCESS_TOKEN, query.token)
      await this.userInfoInit()
    }
    this.$nextTick(() => {
      this.$refs.tagScreenRef && this.$refs.tagScreenRef.handleComposeDeleteAll(false)
    })
    this.currentBrand = query?.brand
    await this.getTagList()
    if (query.fromPage === 'measuring') {
      const tags = this.$storage.getItem('GROUP_CASE_TAGS_FROM_MEASURING')
      if (tags && tags.length) {
        this.params.tags = tags
        // this.$storage.removeItem('GROUP_CASE_TAGS_FROM_MEASURING') // 判断了入口 就不remove了
        if (this.$refs.tagScreenRef) {
          this.$refs.tagScreenRef.setLinkageComposes(tags)
          this.$refs.tagScreenRef.confirmData()
        }
      }
    } else {
      this.getDataList()
    }
    if (query?.from === 'findpage' && query?.toId) {
      this.$jumpTo({
        name: 'case-info',
        params: {
          biType: 'group-case',
          businessType: 'DESIGN_CASE',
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
.screenBox {
  padding-top: 16rpx;
}
</style>
