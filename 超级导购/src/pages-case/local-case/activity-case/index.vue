<template>
  <view>
    <sl-navbar searchType="DESIGN_CASE"></sl-navbar>
    <view :style="containerStyle" class="container">
      <!-- <view id="scrollRect">
        <sl-b-case-scroll-list
          :loading="loading"
          :dataList="dataList"
          :height="scrollHeight"
          @scrolltolower="reachBottom"
          @onScroll="onScroll"
          :businessType="caseType"
          :recommend="recommendData"
          :activityCase="true"
        >
          <view id="screenBox">
            <view class="banner">
              <image :src="bannerURL" mode="scaleToFill" />
            </view>
          </view>
        </sl-b-case-scroll-list>
      </view> -->
      <view class="placeholder" />
      <!-- <view class="menu">
        <view
          v-for="item in pageMenuList"
          :key="item.page"
          :class="['menu-item', { active: item.page === pageMenuActive }]"
          @click="onMenuClick(item.page)"
        >
          {{ item.label }}
        </view>
      </view> -->
      <view class="case-list">
        <view v-for="item in dataList" :key="item.id" class="case-item">
          <CaseItem :item="item" :activityCase="true" />
        </view>
      </view>
      <view class="copyright">
        <view class="title">— 主办单位 —</view>
        <view class="desc">集团人力资源中心、集团营销信息中心、全案设计服务中心、欧派营销第一、二、三事业部</view>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import CaseItem from '@/components/business/case-scroll-list/item.vue'
import SwiperHandleMixin from '@/pages/static/SwiperHandleMixin'
import { Alert } from '@/utils/dialog'
import { btnCollector, isJSON, handlePath, waitForUserInfo } from '@/utils/tools'
import { ACCESS_TOKEN } from '@/utils/_var'
import env from '@/utils/env'

const pageMenuList = Array.from({ length: 4 }, (_, index) => {
  const page = index + 1
  return {
    page,
    label: `${page * 10 - 9}-${page * 10}号作品`
  }
})

export default {
  components: { CaseItem },
  mixins: [SwiperHandleMixin],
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
        scope: 'prize',
        marketCode: '',
        desc: true,
        pageNo: 1,
        pageSize: 20,
        activityIds: '1'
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
      votePermission: false,
      pageMenuList,
      pageMenuActive: 1
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'userMenuPermission']),
    scrollHeight() {
      return `calc(100vh - ${this.scrollTopHeight}px)`
    },
    shareData() {
      return { fromFindpageToModule: 'local-case', isOboli: this.currentBrand === 'brand_oboli' ? 'yes' : '' }
    },
    bannerURL() {
      return handlePath(this.getActivityBanner(), 720)
    },
    containerStyle() {
      const bgImage = `${env.ossUrl}/MTDS/sale-tool-frontend/images/case/activityCaseBackground.jpg`
      // return `background-image: linear-gradient(180deg, #0d0056 0%, #0b1224 100%), url("${bgImage}")`
      return `
        background: url('${bgImage}') no-repeat center top,
          linear-gradient(180deg, #040000 0%, #171717 100%) no-repeat center 589rpx;
        background-size: 100% auto, 100% 100%;
      `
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
      // if (params.caseType === 'LOCAL_CASE' && ['org', 'shop', 'group_all'].includes(params.scope)) {
      //   // 商场或门店案例列表只显示上架案例
      //   params.upShelf = 'ONLINE'
      // }
      if (pageNo === 1 && !options.countTotal) {
        this.dataList = []
      }
      this.loading = 'loading'
      const { status, data, message } = await this.$http(
        'case/getPrizeCase',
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
            biType: 'local-case',
            tagTypes: [],
            activityName: '',
            votePermission: this.votePermission,
            coverHeight: '360rpx',
            coverMode: 'aspectFill',
            hasPanorama: false,
            showVote: false
          })
          return prev
        }, [])
        // this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
        this.dataList = list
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
      // 根据活动获取投票权限 activityId：activityId + 'B' or activityId + 'C'
      const { status, data } = await this.$http('case/canVoteByActivityId', { activityId: '1B', caseId: '' })
      this.votePermission = this.userMenuPermission[permission] && Boolean(status && data)
    },
    // 获取案例投票的权限
    async getVotePermission() {
      await waitForUserInfo()
      const permission = '/local-cases/page/vote'
      await this.checkUserMenuToPost({
        permission: [permission]
      })
      this.votePermission = this.userMenuPermission[permission]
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
      const params = { activityMobile: isOppein ? '' : this.userInfo.mobile }
      const { status, data } = await this.$http('case/localCaseActivityList', params)

      if (isOppein || (status && data.length > 0)) {
        const activityList = data.map(({ id, activityName }) => ({ label: activityName, value: id }))
        return [{ label: '全部', value: '' }, ...activityList]
      }
      return []
    },
    onMenuClick(page) {
      this.getDataList(page)
      this.pageMenuActive = page
    }
  },
  async onLoad(query) {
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
    // await this.getVotePermission()
    // if (this.userInfo.orgNo.toUpperCase() === 'OPPEIN.COM') {
    //   this.params.scope = 'group_all'
    // }
    // this.params.scope = 'group_all'
    // await this.getTagList()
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
.container {
  min-height: 100vh;
}

.placeholder {
  height: 477rpx;
}

.menu {
  display: flex;
  margin: 24rpx 24rpx 0;

  .menu-item {
    flex: 1;
    display: flex;
    justify-content: center;
    align-items: center;
    height: 68rpx;
    margin-right: 24rpx;
    background: rgba(203, 241, 255, 0.28);
    border-radius: 8rpx;
    font-size: 24rpx;
    color: #fff;

    &.active {
      background-image: linear-gradient(112deg, #95d8ff 0%, #95d8ff 0%, #ceacff 100%);
      color: #002070;
    }

    &:last-of-type {
      margin-right: 0;
    }
  }
}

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

.banner {
  height: calc(100vw / 16 * 9);

  image {
    width: 100%;
    height: 100%;
  }
}

.case-list {
  display: flex;
  flex-wrap: wrap;
  padding: 24rpx;

  .case-item {
    width: 50%;
    box-sizing: border-box;

    &:nth-of-type(odd) {
      padding-right: 12rpx;
    }

    &:nth-of-type(even) {
      padding-left: 12rpx;
    }
  }
}

.copyright {
  padding-bottom: 48rpx;

  .title {
    margin-bottom: 12rpx;
    font-size: 24rpx;
    color: #fff;
    text-align: center;
    opacity: 0.7;
  }

  .desc {
    font-size: 18rpx;
    color: #fff;
    text-align: center;
    opacity: 0.6;
  }
}
</style>
