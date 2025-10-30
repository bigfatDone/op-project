<template>
  <view class="findpage">
    <sl-menu-button-left-area :height="menuButton.height + 10">
      <scroll-view scroll-x="true" class="tabs-box">
        <view
          class="tabs"
          v-for="(tab, index) in tabsList"
          :key="index"
          :class="{ active: tabsCurrent === index }"
          @click="tabsClick(index)"
        >
          <view>{{ tab.name }}</view>
        </view>
      </scroll-view>
    </sl-menu-button-left-area>
    <view :style="topStyle"></view>
    <scroll-view class="scroll-view" scroll-y :style="mainStyle">
      <view class="search-box op-p-x-lg op-p-y-base op-flex-y-center" @click="handleSearch">
        <view class="search op-flex-1 op-flex-y-center">
          <u-icon name="search" bold size="22" color="#999"></u-icon>
          <!-- <sl-image-custom
            width="44rpx"
            mode="widthFix"
            bgColor="transparent"
            :showLoading="false"
            :src="handlePath('SPTLTV/images/common/ai-search-icon.png', 0, true)"
          ></sl-image-custom> -->
          <view class="op-m-l-10">{{ placeholder || '请输入搜索关键字' }}</view>
        </view>
        <view class="operate-tips-btn op-m-l-10" @click.stop="onGotoOperateTips">操作指引</view>
      </view>
      <!-- 自定义渲染器 Start -->
      <FindpageRender
        v-for="item in content"
        :key="item.id"
        :item="item"
        :callingCardInfo="callingCardInfo"
        :selectBrand="selectBrand"
        :mtdsUserId="userInfo.id"
      ></FindpageRender>
      <!-- 自定义渲染器 End -->
      <view style="height: 200rpx"></view>
    </scroll-view>
    <FindpageSharePopup :shareData="shareData"></FindpageSharePopup>
    <!-- 直播悬浮模块 -->
    <LiveBroadcastModule ref="liveBroadcastModuleRef" :top="5"></LiveBroadcastModule>
    <sl-b-charging-mask></sl-b-charging-mask>
    <sl-tabbar type="findpage"></sl-tabbar>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { handlePath, objectToStyle, waitForUserInfo, asyncdDelay } from '@/utils/tools'
import { ACCESS_TOKEN } from '@/utils/_var'
import { Confirm } from '@/utils/dialog'
import { toLoginPage } from '@/utils/uniapi'
import { showLoading, hideLoading } from '@/utils/loading.js'
import env from '@/utils/env'

import FindpageSharePopup from '@/root-components/findpage-share-popup'
import LiveBroadcastModule from '../home/components/live-broadcast-module'
// 暂时放在分包加载，体积超了
import FindpageRender from '@/root-components/findpage-render'

// 获取胶囊按钮信息
let menuButton = {}
//#ifdef MP-WEIXIN
menuButton = uni.getMenuButtonBoundingClientRect()
//#endif

// blc - 事业部、营销线标识
const defaultTab = [
  {
    name: '欧派',
    code: 'brand_oppein',
    blc: ['OP-YG0', 'OP-CG0', 'OP-DJG1', 'OP-GD0'],
    blcValue: ''
  },
  {
    name: '欧铂丽',
    code: 'brand_oboli',
    blc: ['OB-OBL1'],
    blcValue: 'OB-OBL1'
  },
  {
    name: '欧铂尼',
    code: 'brand_oboni',
    blc: ['OP-MM0'],
    blcValue: 'OP-MM0'
  },
  {
    name: '铂尼思',
    code: 'brand_baunis_starhomes',
    blc: ['OP-YG0', 'OP-CG0', 'OP-DJG1'],
    blcValue: ''
  },
  {
    name: '欧图',
    code: 'brand_outu',
    blc: ['OP-JSMC0'],
    blcValue: 'OP-JSMC0'
  },
  {
    name: 'miform',
    code: 'brand_miform',
    blc: ['OP-BNS0'],
    blcValue: 'OP-BNS0'
  },
  {
    // 软装比较特殊，需要单独处理
    name: '软装',
    code: 'brand_oppein',
    blc: ['OP-RZ0'],
    blcValue: 'OP-RZ0'
  }
]
// 直营营销线标识
const directSalesBlc = ['OP-DG0', 'OP-OBL-GF1', 'OP-GF1', 'OP-WM1']
export default {
  components: { FindpageSharePopup, LiveBroadcastModule, FindpageRender },
  data() {
    return {
      menuButton,
      tabsList: [],
      tabsCurrent: 0,
      content: [],
      placeholder: '',
      // 名片信息
      callingCardInfo: {},
      // 操作指引
      guidanceList: [],
      guidanceCatalogId: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    shareData() {
      const _selectBrand = this.selectBrand
      return {
        fromFindpageToModule: 'findpage',
        isOboli: _selectBrand === 'brand_oboli' ? 'yes' : '',
        isOboni: _selectBrand === 'brand_oboni' ? 'yes' : ''
      }
    },
    curTabInfo() {
      if (!this.tabsList.length) {
        return {}
      }
      return this.tabsList[this.tabsCurrent]
    },
    selectBrand() {
      if (!this.tabsList.length) {
        return ''
      }
      return this.tabsList[this.tabsCurrent]['code']
    },
    topStyle() {
      const marginTop = this.menuButton.bottom + 12 + 'px'
      return objectToStyle({
        height: marginTop,
        background: '#fff'
      })
    },
    mainStyle() {
      const marginTop = this.menuButton.bottom + 12 + 'px'
      return objectToStyle({
        height: `calc(100vh - ${marginTop})`
      })
    },
    // 用户拥有的营销线
    blcList() {
      return (this.userInfo?.belongMarketClassifyList || []).map((item) => item.belongMarketClassify)
    }
  },
  methods: {
    handlePath,
    async getSearchKeywordRecommend() {
      const { status, data } = await this.$http('home/getSearchKeywordRecommend', { type: 'super_guide_discovery' })
      if (status && data.length) {
        // 随机取数组中的一个显示
        this.placeholder = data[Math.floor(Math.random() * data.length)]
      }
    },
    handleSearch() {
      this.$jumpTo({ name: 'overall-search', params: { placeholder: encodeURIComponent(this.placeholder) } })
    },
    // 切换品牌
    async tabsClick(index) {
      if (this.tabsCurrent === index) {
        return
      }
      this.tabsCurrent = index
      this.initInstance()
    },
    // 检测是否已登录
    checkLogin() {
      const accessToken = this.$storage.getItem(ACCESS_TOKEN)
      return new Promise((resolve, reject) => {
        if (!accessToken) {
          Confirm({
            content: '用户未登录，当前功能包含公司内部资料及核心功能仅限于欧派集团及经销商员工使用, 是否去登录？',
            confirmText: '前往登录',
            cancelText: '暂不登录',
            confirm: () => {
              toLoginPage(true)
            }
          })
          return resolve(false)
        }
        return resolve(true)
      })
    },
    // 初始化套餐方案实例
    async initInstance() {
      this.content = []
      const { status, data } = await this.$http(
        'pricePackage/getCustomPageInfo',
        {
          pageType: 'discovery_page',
          brand: this.curTabInfo.code,
          belongClassify: this.curTabInfo?.blcValue || ''
        },
        {
          loading: '正在加载...'
        }
      )
      if (!status) {
        return
      }
      this.content = JSON.parse(data?.content || '[]')
    },
    // 获取名片信息和优惠宝用户信息
    async getBizcard() {
      try {
        const { status, data, message } = await this.$http('callingCard/getBizcard')
        if (!status) {
          uni.showToast({ title: message || '名片信息获取失败', icon: 'none' })
          return
        }
        if (data) {
          this.callingCardInfo = data
        }
      } catch (error) {
        console.error('名片获取', error)
      }
    },
    // 初始化经销商Tab
    async initTabs() {
      const brandList = await this.getBrandListByOrgId()

      // 获取事业部、营销线标识
      const getBlc = (blcList = []) => {
        return blcList.reduce((prev, next) => {
          if (this.blcList.includes(next)) {
            prev = next
          }
          return prev
        }, '')
      }

      // 根据所属事业部、营销线标识过滤
      let tabsList = defaultTab.reduce((prev, next) => {
        const blcValue = getBlc(next.blc)
        if (blcValue) {
          next.blcValue = blcValue
          prev.push(next)
        }
        return prev
      }, [])

      // 根据专业能力过滤
      tabsList = tabsList.reduce((prev, next) => {
        if (brandList.includes(next.code)) {
          prev.push(next)
        }
        return prev
      }, [])

      this.tabsList = tabsList
    },
    // 初始化集团人员Tab
    async initTabsToGroup() {
      // 获取事业部、营销线标识
      const getBlc = (blcList = []) => {
        return blcList.reduce((prev, next) => {
          if (this.blcList.includes(next)) {
            prev = next
          }
          return prev
        }, '')
      }

      // 根据所属事业部、营销线标识过滤
      const tabsList = defaultTab.reduce((prev, next) => {
        let blcValue = ''
        // 事业部、营销线不存在则为集团营销人员
        if (!this.blcList.length) {
          prev.push(next)
        } else {
          blcValue = getBlc(next.blc)
          if (blcValue) {
            next.blcValue = blcValue
            prev.push(next)
          }
        }
        return prev
      }, [])

      this.tabsList = tabsList
    },
    // 根据商场id获取专业能力
    async getBrandListByOrgId() {
      const { status, data, message } = await this.$http('common/getBrandListByOrgId', {
        orgId: this.userInfo?.orgId
      })
      if (!status) {
        this.$Toast(message || '品牌获取失败')
        return []
      }
      const brandList = data.reduce((prev, next) => {
        if (!prev.includes(next.brand)) {
          prev.push(next.brand)
        }
        return prev
      }, [])
      return brandList
    },
    // 获取mcs操作指引文章
    async getGuidanceListToMcs() {
      const catalogId = {
        UAT: '927995448131244033',
        PRO: '927993745936560161'
      }
      this.guidanceCatalogId = catalogId[env.nodeEnvType]
      const { status, data } = await this.$http('business/selectArticlePage', {
        searchType: 'mtds_superguide',
        catalogId: this.guidanceCatalogId
      })
      if (!status) {
        return
      }
      this.guidanceList = data.records
    },
    // 跳转到操作指引页
    async onGotoOperateTips() {
      await this.getGuidanceListToMcs()
      if (this.guidanceList.length) {
        this.$jumpTo({
          name: 'scene-operation-guidance',
          params: { articleId: this.guidanceList[0].id, title: this.guidanceList[0].title }
        })
      } else {
        this.$jumpTo({ name: 'scene-operation-guidance-List', params: { catalogId: this.guidanceCatalogId } })
      }
    }
  },
  async onLoad() {
    uni.hideTabBar({ animation: false })
    await waitForUserInfo()
    const orgId = this.userInfo?.orgId || ''
    // 是否属于直营商场
    const isDirectSales = this.blcList.some((item) => directSalesBlc.includes(item))
    if (isDirectSales) {
      this.tabsList = defaultTab
    } else if (orgId && orgId === '1') {
      await this.initTabsToGroup()
    } else if (orgId) {
      await this.initTabs()
    }
    // 组件在分包中 为了让分包组件加载更早
    showLoading('正在加载...')
    await asyncdDelay(500)
    // 初始化页面实例
    await this.initInstance()
    hideLoading()
    // 获取名片
    this.getBizcard()
    this.getSearchKeywordRecommend()
  }
}
</script>

<style scope lang="scss">
.findpage {
  .tabs-box {
    white-space: nowrap;
    width: 100%;
    .tabs {
      display: inline-block;
      padding: 6rpx 0 12rpx;
      border-bottom: 8rpx solid #fff;
      margin-right: 24rpx;
      font-size: 30rpx;
      box-sizing: border-box;
    }
    .active {
      font-size: 36rpx;
      font-weight: 500;
    }
  }
  .scroll-view {
    box-sizing: border-box;
    .search-box {
      .search {
        height: 70rpx;
        padding-left: 32rpx;
        background: #fff;
        border-radius: 35rpx;
        font-size: 28rpx;
        color: #999;
      }

      .operate-tips-btn {
        width: 165rpx;
        height: 70rpx;
        line-height: 70rpx;
        background: #4378ff;
        color: #fff;
        border-radius: 35rpx;
        font-weight: 400;
        font-size: 28rpx;
        text-align: center;
      }
    }
  }
}
</style>
