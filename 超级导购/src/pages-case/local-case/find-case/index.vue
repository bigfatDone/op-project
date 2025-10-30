<template>
  <view>
    <view id="searchBox">
      <sl-search-with-category
        v-if="showSearch"
        :categoryText="categoryText[params.scope]"
        placeholder="请输入案例名/楼盘/小区"
        @categoryClick="showPicker = true"
        v-model="params.title"
        @search="handleSearch"
        clearable
      >
        <!-- <div class="find-floor op-flex-y op-flex-items-center op-m-l-lg" @click="gotoFindFloor">
          <div class="iconfont icon-xiaoqu op-color-main op-font-40"></div>
          <div class="op-color-main op-font-24">找小区</div>
        </div> -->
      </sl-search-with-category>
    </view>

    <u-action-sheet
      :actions="caseTypeTabs"
      :show="showPicker"
      :closeOnClickOverlay="true"
      :safeAreaInsetBottom="true"
      :closeOnClickAction="true"
      @select="pickerConfirm"
      cancelText="取消"
      @close="showPicker = false"
    ></u-action-sheet>
    <!-- <u-picker
      :show="showPicker"
      keyName="name"
      :columns="[caseTypeTabs]"
      @confirm="pickerConfirm"
      @cancel="showPicker = false"
      :immediateChange="true"
    ></u-picker> -->
    <view class="op-add-local-case" v-if="!isScreenTag && caseType === 'LOCAL_CASE'" @click="addLocalCase">
      <!-- <sl-icon
        label="上传案例"
        labelPos="right"
        labelSize="26rpx"
        labelColor="#fff"
        space="10"
        name="shangchuan"
        color="#fff"
        size="26"
      ></sl-icon> -->
      上传小区/楼盘案例
    </view>
    <view id="scrollRect">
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
          <CaseOrderbyScreen
            biType="local-case"
            :orderBy="params.orderBy"
            :total="total"
            :showRight="params.scope === 'group_all' || (tags && tags.length === 0)"
            @orderByClick="orderByClick"
          >
            <view @click="screenTag">
              <sl-icon name="shaixuan" color="#666" size="15" label="筛选" labelColor="#666" labelSize="24rpx"></sl-icon>
            </view>
          </CaseOrderbyScreen>
          <CaseTagScreen
            class="op_zindex99999"
            biType="local-case"
            :showEmptyTagsListBrand="true"
            ref="tagScreenRef"
            @confirm="onConfirm"
            @showMoreChange="showMoreChange"
            @change="handSelectTag"
            :suspensionControl="suspensionControl"
            :total="total"
          ></CaseTagScreen>
          <!-- <div class="find-floor op-flex op-flex-xy-center op-m-lg" @click="gotoFindFloor">
            <div class="op-font-24">点击根据</div>
            <div class="op-color-main op-font-28 op-m-l-base">小区找案例</div>
          </div> -->
        </view>
      </sl-b-case-scroll-list>
    </view>
    <FindpageSharePopup :shareData="shareData"></FindpageSharePopup>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import { Alert } from '@/utils/dialog'
import { btnCollector, isJSON } from '@/utils/tools'
import CaseTagScreen from '@/pages-case/components/case-tag-screen'
import CaseOrderbyScreen from '@/pages-case/components/case-orderby-screen'
import FindpageSharePopup from '@/root-components/findpage-share-popup'
import { ACCESS_TOKEN } from '@/utils/_var'
export default {
  components: { CaseTagScreen, FindpageSharePopup, CaseOrderbyScreen },
  data() {
    return {
      showPicker: false,
      isScreenTag: false,
      suspensionControl: {
        show: false,
        style: ''
      },
      caseType: 'LOCAL_CASE',
      // 案例类型tabs下标
      caseTabCurrent: 0,
      tabCurrent: 0,
      loading: 'loadmore',
      scrollOffsetTop: 0,
      tags: null,
      // 从url传入的tags
      queryTags: null,
      params: {
        caseType: 'LOCAL_CASE',
        searchType: '',
        title: '',
        caseIds: '',
        tags: [],
        orderBy: 'createTime',
        scope: 'org',
        marketCode: '',
        desc: true,
        pageNo: 1,
        pageSize: 20
      },
      dataList: [],
      total: 0,
      totalPages: 1,
      scrollTopHeight: 0, // 滚动列表距离页面顶部距离
      screenBoxHeight: 0, // 筛选组件高度
      recommendData: false,
      caseTypeTabs: [
        { name: '商场', scope: 'org' },
        { name: '门店', scope: 'shop' },
        { name: '我的', scope: 'self' }
      ],
      categoryText: {
        group_all: '',
        org: '商场',
        shop: '门店',
        self: '我的'
      },
      // 控制是否允许上传案例
      uploadPermission: false,
      showSearch: true,
      recommendTimestamp: null,
      currentBrand: '',
      searchBoxHeight: 0
    }
  },

  computed: {
    ...mapGetters(['userInfo', 'userMenuPermission']),
    scrollHeight() {
      /* return `calc(100vh - ${this.showSearch ? this.searchBoxHeight : 0}px)` */
      return `calc(100vh - ${this.scrollTopHeight}px)`
    },
    shareData() {
      console.log({ fromFindpageToModule: 'local-case', isOboli: this.currentBrand === 'brand_oboli' })
      return {
        fromFindpageToModule: 'local-case',
        isOboli: this.currentBrand === 'brand_oboli' ? 'yes' : '',
        isOboni: this.currentBrand === 'brand_oboni' ? 'yes' : ''
      }
    }
  },
  methods: {
    biCollectFn() {
      btnCollector(`sale-tool-local-case-list-click`)
    },
    ...mapActions(['userInfoInit', 'getListMenuByAccount', 'checkUserMenuToPost']),
    pickerConfirm({ scope }) {
      this.biCollectFn()
      this.params.scope = scope
      this.showPicker = false
      this.getDataList()
    },
    // pickerConfirm({ value }) {
    //   this.biCollectFn()
    //   this.params.scope = value && value.length && value[0]['scope']
    //   this.showPicker = false
    //   this.getDataList()
    // },
    handleSearch(e) {
      this.biCollectFn()
      this.params.title = e
      if (this.params.title) {
        this.params.orderBy = ''
      }
      this.getDataList()
    },
    // 添加本地案例
    addLocalCase() {
      btnCollector(`sale-tool-local-case-create-click`)
      if (!this.uploadPermission) {
        Alert('温馨提示：您暂时没有上传案例权限，如需上传，请联系系统管理员分配权限后上传')
        return
      }
      this.$jumpTo({
        name: 'local-case-edit'
      })
    },
    orderByClick(e) {
      this.params.orderBy = e.type
      this.getDataList()
    },
    screenTag() {
      this.$refs.tagScreenRef.handleMore()
    },
    async getScrollTop() {
      const scrollRect = await this.$u.getRect('#scrollRect')
      this.scrollTopHeight = scrollRect.top
      this.searchBoxHeight = scrollRect.top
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
      this.tags = data
      // this.$set(this, 'tags', data)

      const activityList = await this.getLocalCaseActivityList()

      this.$refs.tagScreenRef.setBusinessType(params.businessType)
      await this.$refs.tagScreenRef.getCaseTags(data, false, activityList)
      await this.getScrollTop()
    },
    // 获取列表数据
    async getDataList(pageNo = 1, options = {}) {
      if (this.loading === 'loading') {
        return false
      }
      this.params.pageNo = pageNo
      const params = this.$deepClone(this.params)
      params.caseType = this.caseType
      params.searchType = ''
      if (params.caseType === 'LOCAL_CASE' && ['org', 'shop', 'group_all'].includes(params.scope)) {
        // 商场或门店案例列表只显示上架案例
        params.upShelf = 'ONLINE'
      }
      if (pageNo === 1 && !options.countTotal) {
        this.dataList = []
      }
      this.loading = 'loading'
      const { status, data, message } = await this.$http(
        'case/getCaseListV2',
        { ...params, ...options },
        {
          loading: pageNo === 1 ? '请求数据中' : false
        }
      )
      if (!status) {
        this.loading = 'nomore'
        this.$Toast(message || '数据获取失败')
        return
      }
      if (options.countTotal) {
        this.total = data.total
        this.loading = 'loadmore'
        return
      }
      if (!this.showSearch) {
        this.isScreenTag = true
      } else {
        this.isScreenTag = false
      }
      this.recommendData = data.recommendData
      if (this.recommendData) {
        this.loading = 'loading'
        this.total = 0
        this.dataList = []
        this.getRecommendData(1)
      } else {
        const list = (data.records || []).reduce((prev, next) => {
          prev.push({
            ...next,
            image: next.coverImg,
            businessType: this.caseType,
            scope: this.params.scope,
            biType: 'local-case'
          })
          return prev
        }, [])
        this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
        this.total = data.total
        this.totalPages = data.pages
        this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
      }
    },
    // 推荐案例
    async getRecommendData(pageNo = 1) {
      this.params.pageNo = pageNo
      if (pageNo === 1) {
        // 首页刷新时间戳
        this.recommendTimestamp = new Date().getTime()
      }
      const params = {
        caseType: 'LOCAL_CASE',
        searchType: '',
        title: '',
        caseIds: '',
        tags: [],
        orderBy: '',
        scope: '',
        marketCode: '',
        desc: false,
        randomSeed: this.recommendTimestamp,
        pageNo: pageNo,
        pageSize: 20
      }
      const { status, data, message } = await this.$http('case/pageRecommendation', params, {
        loading: pageNo === 1 ? '请求数据中' : false
      })
      if (!status) {
        return this.$Toast(message)
      }

      const list = (data.records || []).reduce((prev, next) => {
        prev.push({
          ...next,
          image: next.coverImg,
          businessType: this.caseType,
          scope: '',
          biType: 'local-case'
        })
        return prev
      }, [])

      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total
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
      if (this.dataList.length < this.total && this.params.pageNo < this.totalPages) {
        if (this.recommendData) {
          this.getRecommendData(this.params.pageNo + 1)
        } else {
          this.getDataList(this.params.pageNo + 1)
        }
      }
    },
    onConfirm({ caseTags, marketCode, activityIds }) {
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
      this.params.activityIds = activityIds
      this.getDataList()
    },
    showMoreChange(status) {
      this.showSearch = !status
      this.isScreenTag = status
    },
    handSelectTag({ caseTags, marketCode }) {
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
      this.getDataList(1, { countTotal: true, tags: handleCaseTags(), marketCode })
    },
    // 获取上传案例的权限
    async getUploadPermission() {
      const permission = '/local-cases/page/upload'
      await this.checkUserMenuToPost({
        permission: [permission]
      })
      this.uploadPermission = this.userMenuPermission[permission]
    },
    // pages.json pages-case
    // {
    //   "name": "find-floor",
    //   "path": "local-case/find-floor/index",
    //   "style": {
    //     "enablePullDownRefresh": true,
    //     "navigationBarTitleText": "找小区"
    //   }
    // },
    gotoFindFloor() {
      this.$jumpTo({ name: 'find-floor' })
    },
    async getLocalCaseActivityList() {
      const isOppein = this.userInfo.orgNo === 'OPPEIN.COM'
      const params = { orgId: isOppein ? '' : this.userInfo.orgId, activityMobile: isOppein ? '' : this.userInfo.mobile }
      const { status, data } = await this.$http('case/localCaseActivityList', params)

      if (isOppein || (status && data.length > 0)) {
        const activityList = data.map(({ id, activityName }) => ({ label: activityName, value: id }))
        return [{ label: '全部', value: '' }, ...activityList]
      }
      return []
    },

    async init(query) {
      // 从url带入的tags
      if (query?.searchText) {
        this.params.title = query?.searchText
      }
      if (query?.region) {
        this.params.region = query?.region
      }
      const queryTags = decodeURIComponent(query?.tags)
      this.queryTags = isJSON(queryTags) ? JSON.parse(queryTags) : []
      if (query.token) {
        this.$store.commit('setToken', query.token)
        this.$storage.setItem(ACCESS_TOKEN, query.token)
        await this.userInfoInit()
      }
      this.getUploadPermission()
      if (this.userInfo.orgNo.toUpperCase() === 'OPPEIN.COM') {
        this.params.scope = 'group_all'
      }
      await this.getTagList()
      if (query.fromPage === 'measuring') {
        const tags = this.$storage.getItem('LOCAL_CASE_TAGS_FROM_MEASURING')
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
      this.currentBrand = query?.brand
      if (query?.from === 'findpage' && query?.toId) {
        this.$jumpTo({
          name: 'case-info',
          params: {
            biType: 'local-case',
            businessType: 'LOCAL_CASE',
            caseId: query.toId,
            marketClassify: query?.marketClassify || ''
          }
        })
      }
    }
  },
  async onLoad(query) {
    this.$u.getRect('#searchBox').then((res) => {
      this.searchBoxHeight = res.bottom
    })

    // 从url带入的tags
    if (query?.searchText) {
      this.params.title = query?.searchText
    }
    const queryTags = decodeURIComponent(query?.tags)
    this.queryTags = isJSON(queryTags) ? JSON.parse(queryTags) : []
    if (query.token) {
      this.$store.commit('setToken', query.token)
      this.$storage.setItem(ACCESS_TOKEN, query.token)
      await this.userInfoInit()
    }
    this.getUploadPermission()
    if (this.userInfo.orgNo.toUpperCase() === 'OPPEIN.COM') {
      this.params.scope = 'group_all'
    }
    await this.getTagList()
    if (query.fromPage === 'measuring') {
      const tags = this.$storage.getItem('LOCAL_CASE_TAGS_FROM_MEASURING')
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
    this.currentBrand = query?.brand
    if (query?.from === 'findpage' && query?.toId) {
      this.$jumpTo({
        name: 'case-info',
        params: {
          biType: 'local-case',
          businessType: 'LOCAL_CASE',
          caseId: query.toId,
          marketClassify: query?.marketClassify || ''
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.op_zindex99999 {
  z-index: 99999;
}
.find-floor {
  background-color: $u-type-primary-light;
  height: 88rpx;
  border-radius: 44rpx;
}
.op-add-local-case {
  position: fixed;
  bottom: 100rpx;
  background: rgba($color: $u-type-primary, $alpha: 0.8);
  z-index: 99;
  padding: 0 80rpx;
  border-radius: 100rpx;
  left: 50%;
  transform: translateX(-50%);
  color: #fff;
  font-size: 24rpx;
  line-height: 3em;
}
</style>
