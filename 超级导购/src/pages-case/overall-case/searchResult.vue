<template>
  <view class="search-result" style="position: relative">
    <sl-menu-button-left-area :showBack="true" id="searchBox">
      <SearchSingleTag
        :value="params.keyWord"
        ref="searchSingleTagRef"
        padding="0 0 0rpx"
        backgroundColor="#fff"
        :focus="true"
        :offsetTop="offsetTop"
        @onSearch="onSearch"
        @onSelect="onSelect"
      ></SearchSingleTag>
    </sl-menu-button-left-area>
    <view :style="scrollContainerStyle">
      <view id="tabsBox">
        <u-tabs
          v-if="rectReady"
          :list="tabList"
          bar-width="80rpx"
          lineColor="#4367ff"
          :current="tabCurrent"
          @click="tabsClick"
          :scrollable="true"
          itemStyle="height: 80rpx;"
        ></u-tabs>
      </view>
      <sl-b-case-scroll-list
        emptyText=" "
        :loading="loading"
        :dataList="dataList"
        :tokenizerWords="tokenizerWords"
        :height="scrollHeight"
        :businessType="params.businessType"
        contentMargin="16rpx"
        :offsetW="14"
        itemStyle="margin-bottom: 16rpx;"
        :customClick="['CLOUD_STROLL'].includes(params.businessType)"
        @scrolltolower="reachBottom"
        @click="goDetail"
        :showWaterFall="!['COMMODITY_OBSOLETE_PRODUCT', 'CLOUD_STROLL'].includes(params.businessType)"
      >
        <template #bottom>
          <HotRecommend
            ref="HotRecommend"
            :keyWord="params.keyWord"
            :showWaterFall="params.businessType !== 'COMMODITY_OBSOLETE_PRODUCT'"
            :list="dataList"
            :offsetW="14"
            recommendStyle="padding: 16rpx 16rpx 32rpx 16rpx;"
            itemStyle="margin-bottom: 16rpx;"
            v-if="loading !== 'loading' && dataList.length < 10"
          ></HotRecommend>
        </template>
      </sl-b-case-scroll-list>
    </view>
  </view>
</template>

<script>
import { objectToStyle, getHotCase } from '@/utils/tools.js'
import SearchSingleTag from './components/SearchSingleTag.vue'
import HotRecommend from './components/hot-recommend/index.vue'
import { deepClone } from '@/utils/tools'

const OVERALL_CASE_SEARCH_KEYWORD = 'overall_case_search_keyword'
const tabMapData = {
  PRODUCT: {
    name: '配套产品',
    type: 'PRODUCT',
    biType: 'good-things',
    badge: {
      value: 0,
      bgColor: '#4367ff'
    },
    role: ''
  },
  CLOUD_STROLL: {
    name: '云逛总部',
    type: 'CLOUD_STROLL',
    badge: {
      value: 0,
      bgColor: '#4367ff'
    },
    role: ''
  },
  DESIGN_CASE: {
    name: '精品案例',
    type: 'DESIGN_CASE',
    badge: {
      value: 0,
      bgColor: '#4367ff'
    },
    role: ''
  },
  LOCAL_CASE: {
    name: '本地案例',
    type: 'LOCAL_CASE',
    badge: {
      value: 0,
      bgColor: '#4367ff'
    },
    role: ''
  },
  TEMPLATE_CASE: {
    name: '总部展厅',
    type: 'TEMPLATE_CASE',
    badge: {
      value: 0,
      bgColor: '#4367ff'
    },
    role: ''
  },
  // 全景搜索不搜定制柜类
  // GUILEITUIJIAN_CASE: {
  //   name: '定制柜类',
  //   type: 'GUILEITUIJIAN_CASE',
  //   badge: {
  //     value: 0,
  //     bgColor: '#4367ff'
  //   },
  //   role: ''
  // },
  MATERIAL: {
    name: '装修话题',
    type: 'MATERIAL',
    biType: 'material ',
    badge: {
      value: 0,
      bgColor: '#4367ff'
    },
    role: ''
  },
  BRAND_CULTURE: {
    name: '品牌介绍',
    type: 'BRAND_CULTURE',
    biType: 'brand-culture',
    badge: {
      value: 0,
      bgColor: '#4367ff'
    },
    role: ''
  },
  CERTIFICATE_MANUAL: {
    name: '证书相关',
    type: 'CERTIFICATE_MANUAL',
    biType: 'natural-materials',
    badge: {
      value: 0,
      bgColor: '#4367ff'
    },
    role: ''
  },
  CMS_VIDEO_RECOMMEND: {
    name: '视频专区',
    type: 'CMS_VIDEO_RECOMMEND',
    biType: 'video',
    badge: {
      value: 0,
      bgColor: '#4367ff'
    },
    role: ''
  },
  MEASURE_GAUGE: {
    name: '量尺素材',
    type: 'MEASURE_GAUGE',
    biType: 'material',
    badge: {
      value: 0,
      bgColor: '#4367ff'
    },
    role: ''
  },
  COMMODITY_OBSOLETE_PRODUCT: {
    name: '淘汰产品',
    type: 'COMMODITY_OBSOLETE_PRODUCT',
    badge: {
      value: 0,
      bgColor: '#4367ff'
    },
    role: ''
  },
  LIFESTYLE_STORE: {
    name: '生活方式馆',
    type: 'LIFESTYLE_STORE',
    badge: {
      value: 0,
      bgColor: '#4367ff'
    },
    role: ''
  }
}
const tabList = Object.keys(tabMapData).map((x) => tabMapData[x])

export default {
  components: { SearchSingleTag, HotRecommend },
  data() {
    return {
      pageQuery: {},
      rectReady: false,
      scrollContainerStyle: {},
      // 业务类型，用来判定是从哪个业务模块跳转过来 优先定位
      businessType: '',
      // 当前激活项下标
      tabCurrent: 0,
      // 当前搜索结果数据数量
      counter: {
        BRAND_CULTURE: 0,
        CERTIFICATE_MANUAL: 0,
        CMS_VIDEO_RECOMMEND: 0,
        DESIGN_CASE: 0,
        GUILEITUIJIAN_CASE: 0,
        LOCAL_CASE: 0,
        TEMPLATE_CASE: 0,
        MATERIAL: 0,
        MEASURE_GAUGE: 0,
        PRODUCT: 0,
        CLOUD_STROLL: 0
      },
      // 切换菜单List
      tabList: [],
      loading: 'loadmore',
      params: {
        keyWord: '',
        businessType: '',
        tags: [],
        orderBy: '',
        marketCode: '',
        desc: true,
        pageNo: 1,
        pageSize: 10
      },
      // 列表数据
      dataList: [],
      // 搜索关键字
      tokenizerWords: [],
      total: 0,
      tabsBoxHeight: 0,
      offsetTop: 0
    }
  },
  computed: {
    scrollHeight() {
      return `calc(100vh - ${this.tabsBoxHeight + this.offsetTop}px)`
    }
  },
  methods: {
    async onSearch() {
      const searchText = this.$refs.searchSingleTagRef.searchText || ''
      this.params.keyWord = searchText
      const storageList = [...new Set(this.$storage.getItem(OVERALL_CASE_SEARCH_KEYWORD) || [])]
      if (searchText && !storageList.some((x) => x.searchType === 'keywords' && x.value === searchText)) {
        if (storageList.length >= 20) {
          storageList.pop()
        }
        storageList.unshift({ value: searchText, searchType: 'keywords' })
        this.$storage.setItem(OVERALL_CASE_SEARCH_KEYWORD, storageList)
      }
      await this.getDataList()
    },
    async onSelect(item) {
      if (item.code) {
        this.params.keyWord = ''
      } else {
        this.params.keyWord = item.name
        const storageList = this.$storage.getItem(OVERALL_CASE_SEARCH_KEYWORD) || []
        if (item.name && !storageList.some((x) => x.searchType === 'keywords' && x.value === item.name)) {
          if (storageList.length >= 20) {
            storageList.pop()
          }
          storageList.unshift({ value: item.name, searchType: 'keywords' })
          this.$storage.setItem(OVERALL_CASE_SEARCH_KEYWORD, storageList)
        }
      }
      await this.getDataList()
    },
    async getScrollContainerStyle() {
      this.rectReady = false
      this.$nextTick(async () => {
        let style = {}
        // 小程序
        /* #ifdef MP-WEIXIN */
        const menuButtonObject = wx.getMenuButtonBoundingClientRect()
        const offsetTop = menuButtonObject.top + menuButtonObject.height + 10
        this.offsetTop = offsetTop
        const tabsBox = await this.$u.getRect('#tabsBox')
        this.tabsBoxHeight = tabsBox.height
        this.offsetTop = offsetTop
        style = objectToStyle({
          position: 'fixed',
          zIndex: 1000,
          top: offsetTop + 'px',
          height: `calc(100vh - ${offsetTop}px)`,
          width: '100%',
          backgroundColor: '#fff'
        })
        /* #endif */
        // h5
        /* #ifdef H5 */
        style = objectToStyle({
          backgroundColor: '#fff'
        })
        /* #endif */
        this.scrollContainerStyle = style
        this.rectReady = true
      })
    },
    async tabsClick({ index, type, disabled }) {
      if (disabled) {
        return
      }
      this.tabCurrent = index
      this.params.businessType = type
      this.businessType = type
      await this.getDataList(1, false)
    },
    // 获取列表数据
    async getDataList(pageNo = 1, needCounter = true) {
      if (this.loading === 'loading') {
        return false
      }
      this.params.pageNo = pageNo
      if (pageNo === 1) {
        this.dataList = []
      }
      const newParams = deepClone(this.params)
      // 是否需要请求各个模块结果数量 默认需要
      newParams.needCounter = needCounter
      this.loading = 'loading'
      const biType = this.tabList[this.tabCurrent]?.biType || ''
      const { status, data, message } = await this.$http('case/fullSearch', newParams, {
        loading: pageNo === 1 ? '请求数据中' : false
      })
      if (!status) {
        this.loading = 'nomore'
        this.$Toast(message || '数据获取失败')
        return
      }
      let list = data.records || []
      if (list.length) {
        list = list.reduce((prev, next) => {
          prev.push({
            ...next,
            showMore: false,
            image: next.coverImg,
            businessType: this.businessType,
            biType
          })
          return prev
        }, [])
      }
      // 设置最热标签
      if (this.params.orderBy !== 'hot' && ['CLOUD_STROLL', 'DESIGN_CASE'].includes(this.tabList[this.tabCurrent]?.type)) {
        getHotCase(list)
      }
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.tokenizerWords = data?.tokenizerWords || []
      this.total = data.total
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
      // 根据搜索结果数量设置各个模块tab
      this.counter = data?.counter || this.counter
      await this.setTabList()
      // 调用猜你喜欢数据
      if (this.dataList.length < 10 && pageNo === 1) {
        this.$refs.HotRecommend && this.$refs.HotRecommend.initData(this.params)
      }
    },
    // 设置最终展示的搜索模块
    async setTabList() {
      // 后端返回的各个模块数据匹配，存在数据才显示
      let tabList = Object.keys(tabMapData).reduce((prev, next) => {
        if (this.counter[next]) {
          const tabInfo = tabMapData[next]
          tabInfo.badge.value = this.counter[next]
          tabInfo.badge.disabled = !this.counter[next]
          prev.push(tabInfo)
        }
        return prev
      }, [])

      // 按照搜索结果数量大小排序
      tabList.sort((a, b) => {
        return b.badge.value - a.badge.value
      })

      let taotai = undefined
      tabList = tabList.reduce((prev, next) => {
        if (next.type === 'PRODUCT') {
          // 配套产品需要排在首位
          prev.unshift(next)
        } else if (next.type === 'COMMODITY_OBSOLETE_PRODUCT') {
          // 淘汰产品需要排在最后
          taotai = next
        } else {
          prev.push(next)
        }
        return prev
      }, [])
      if (taotai) {
        tabList.push(taotai)
      }
      this.tabList = tabList
      const tabCurrent = this.tabList.findIndex((item) => item.type === this.businessType)
      this.tabCurrent = tabCurrent < 0 ? 0 : tabCurrent

      // 判断当前激活的模块是否存在搜索结果数据 否则取存在数据的第一个模块 并重新请求列表数据
      if (!tabList.length) {
        this.$refs.HotRecommend && this.$refs.HotRecommend.initData({})
      } else if (!this.counter[this.businessType]) {
        this.loading = 'loadmore'
        this.params.businessType = tabList[0].type
        this.businessType = tabList[0].type
        await this.getDataList(1, false)
      }
    },
    // 上拉加载
    async reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        await this.getDataList(this.params.pageNo + 1, false)
      }
    },
    async goDetail(item) {
      // 云逛总部调用详情接口，直接跳转720链接
      if (item.businessType === 'CLOUD_STROLL') {
        const { status, data, message } = await this.$http('case/getCaseDetailV2', { caseId: item.id })
        let fullViewUrl = ''
        if (status) {
          const { raw = {} } = data
          const content = raw?.content ? JSON.parse(raw.content) : {}
          fullViewUrl = content.fullViewUrl
        } else {
          this.$Toast(message || '详情获取失败')
          return
        }
        if (fullViewUrl) {
          this.$jumpTo({
            name: 'h5',
            params: { page: encodeURIComponent(fullViewUrl), title: '720全景' }
          })
        } else {
          return this.$Toast(`暂未配置720链接，无法跳转。`)
        }
      }
    }
  },
  async onLoad(query) {
    this.pageQuery = query
    this.tabList = tabList
    this.params.keyWord = query.keyWord
    this.params.businessType = query.type
    this.businessType = query?.type || ''
    await this.getScrollContainerStyle()
    if (query.typeCode) {
      this.params.tags = [{ typeCode: query.typeCode, code: query.code }]
    }
    await this.getDataList()
    if (query.typeCode) {
      this.$refs.searchSingleTagRef.noAssociateShow = false
    }
  }
}
</script>

<style lang="scss" scoped>
.product_item {
  border-radius: 16rpx;
  &-title {
    font-weight: 500;
  }
}
</style>
