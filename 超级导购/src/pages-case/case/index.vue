<template>
  <view class="search-result" style="position: relative">
    <!-- 全局搜索模块 -->
    <GlobalSearch :showBack="true" :businessType="caseType"></GlobalSearch>
    <view :style="scrollContainerStyle">
      <view id="tabsBox" class="tabs-box">
        <u-tabs
          :list="caseTypeTabs"
          lineColor="#4367ff"
          :current="caseTabCurrent"
          @click="caseTabClick"
          :scrollable="true"
          itemStyle="height: 80rpx;flex:1"
        ></u-tabs>
        <view class="op-m-r-20" @click="toCollectionList">
          <sl-icon name="collection-list" color="#4367ff" size="20"></sl-icon>
        </view>
        <view class="op-add-local-case" v-if="caseType === 'LOCAL_CASE'" @click="addLocalCase">
          <sl-icon
            label="上传案例"
            labelPos="right"
            labelSize="26rpx"
            labelColor="#fff"
            space="10"
            name="shangchuan"
            color="#fff"
            size="26"
          ></sl-icon>
        </view>
      </view>
      <sl-b-case-scroll-list
        :loading="loading"
        :dataList="dataList"
        :height="scrollHeight"
        @scrolltolower="reachBottom"
        @onScroll="onScroll"
        :businessType="caseType"
        :recommend="recommendData"
      >
        <view id="screenBox" style="background-color: #fff">
          <!-- 下拉选择 -->
          <view class="op-flex-xy-center op-p-x-lg">
            <CaseOrderbyScreen :orderBy="params.orderBy" :total="total" :showRight="false" @orderByClick="orderByClick"></CaseOrderbyScreen>
            <!-- <view class="op-flex-1 op-flex-xy-center">
              <u-tabs
                :current="tabCurrent"
                :scrollable="true"
                lineColor="transparent"
                :activeStyle="{ color: '#4367ff' }"
                :inactiveStyle="{ color: '#606266' }"
              ></u-tabs>
            </view> -->
            <!-- <sl-drop-down-select
              v-if="caseType === 'DESIGN_CASE'"
              title="案例范围"
              v-model="params.searchType"
              @confirm="getDataList(1)"
              class="op-flex-1"
            ></sl-drop-down-select>
            <sl-drop-down-select
              v-if="caseType === 'LOCAL_CASE'"
              title="案例范围"
              v-model="params.scope"
              @confirm="getDataList(1)"
              class="op-flex-1"
            ></sl-drop-down-select> -->
            <view class="orderby-total op-flex-1 op-text-right">找到{{ recommendData ? 0 : total }}个结果</view>
          </view>
          <TagScreen
            ref="tagScreenRef"
            @confirm="onConfirm"
            :suspensionControl="suspensionControl"
            :tabsBoxHeight="tabsBoxHeight"
          ></TagScreen>
        </view>
      </sl-b-case-scroll-list>
    </view>
  </view>
</template>

<script>
import TagScreen from '../overall-case/components/TagScreen'
import GlobalSearch from '@/pages-case/components/global-search'
import CaseOrderbyScreen from '@/pages-case/components/case-orderby-screen'
import { objectToStyle } from '@/utils/tools.js'
export default {
  components: { TagScreen, GlobalSearch, CaseOrderbyScreen },
  data() {
    return {
      suspensionControl: {
        show: false,
        style: ''
      },
      caseType: 'DESIGN_CASE',
      scrollContainerStyle: {},
      // 案例类型tabs下标
      caseTabCurrent: 0,
      tabCurrent: 0,
      tabsBoxHeight: 0,
      // 案例类型
      caseTypeTabs: [
        { name: '精品', code: 'DESIGN_CASE' },
        { name: '商场', code: 'LOCAL_CASE', scope: 'org' },
        { name: '门店', code: 'LOCAL_CASE', scope: 'shop' },
        { name: '我的', code: 'LOCAL_CASE', scope: 'self' }
      ],
      tabObj: {
        DESIGN_CASE: {
          key: 'searchType'
        },
        LOCAL_CASE: {
          key: 'scope'
        }
      },
      loading: 'loadmore',
      scrollOffsetTop: 0,
      params: {
        caseType: '',
        searchType: 'ALL',
        title: '',
        caseIds: '',
        tags: [],
        orderBy: '',
        scope: 'org',
        desc: true,
        pageNo: 1,
        pageSize: 20
      },
      dataList: [],
      total: 0,
      scrollHeight: 'calc(100vh)',
      scrollTopHeight: 0,
      screenBoxHeight: 0,
      recommendData: false
    }
  },
  computed: {},
  methods: {
    getScrollContainerStyle() {
      let style = {}
      // 小程序
      /* #ifdef MP-WEIXIN */
      const menuButtonObject = wx.getMenuButtonBoundingClientRect()
      const offsetTop = menuButtonObject.top + menuButtonObject.height + 10
      style = objectToStyle({
        position: 'fixed',
        zIndex: 10000,
        top: offsetTop + 'px',
        height: `calc(100vh - ${offsetTop}px)`,
        width: '100%',
        backgroundColor: '#f1f3f5'
      })
      /* #endif */
      // h5
      /* #ifdef H5 */
      style = objectToStyle({
        backgroundColor: '#f1f3f5'
      })
      /* #endif */
      this.scrollContainerStyle = style
    },
    // 案例类型切换
    async caseTabClick({ index, code, scope = '' }) {
      this.caseTabCurrent = index
      this.caseType = code
      this.params.scope = scope || ''
      await this.getTagList()
      this.getDataList()
    },
    // 跳转到收藏列表
    toCollectionList() {
      this.$jumpTo({
        name: 'my-collection',
        params: { businessType: 'case' }
      })
    },
    // 添加本地案例
    addLocalCase() {
      this.$jumpTo({
        name: 'local-case-edit'
      })
    },
    orderByClick(e) {
      this.params.orderBy = e.type
      this.getDataList()
    },
    async getScrollHeight() {
      const tabsBox = await this.$u.getRect('#tabsBox')
      this.tabsBoxHeight = tabsBox.height
      const system = uni.getSystemInfoSync()
      let screenHeight = 0
      /* #ifdef MP-WEIXIN */
      const menuButtonObject = wx.getMenuButtonBoundingClientRect()
      const offsetTop = menuButtonObject.top + menuButtonObject.height + 10
      screenHeight = system.screenHeight - offsetTop - this.tabsBoxHeight
      this.scrollHeight = `${screenHeight}px`
      this.scrollTopHeight = offsetTop + this.tabsBoxHeight
      /* #endif */
      // h5
      /* #ifdef H5 */
      const searchBox = await this.$u.getRect('#searchBox')
      screenHeight = system.screenHeight - searchBox.height - searchBox.top - this.tabsBoxHeight
      this.scrollHeight = `${screenHeight}px`
      this.scrollTopHeight = searchBox.height + searchBox.top + this.tabsBoxHeight
      /* #endif */
    },
    async getTagList() {
      this.$refs.tagScreenRef && this.$refs.tagScreenRef.handleComposeDelete()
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
      await this.getScrollHeight()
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
      params.orderBy === 'ALL' && (params.orderBy = '')
      if (this.caseType === 'DESIGN_CASE' || this.caseType === 'TEMPLATE_CASE') {
        // 集团案例
        params.searchType = this.params.searchType
        params.searchType === 'ALL' && (params.searchType = '')
      } else if (this.caseType === 'LOCAL_CASE') {
        // 本地案例
        params.scope = this.params.scope
        if (['org', 'shop'].includes(params.scope)) {
          // 商场或门店案例列表只显示上架案例
          params.upShelf = 'ONLINE'
        }
      }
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
          [this.tabObj[this.caseType]['key']]: data.recommendData ? '' : this.params[this.tabObj[this.caseType]['key']]
        })
        return prev
      }, [])
      this.recommendData = data.recommendData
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
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    onConfirm({ caseTags }) {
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
      if (!this.params.caseType) {
        this.params.caseType = this.caseType
      }
      this.getDataList()
    }
  },
  async onLoad(query) {
    this.params.caseType = this.caseType = query.type || 'DESIGN_CASE'
    if (query.type === 'LOCAL_CASE') {
      this.params.scope = 'org'
    }
    this.getScrollContainerStyle()
    await this.getTagList()
    await this.getDataList()
  }
}
</script>

<style lang="scss" scoped>
.tabs-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #fff;
}
.op-add-local-case {
  position: fixed;
  bottom: 30rpx;
  background: rgba($color: #000000, $alpha: 0.5);
  z-index: 99;
  padding: 10rpx 30rpx;
  border-radius: 100rpx;
  left: 50%;
  transform: translateX(-50%);
}
.orderby-total {
  font-size: 26rpx;
  color: #333;
  font-weight: 400;
}
</style>
