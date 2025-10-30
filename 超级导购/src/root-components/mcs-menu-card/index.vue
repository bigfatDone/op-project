<template>
  <view class="menu-permission-card op-flex op-flex-column" :style="customStyle">
    <!-- 头部插槽 -->
    <view class="head">
      <slot name="head"></slot>
    </view>
    <!-- 事业线菜单 -->
    <view v-if="marketClassifyList.length">
      <MarketClassifyMenu
        :data="marketClassifyList"
        :current="currentMarketClassify"
        :showLabel="true"
        @onClick="clickMarketClassifyMenu"
      ></MarketClassifyMenu>
    </view>
    <!-- 内容部分 -->
    <view class="content op-height-100 op-flex">
      <!-- 左边分类 -->
      <view class="content-left op-height-100" v-if="leftTabList.length">
        <scroll-view scroll-y="true" class="op-height-100">
          <view
            class="content-left-item"
            :class="{
              active: currentLeftTab === index,
              'radius-right-top': index - 1 === currentLeftTab,
              'radius-right-bottom': index + 1 === currentLeftTab
            }"
            v-for="(item, index) in leftTabList"
            :key="item.id"
            @click="clickLeftTab(item, index)"
          >
            <view :style="{ fontSize: calculateFontSize(item.name) }">
              {{ item.name }}
            </view>
            <view class="active-left-line" v-if="currentLeftTab === index"></view>
          </view>
          <view v-if="currentLeftTab === leftTabList.length - 1" class="content-left-item radius-right-top"></view>
        </scroll-view>
      </view>
      <view class="content-right op-height-100" :style="{ width: leftTabListLenght ? 'calc(100% - 210rpx)' : '100%' }">
        <slot name="content-right"></slot>
      </view>
    </view>
  </view>
</template>
<script>
// 基于MCS目录的菜单权限卡片
// 结构：
// 顶部插槽
// 顶部事业线（品牌品类）
// 左边菜单 - 右边内容List
import { handlePath, btnCollector, isJSON } from '@/utils/tools'
import { getCurPage } from '@/utils/uniapi'

import MarketClassifyMenu from './market-classify-menu.vue'
import { mapGetters } from 'vuex'

export default {
  components: { MarketClassifyMenu },
  props: {
    categoryId: {
      type: String,
      default: ''
    },
    customStyle: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      labelListChildren: [],
      // 菜单List 根据UC权限获取
      menuDataList: [],
      // 当前激活所属营销线下标
      currentMarketClassify: 0,
      // 当前激活左边菜单
      currentLeftTab: 0,
      // 左边菜单
      leftTabList: []
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    // 营销线标识
    marketClassifyList() {
      return this.menuDataList?.[0]?.children || []
    },
    leftTabListLenght() {
      return this.leftTabList.length
    }
  },
  mounted() {
    // 组件加载完成初始化
    this.onLoadFn()
  },
  methods: {
    // 主页面的onLoad事件触发子组件的自定义onLoad事件
    onLoadFn() {
      this.getCatalogTreePerm()
    },
    // 根据字数计算字体大小
    calculateFontSize(str) {
      let fontSize = '28rpx'
      if (str && str.length > 5) {
        fontSize = '26rpx'
      }
      if (str && str.length > 6) {
        fontSize = '24rpx'
      }
      return fontSize
    },
    handlePath(path) {
      return handlePath(path, 720, true)
    },
    // 点击营销线事件
    clickMarketClassifyMenu({ item, index }) {
      this.currentMarketClassify = index
      this.leftTabList = item.children
      this.$nextTick(() => {
        this.currentLeftTab = 0
        this.confirmData()
      })
    },
    // 点击左边菜单事件
    clickLeftTab(item, index) {
      if (this.currentLeftTab !== index) {
        this.currentLeftTab = index
        this.confirmData()
      }
    },
    // 获取目录
    async getCatalogTreePerm() {
      if (!this.categoryId) {
        this.$Toast('请传入目录标识')
        return
      }
      const { status, data, message } = await this.$http('business/selectCatalogTreePerm', {
        id: this.categoryId,
        hostUserId: this.userInfo?.id
      })
      if (!status) {
        return this.$Toast(message || '目录获取失败')
      }
      const _menuDataList = [data]
      // mcs-目录-目录标识: includes=oppein,oboli,oboni
      // includes：针对C端小程序目录展示的规则，存在则展示。
      // const filterIncludes = (menuList = []) => {
      //   return menuList.reduce((prev, next) => {
      //     const _expandInfo = isJSON(next?.expandInfo) ? JSON.parse(next?.expandInfo || '{}') : {}
      //     const includes = _expandInfo?.includes || []
      //     next.children = filterIncludes(next?.children || [])
      //     if (!includes.length) {
      //       prev.push(next)
      //     } else if (includes.includes('oppein')) {
      //       prev.push(next)
      //     }
      //     return prev
      //   }, [])
      // }

      // 根据页面传入的currentBrand获取菜单对应下标
      const currentBrand = getCurPage()?.options?.currentBrand
      currentBrand && this.getMenuIndex(currentBrand, _menuDataList?.[0]?.children || [])

      // C端小程序需要过滤
      // this.menuDataList = filterIncludes(_menuDataList)
      // B端不需要
      this.menuDataList = _menuDataList

      // 获取左边菜单
      this.leftTabList = _menuDataList[0]?.children[0]?.children || []
    },
    // 获取菜单对应下标
    getMenuIndex(currentBrand, marketClassifyList) {
      if (!currentBrand) {
        return
      }
      let currentMarketClassify = 0
      const currentLeftTab = 0
      currentMarketClassify = marketClassifyList.findIndex((item) => {
        const _expandInfo = isJSON(item?.expandInfo) ? JSON.parse(item?.expandInfo || '{}') : {}
        const _brand = _expandInfo?.brand || ''
        return currentBrand === _brand
      })

      this.currentMarketClassify = currentMarketClassify < 0 ? 0 : currentMarketClassify
      this.currentLeftTab = currentLeftTab < 0 ? 0 : currentLeftTab
    },
    confirmData() {
      const currentData = this.leftTabList.length ? this.leftTabList[this.currentLeftTab] : {}
      // 点击事件埋点
      btnCollector(`mcs-menu-card-click-${currentData?.id}`)
      // 顶部营销线目录名称
      currentData.marketClassifyName = this.marketClassifyList[this.currentMarketClassify]?.name || ''
      // 顶部营销线目录拓展字段
      const _marketClassifyExpandInfo = this.marketClassifyList[this.currentMarketClassify]?.expandInfo
      currentData.marketClassifyExpandInfo = isJSON(_marketClassifyExpandInfo) ? JSON.parse(_marketClassifyExpandInfo || '{}') : {}
      // 左边菜单目录拓展字段
      const _expandInfo = currentData?.expandInfo
      currentData.expandInfo = isJSON(_expandInfo) ? JSON.parse(_expandInfo || '{}') : {}
      this.$emit('confirm', {
        status: !!currentData,
        data: currentData
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.menu-permission-card {
  height: 100vh;
  box-sizing: border-box;
  .content {
    min-height: 0;
  }
  .content-left {
    width: 210rpx;
    background-color: #f1f3f5;
    .content-left-item {
      font-size: 28rpx;
      font-weight: 400;
      color: #666;
      height: 100rpx;
      line-height: 100rpx;
      text-align: center;
      background-color: #f1f3f5;
      &.radius-right-top {
        border-top-right-radius: 16rpx;
      }
      &.radius-right-bottom {
        border-bottom-right-radius: 16rpx;
      }
      &.active {
        background-color: #fff;
        color: #4378ff;
        font-weight: 600;
        position: relative;
        .active-left-line {
          width: 8rpx;
          background-color: #4378ff;
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0;
        }
      }
    }
  }
  .content-right {
    width: calc(100% - 210rpx);
    background-color: #fff;
  }
}
</style>
