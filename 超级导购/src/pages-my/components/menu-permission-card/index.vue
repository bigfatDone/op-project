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
          <view class="content-left-bg">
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
          </view>
        </scroll-view>
      </view>
      <view class="content-right op-height-100" :style="{ width: leftTabListLenght ? 'calc(100% - 210rpx)' : '100%' }">
        <slot name="content-right"></slot>
      </view>
    </view>
  </view>
</template>
<script>
import { handlePath, queryToObject, btnCollector } from '@/utils/tools'

import MarketClassifyMenu from './market-classify-menu.vue'
import { mapGetters } from 'vuex'

export default {
  components: { MarketClassifyMenu },
  props: {
    menuPermission: {
      type: String,
      default: ''
    },
    customStyle: {
      type: String,
      default: ''
    },
    biType: {
      type: String,
      default: ''
    },
    currentBrand: {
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
      if (!this.menuDataList || !this.menuDataList.length) {
        return []
      }
      return this.menuDataList[0]?.children || []
    },
    leftTabListLenght() {
      return this.leftTabList.length
    }
  },
  methods: {
    // 主页面的onLoad事件触发子组件的自定义onLoad事件
    onLoadFn() {
      this.getUcPermissions()
    },
    biCollectFn() {
      if (this.biType) {
        btnCollector(`sale-tool-${this.biType}-click`)
      }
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
      console.log('clickMarketClassifyMenu item', item)
      console.log('clickMarketClassifyMenu index', index)
      this.currentMarketClassify = index
      this.leftTabList = item.children
      this.$nextTick(() => {
        this.currentLeftTab = 0
        this.confirmData()
      })
    },
    clickLeftTab(item, index) {
      if (this.currentLeftTab !== index) {
        this.currentLeftTab = index
        this.confirmData()
      }
    },
    // 获取产品模块UC权限
    async getUcPermissions() {
      if (!this.menuPermission) {
        this.$Toast('请传入权限标识')
        return
      }
      const { data } = await this.$http('common/ucMenuList', {
        menuPermission: this.menuPermission
      })
      this.menuDataList = data || []
      if (this.currentBrand && this.menuDataList.length) {
        const currentMarketClassify = this.marketClassifyList.findIndex((item) => {
          let permission = 'sale-tool-frontend/material/' + this.currentBrand
          if (this.currentBrand === 'brand_baunis_starhomes') {
            permission = 'sale-tool-frontend/material/brand_oppein'
          }
          return item.permission === permission
        })
        this.currentMarketClassify = currentMarketClassify
        if (currentMarketClassify === -1) {
          this.currentMarketClassify = 0
        }
      }
      this.confirmData()
    },
    confirmData() {
      this.biCollectFn()
      const currentData = this.leftTabList.length ? this.leftTabList[this.currentLeftTab] : {}
      currentData.paramData = queryToObject(currentData?.param)
      // 营销线菜单名称
      currentData.marketClassifyName = this.marketClassifyList[this.currentMarketClassify]?.name || ''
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
    .content-left-bg {
      background-color: #fff;
    }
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
