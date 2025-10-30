<template>
  <view class="pages__guileituijian-case op-height-100 op-flex op-flex-column">
    <view class="guileituijian-case__content op-flex op-height-100">
      <!-- 左边分类 -->
      <view class="content-left op-height-100" v-if="topTabList.length">
        <scroll-view scroll-y class="op-height-100">
          <view class="content-left-bg">
            <view
              class="content-left-item"
              :class="{
                active: tabIndex === index,
                'radius-right-top': tabIndex === index - 1,
                'radius-right-bottom': tabIndex === index + 1
              }"
              v-for="(item, index) in topTabList"
              :key="item.id"
              @click="topTabChange(index)"
            >
              <view :style="{ fontSize: calculateFontSize(item.name) }">
                {{ item.name }}
              </view>
              <view class="active-left-line" v-if="tabIndex === index"></view>
            </view>
            <view v-if="tabIndex === topTabList.length - 1" class="content-left-item radius-right-top"></view>
          </view>
        </scroll-view>
      </view>
      <view class="content-right op-flex-1 op-height-100 op-bg-fff">
        <scroll-view :scroll-top="scrollTop" scroll-y class="op-height-100">
          <template v-for="(item, index) in lv2List">
            <view class="category-box" :key="index">
              <view class="category-title" v-if="item.name">
                {{ item.name }}
              </view>
              <view class="category-list op-flex-xy-center op-flex-wrap op-flex-between">
                <view class="category-li" v-for="(cItem, cIndex) in item.children" :key="cIndex" @click="jumpToDetailList(item, cItem)">
                  <view class="op-flex-xy-center category-item">
                    <sl-image-custom
                      width="156rpx"
                      height="117rpx"
                      bgColor="transparent"
                      mode="aspectFit"
                      :src="cItem.picture"
                      :isPro="true"
                      radius="20rpx"
                    ></sl-image-custom>
                  </view>
                  <view class="name op-nowrap">{{ cItem.name }}</view>
                </view>
                <!-- 用来占位的 -->
                <template v-if="item.children && item.children.length">
                  <view class="category-li hide" v-for="otherItem in getFlexPerchLength(item.children.length, 3)" :key="otherItem"></view>
                </template>
              </view>
            </view>
          </template>
          <u-empty
            v-if="!loading && (!topTabList || !topTabList.length)"
            mode="list"
            text="暂无数据"
            icon="https://mtdsosscdn.oppein.com/empty/list.png"
          ></u-empty>
        </scroll-view>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { getFlexPerchLength, handlePath, btnCollector } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import env from '@/utils/env'
export default {
  data() {
    return {
      scrollListHeight: '100vh',
      DEFAULT_NO_DATA_IMAGE,
      snapshotJsonId: '887412087423930370',
      loading: true,
      topTabList: [],
      scrollTop: 0,
      tabIndex: 0
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    currentTabInfo() {
      return this.topTabList.length ? this.topTabList[this.tabIndex] : {}
    },
    lv2List() {
      return this.currentTabInfo ? this.currentTabInfo?.children : []
    }
  },
  methods: {
    getFlexPerchLength,
    // 根据字数计算字体大小
    calculateFontSize(str) {
      let fontSize = '30rpx'
      if (str && str.length > 5) {
        fontSize = '28rpx'
      }
      if (str && str.length > 6) {
        fontSize = '26rpx'
      }
      return fontSize
    },
    biCollectFn(e) {
      btnCollector(`sale-tool-guileituijian-case-index-click`, e)
    },
    // 获取空间列表数据
    async init() {
      this.loading = true
      const _categoryId = {
        UAT: '942457423942300000',
        PRO: '942457423942300000'
      }
      const { status, data, message } = await this.$http(
        'business/selectCatalogTreePerm',
        {
          id: _categoryId[env.nodeEnvType],
          hostUserId: this.userInfo?.id
        },
        { loading: '加载中' }
      )
      this.loading = false
      if (!status) {
        this.$Toast(message || '定制柜类加载失败')
        return
      }

      this.topTabList = data.children
    },
    jumpToDetailList(item, cItem) {
      this.$jumpTo({
        name: 'guileituijian-case-list',
        params: {
          catalogId: cItem.id,
          title: encodeURIComponent(`${this.currentTabInfo.name}-${item.name}-${cItem.name}`)
        }
      })
    },

    topTabChange(index) {
      this.tabIndex = index
      // scrollTop的值不变化 滚动组件不会滚动到顶 加个随机数就行了
      this.scrollTop = 0 + Math.random()
    }
  },
  async onLoad() {
    this.init()
  }
}
</script>

<style>
page {
  background: #f5f5f5;
}
</style>
<style lang="scss" scoped>
.pages__guileituijian-case {
  // height: 100vh;
  box-sizing: border-box;
  .guileituijian-case__content {
    min-height: 0;
    box-sizing: border-box;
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
        background-color: #f5f5f5;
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
      color: #333;
    }

    .category-box {
      .category-title {
        padding: 24rpx 20rpx 0 20rpx;
        font-size: 30rpx;
        font-family: PingFangSC-Medium, PingFang SC;
        font-weight: bold;
        color: #333333;
        line-height: 40rpx;
      }
      .category-list {
        padding: 0 12rpx;
        margin-top: 12rpx;
        .category-li {
          width: 33%;
          text-align: center;
          margin-bottom: 20rpx;
          &.hide {
            background-color: transparent;
          }
          .name {
            width: 156rpx;
            line-height: 42rpx;
            font-size: 24rpx;
            font-weight: 500;
            color: #666;
            text-align: center;
            margin: 16rpx auto 0;
          }
        }
        .category-item {
          width: 156rpx;
          height: 117rpx;
          margin: 0 auto;
          overflow: hidden;
          border-radius: 6rpx;
        }
      }
    }
  }
}
</style>
