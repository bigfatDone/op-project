<template>
  <view class="pages-material__home">
    <LeftMenuLayout>
      <view slot="head">
        <sl-navbar searchType="BRAND_CULTURE"></sl-navbar>
      </view>
      <view slot="content-left" class="content-left">
        <view class="content-left-bg">
          <view
            class="sidebar__item1 op-relative"
            :class="{
              active: lv1Checked === index
            }"
            v-for="(item, index) in lv1List"
            :key="item.id"
          >
            <view
              class="sidebar__item1-text op-flex-x-center"
              :style="{ fontSize: calculateFontSize(item.name) }"
              @click="lv1ItemClick(item, index)"
            >
              {{ item.name }}
              <view class="arrow op-flex">
                <u-icon v-if="lv1Checked === index" name="arrow-up-fill" size="12" color="#000"></u-icon>
                <u-icon v-else name="arrow-down-fill" size="12" color="#000"></u-icon>
              </view>
              <view class="active-left-line" v-if="lv1Checked === index"></view>
            </view>

            <view class="mt-[0.12rem]" v-show="item.show">
              <view
                class="sidebar__item2 op-nowrap"
                :style="{ fontSize: calculateFontSize(cItem.name) }"
                v-for="(cItem, cIndex) in item.children"
                :class="{ active: lv1Checked === index && lv2Checked === cIndex }"
                :key="cItem.id"
                @click="lv2ItemClick(cItem, cIndex, index)"
              >
                {{ cItem.name }}
              </view>
            </view>

            <div v-if="chargingFnDisabled && item.expandInfoData.businessType === 'cloud-stroll'" class="vip-tag"></div>
          </view>
          <!-- <view v-if="lv1Checked === list.length - 1" class="content-left-item radius-right-top"></view> -->
        </view>
      </view>
      <view slot="content-right" class="op-width-100 op-height-100 op-flex-y">
        <view v-if="lv3List && lv3List.length > 0" class="catalog-box">
          <div class="lv3-box">
            <sl-u-tabs
              :list="lv3List"
              lineWidth="30rpx"
              line-height="2"
              lineColor="#4378ff"
              :activeStyle="{
                color: '#4378ff',
                fontWeight: '600'
              }"
              :inactiveStyle="{
                color: '#333',
                fontWeight: '400'
              }"
              itemStyle="height: 94rpx;"
              :current="lv3Checked"
              @change="lv3ItemClick"
            ></sl-u-tabs>
          </div>
          <Catalog :list="lv4List" v-model="lv4Checked" v-if="lv4List.length" @item-click="lv4ItemClick"></Catalog>
        </view>
        <view class="scroll-box op-flex-1">
          <scroll-view
            scroll-y="true"
            :scroll-top="scrollTop"
            :scroll-with-animation="true"
            :scroll-anchoring="true"
            @scrolltolower="reachBottom"
            class="op-bg-fff op-height-100"
          >
            <view class="op-p-x-20">
              <view v-for="(item, index) in articleList" :key="index">
                <CaseItem :marketClassify="marketClassify" :item="item" :itemStyle="itemStyle"></CaseItem>
              </view>
              <view class="op-p-b-10">
                <u-loadmore
                  v-if="loading === 'loading' || (loading !== 'loading' && articleList.length)"
                  :status="loading"
                  loading-text="努力加载中"
                  loadmore-text="轻轻上拉"
                  nomore-text="我是有底线的"
                  bgColor="transparent"
                />
              </view>
              <u-empty
                v-if="(!articleList || !articleList.length) && loading !== 'loading'"
                mode="list"
                text="暂无数据"
                icon="https://mtdsosscdn.oppein.com/empty/list.png"
              ></u-empty>
            </view>
          </scroll-view>
        </view>
      </view>
    </LeftMenuLayout>
    <FindpageSharePopup :shareData="shareData"></FindpageSharePopup>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import { handlePath, pageCollector, decodeURIComponentString, deepClone } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import env from '@/utils/env'
import { objectToStyle, handleMcsData } from '@/utils/tools.js'

import LeftMenuLayout from '@/pages-my/components/left-menu-layout/index.vue'
import Catalog from '@/pages-my/components/catalog/index.vue'
import CaseItem from '@/components/business/case-scroll-list/item.vue'
import FindpageSharePopup from '@/root-components/findpage-share-popup'

export default {
  components: { LeftMenuLayout, CaseItem, Catalog, FindpageSharePopup },
  data() {
    return {
      // 默认占位图
      DEFAULT_NO_DATA_IMAGE: DEFAULT_NO_DATA_IMAGE,
      // 加载状态
      loading: 'loadmore',
      params: {
        pageNo: 1,
        pageSize: 10,
        categoryId: ''
      },
      mcsParams: {
        articleStatus: 'published',
        searchType: 'mtds_superguide',
        sortList: [],
        wechatContent: '',
        tagBrandList: [],
        tagCategoryList: [],
        pageNo: 1,
        pageSize: 10,
        catalogIdList: [],
        catalogId: '',
        tagList: []
      },
      total: 0,
      scrollTop: 0,
      // 列表数据
      articleList: [],
      currentBrand: '',
      // 左边菜单
      lv1List: [],
      // 当前激活左边菜单
      lv1Checked: 0,
      lv2Checked: 0,
      lv3Checked: 0,
      lv4Checked: 0,
      activeCode: '',
      // 当前选择的目录id
      curCatalogId: '',
      itemStyle: objectToStyle({
        border: '2rpx solid #E9E9E9',
        borderRadius: '16rpx'
      })
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'chargingFnDisabled']),
    leftMenuCurItem() {
      return this.lv1List?.[this.lv1Checked]
    },
    lv2List() {
      return this.lv1List[this.lv1Checked]?.children || []
    },
    lv3List() {
      return this.lv2List[this.lv2Checked]?.children || []
    },
    lv4List() {
      return this.lv3List[this.lv3Checked]?.children || []
    },
    marketClassify() {
      let marketClassify = ''
      console.log('marketClassify this.currentBrand', this.currentBrand)
      if (this.currentBrand === 'brand_oboli') {
        marketClassify = 'ouboli'
      } else if (this.currentBrand === 'brand_oboni') {
        marketClassify = 'ouboni'
      }
      return marketClassify
    },
    shareData() {
      console.log('shareData this.currentBrand', this.currentBrand)
      return {
        fromFindpageToModule: 'brand-culture',
        isOboli: this.currentBrand === 'brand_oboli' ? 'yes' : '',
        isOboni: this.currentBrand === 'brand_oboni' ? 'yes' : '',
        currentBrand: this.currentBrand,
        marketClassify: this.marketClassify
      }
    }
  },
  methods: {
    handlePath(path, size = 1440) {
      return handlePath(path, size, false)
    },
    // 获取分类目录
    async getCatalog() {
      const hostUserId = this.userInfo?.id || ''
      if (!hostUserId) {
        return
      }
      // mcs - 超级导购大屏 - 品牌实力
      const catalogIdConfig = {
        UAT: '2026201737914789888',
        PRO: '2026201737914789888'
      }
      const { status, data, message } = await this.$http('business/selectCatalogTreePerm', {
        id: catalogIdConfig[env.nodeEnvType],
        hostUserId
      })
      if (!status) {
        return this.$Toast(message || '目录获取失败')
      }
      if (data.children) {
        const _children = handleMcsData(data.children)
        // 云逛总部只展示一级目录
        const cloudStroll = _children.find((item) => item.expandInfoData.businessType === 'cloud-stroll')
        if (cloudStroll) {
          cloudStroll.children = []
        }
        this.lv1List = _children.map((x) => ({ ...x, show: true }))
        if (this.activeCode) {
          this.lv1Checked = this.lv1List.findIndex((item) => item.code === this.activeCode)
        }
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
    lv1ItemClick(item, index) {
      if (item.expandInfoData.businessType !== 'cloud-stroll') {
        item.show = !item.show
        this.getArticleList(1)
      } else if (this.lv1Checked === index) {
        item.show = !item.show
      } else {
        this.lv1Checked = index
        this.lv2Checked = 0
        this.lv3Checked = 0
        this.lv4Checked = 0
        this.getArticleList(1)
      }
    },
    lv2ItemClick(item, index, lv1Index) {
      this.lv1Checked = lv1Index
      this.lv2Checked = index
      this.lv3Checked = 0
      this.lv4Checked = 0
      this.getArticleList(1)
    },
    lv3ItemClick(item) {
      this.currentBrand = item?.expandInfoData?.brand
      this.lv3Checked = item.index
      this.lv4Checked = 0
      this.getArticleList(1)
    },
    lv4ItemClick(item) {
      this.lv4Checked = item.index
      this.getArticleList(1)
    },
    // 获取目录id
    getCatalogId() {
      let catalogId = ''
      if (this.lv4List.length) {
        catalogId = this.lv4List[this.lv4Checked].id
      } else if (this.lv3List.length) {
        catalogId = this.lv3List[this.lv3Checked].id
      } else if (this.lv2List.length) {
        catalogId = this.lv2List[this.lv2Checked].id
      } else if (this.lv1List.length) {
        catalogId = this.lv1List[this.lv1Checked].id
      }
      this.curCatalogId = catalogId
    },
    async getArticleList(pageNo = 1) {
      this.getCatalogId()
      if (this.loading === 'loading') {
        return
      }
      if (!this.curCatalogId) {
        console.error('catalogId不存在')
        return
      }
      if (pageNo === 1) {
        this.articleList = []
      }
      this.loading = 'loading'
      let params = {}
      let api = 'material/materialArticlePage'
      if (this.leftMenuCurItem.expandInfoData.businessType === 'cloud-stroll') {
        params = deepClone(this.mcsParams)
        params.catalogId = this.curCatalogId
        // 云逛总部无法分页加载 默认加载99条
        params.pageSize = 99
        api = 'business/selectArticlePage'
      } else {
        this.params.pageNo = pageNo
        params = deepClone(this.params)
        params.categoryId = this.curCatalogId
      }
      params.pageNo = pageNo

      const { status, data } = await this.$http(api, params)
      if (!status) {
        return
      }
      let list = []
      if (this.leftMenuCurItem.expandInfoData.businessType === 'cloud-stroll') {
        list = (data.records || []).reduce((prev, next) => {
          const content = next?.content ? JSON.parse(next?.content || '{}') : {}
          prev.push({
            ...next,
            url: next.coverImage && handlePath(next.coverImage),
            type: 'FULL_VIEW',
            fullViewUrl: content.fullViewUrl
          })
          return prev
        }, [])
      } else {
        list = (data.records || []).reduce((prev, next) => {
          prev.push({
            ...next,
            title: next.name || '',
            biType: 'brand-culture'
          })
          return prev
        }, [])
      }
      this.total = data?.total || 0
      this.articleList = pageNo === 1 ? list : this.articleList.concat(list)
      this.loading = this.articleList.length < this.total ? 'loadmore' : 'nomore'
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.articleList.length < this.total) {
        this.getArticleList(this.params.pageNo + 1)
      }
    }
  },
  // 下拉刷新
  async onPullDownRefresh() {
    await this.getArticleList(1)
    uni.stopPullDownRefresh()
  },
  async onLoad(query) {
    pageCollector('sale-tool-frontend/brand-culture', query)
    this.activeCode = query.code
    const title = query.title ? query.title : '品牌实力'
    wx.setNavigationBarTitle({
      title: decodeURIComponentString(title)
    })
    await this.getCatalog()

    if (query?.lv1Checked) {
      this.lv1Checked = Number(query?.lv1Checked)
    }
    if (query?.lv2Checked) {
      this.lv2Checked = Number(query?.lv2Checked)
    }
    if (query?.lv1Id) {
      const index = this.lv1List.findIndex((item) => item.id === query?.lv1Id)
      this.lv1Checked = index > -1 ? index : 0
    }
    if (query?.lv2Id) {
      const index = this.lv2List.findIndex((item) => item.id === query?.lv2Id)
      this.lv2Checked = index > -1 ? index : 0
    }

    this.getArticleList(1)
  },
  onShow() {
    uni.hideTabBar({ animation: false })
  }
}
</script>

<style lang="scss" scoped>
/deep/ .u-scroll-list {
  padding: 0 !important;
}
.content-left {
  background: #fff;
}
.catalog-box {
  padding: 20rpx 30rpx;
  width: 100%;
  box-sizing: border-box;
  .lv3-box {
    margin-left: -30rpx;
    margin-bottom: 10rpx;
  }
}
.scroll-box {
  overflow: hidden;
}
.content-left-bg {
  border-top-right-radius: 24rpx;
  background-color: #f2f2f2;
  overflow: hidden;
  .sidebar__item1 {
    font-size: 28rpx;
    font-weight: 400;
    color: #333;
    text-align: center;
    &-text {
      height: 100rpx;
      line-height: 100rpx;
      .arrow {
        margin-left: 10rpx;
      }
    }
    &.active {
      font-weight: 600;
      background-color: #f8f8f8;
    }
    .sidebar__item2 {
      height: 80rpx;
      line-height: 80rpx;
      font-size: 24rpx;
      font-weight: 400;
      &.active {
        color: #4378ff;
        font-weight: 600;
        background: #ebf1ff;
      }
    }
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
      // .active-left-line {
      //   width: 8rpx;
      //   background-color: #4378ff;
      //   position: absolute;
      //   top: 0;
      //   bottom: 0;
      //   left: 0;
      // }
    }
  }
}
</style>
