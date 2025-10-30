<template>
  <view class="pages__group-product op-flex op-flex-column">
    <sl-navbar :showSearchBtn="false"></sl-navbar>

    <sl-search
      @onSearch="onSearch"
      placeholder="请搜索内容名称"
      v-model="keyword"
      clearabled
      bgColor="#F0F1F4"
      backgroundColor="#ffffff"
      padding="16rpx 24rpx 0 24rpx"
    >
      <view slot="right">
        <view class="messge-box" @click="toMessage(true, 'all')" v-if="countUDTotal">
          <u-icon name="bell" color="#000000" size="26px"></u-icon>
          <view class="message-num">
            <u-badge numberType="overflow" type="error" :value="countUDTotal" bgColor="#FF3141"></u-badge>
          </view>
        </view>
      </view>
    </sl-search>

    <!-- 品牌 dataList lv1Checked-->
    <Tabs v-model="lv1Checked" :list="dataList" center @change="dataListClick" v-if="dataList.length > 1" />

    <!-- 品类 lv2List lv2Checked -->
    <div class="op-bg-fff op-p-x-lg op-p-t-base">
      <u-scroll-list :indicator="false">
        <view
          class="market-classify-menu-item"
          v-for="(item, index) in lv2List"
          :key="index"
          :class="{ active: index === lv2Checked }"
          @click="lv2ListClick(item, index)"
        >
          {{ item.name }}
        </view>
      </u-scroll-list>
    </div>

    <view class="content op-height-100 op-flex op-m-t-base">
      <!-- 渠道 lv3List lv3Checked -->
      <view class="content-left op-height-100" v-if="lv3List.length">
        <scroll-view scroll-y class="op-height-100">
          <view class="content-left-bg">
            <view
              class="content-left-item"
              :class="{
                active: lv3Checked === index,
                'radius-right-top': index - 1 === lv3Checked,
                'radius-right-bottom': index + 1 === lv3Checked
              }"
              v-for="(item, index) in lv3List"
              :key="item.id"
              @click="clickLeftTab(item, index)"
            >
              <view :style="{ fontSize: calculateFontSize(item.name) }">
                {{ item.name }}
              </view>
              <view class="active-left-line" v-if="lv3Checked === index"></view>
            </view>
            <view v-if="lv3Checked === lv3List.length - 1" class="content-left-item radius-right-top"></view>
          </view>
        </scroll-view>
      </view>
      <!-- 类别 -->
      <view class="op-flex-1 op-height-100 op-bg-fff overflow-hidden" v-if="innerList.length">
        <scroll-view scroll-y class="op-height-100">
          <view class="inner-list">
            <template v-if="innerLoading">
              <view class="op-flex-xy-center">
                <sl-loading v-model="loading" text="正在加载..." backgroundColor="#fff" scale="0.8"></sl-loading>
              </view>
            </template>
            <template v-else>
              <view v-for="(item, index) in innerList" :key="index" class="inner-item op-m-b-lg" @click="goToPage(item)">
                <sl-image-custom
                  width="100%"
                  mode="widthFix"
                  :src="handlePath(item.picture, 800)"
                  v-if="showGroup(item.code) && item.show"
                ></sl-image-custom>
                <view
                  class="messge-box inner-item-count"
                  @click.stop="toMessage(false, item.code)"
                  v-if="showGroup(item.code) && item.show && item.countUD"
                >
                  <u-icon name="bell" color="#000000" size="23px"></u-icon>
                  <view class="message-num">
                    <u-badge numberType="overflow" type="error" :value="item.countUD" bgColor="#FF3141" :max="999"></u-badge>
                  </view>
                </view>
              </view>
            </template>
            <template v-if="!totalLength">
              <view class="op-flex-xy-center">
                <u-empty mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
              </view>
            </template>
          </view>
        </scroll-view>
      </view>
    </view>
  </view>
</template>
<script>
import { handlePath, getFlexPerchLength, type } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import Tabs from '../scenarioization/components/Tabs.vue'
import { mapGetters } from 'vuex'
import env from '@/utils/env'

import { stringify } from 'qs'

import { uniRequestPromise } from '@/utils/uniapi'
export default {
  components: { Tabs },
  data() {
    return {
      keyword: '',
      DEFAULT_NO_DATA_IMAGE,
      loading: '',
      dataList: [],
      lv1Checked: 0,
      lv2Checked: 0,
      lv3Checked: 0,
      innerLoading: false,
      innerList: [
        {
          name: '套系篇',
          label: '套系',
          countUD: 0,
          picture: `${env.ossUrl}/MTDS/sale-tool-frontend/images/scenarioization/set.png`,
          show: false,
          code: 'set'
        },
        {
          name: '产品篇',
          label: '产品',
          countUD: 0,
          picture: `${env.ossUrl}/MTDS/sale-tool-frontend/images/scenarioization/product.png`,
          show: false,
          code: 'product'
        },
        {
          name: '成品篇',
          label: '成品柜',
          countUD: 0,
          picture: `${env.ossUrl}/MTDS/sale-tool-frontend/images/scenarioization/finished.png`,
          show: false,
          code: 'finished'
        },
        {
          name: '材料篇',
          label: '材料',
          countUD: 0,
          picture: `${env.ossUrl}/MTDS/sale-tool-frontend/images/scenarioization/materials.png`,
          show: false,
          code: 'materials'
        },
        {
          name: '工艺篇',
          label: '工艺',
          countUD: 0,
          picture: `${env.ossUrl}/MTDS/sale-tool-frontend/images/scenarioization/technology.png`,
          show: false,
          code: 'technology'
        }
      ],
      countUDTotal: 0,
      totalLength: 4
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    lv2List() {
      return this.dataList && this.dataList.length ? this.dataList[this.lv1Checked]?.childList : []
    },
    lv3List() {
      return this.lv2List && this.lv2List.length ? this.lv2List[this.lv2Checked]?.childList : []
    },
    productChannelList() {
      return this.lv3List && this.lv3List.length ? this.lv3List[this.lv3Checked]?.productChannelList : []
    },
    // 老板 集团人员
    isBossOrGroupPerson() {
      return ['LaoBan'].includes(this.userInfo?.positionType) || this.userInfo?.orgId === '1'
    }
  },
  methods: {
    showGroup(code) {
      if (!this.lv2List.length) {
        return false
      }
      // 大家居不显示产品篇、成品篇
      return !((code === 'product' || code === 'finished') && this.lv2List[this.lv2Checked].type === 2)
    },
    getFlexPerchLength,
    handlePath(path, size = 512, flag = true) {
      return handlePath(path, size, flag)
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
    async initData() {
      if (this.loading === 'loading' || !this.userInfo?.id) {
        return
      }
      this.loading = 'loading'

      const { status, data, message } = await this.$http(
        'business/getPLMBrandTree',
        {
          userId: this.userInfo?.id || ''
        },
        { loading: '正在加载' }
      )
      if (!status) {
        this.loading = 'nomore'
        this.$Toast(message || '数据获取失败')
        return
      }
      this.dataList = data

      // 全局搜索页需要用到
      this.$storage.setItem('groupProductList', this.dataList)

      this.dataListClick({
        index: this.lv1Checked,
        ...this.dataList[this.lv1Checked]
      })
      this.loading = 'success'
    },
    async dataListClick(e) {
      this.lv1Checked = e.index
      this.lv2Checked = 0
      this.lv3Checked = 0
      this.initSumShow()
    },
    lv2ListClick(item, index) {
      this.lv2Checked = index
      this.lv3Checked = 0
      this.initSumShow()
    },
    clickLeftTab(item, index) {
      this.lv3Checked = index
      this.initSumShow()
    },

    async initSumShow() {
      this.handleFrontend()
      // 获取全部渠道文件统计
      await this.getProductFileViewSums(true)
      // 获取当前选中渠道文件统计
      this.getProductFileViewSums(false)
    },
    async handleFrontend() {
      // 判断有无数据进行展示
      const UCCodes = this.productChannelList.map((item) => item.productChannelCode)
      const reqParams = {
        UCCodes
      }
      this.innerLoading = true
      this.totalLength = 0
      const { Msg, Data, Succeed } = await uniRequestPromise({
        url: `${env.plmGateway}/Products/OpenSearchSum?${stringify(reqParams, { arrayFormat: 'repeat' })}`,
        method: 'get'
      })
      this.innerLoading = false

      Data.forEach((item) => {
        this.innerList.forEach((tab) => {
          if (tab.label === item.Key) {
            tab.show = !!item.Count
            this.totalLength = this.totalLength + item.Count
          }
        })
      })
    },
    async getProductFileViewSums(isAll = false) {
      let UCCodes = []
      if (isAll) {
        UCCodes = this.$storage.getItem('channel_PLM')
      } else {
        UCCodes = this.productChannelList.map((item) => item.productChannelCode)
      }
      const reqParams = {
        UserName: this.userInfo?.account,
        UCCodes
      }
      // 老板 集团人员看全部 不传hasPrice
      !this.isBossOrGroupPerson && (reqParams.HasPrice = false)
      const { Data } = await uniRequestPromise({
        url: `${env.plmGateway}/Files/GetProductFileViewSums?${stringify(reqParams, { arrayFormat: 'repeat' })}`,
        method: 'get'
      })
      if (Data && Data.length) {
        if (isAll) {
          const item = Data.find((item) => item.Key === '文件总数')
          this.countUDTotal = item.CountUD
        } else {
          Data.forEach((item) => {
            this.innerList.forEach((tab) => {
              if (tab.label === item.Key) {
                tab.countUD = item.CountUD
              }
            })
          })
        }
      }
    },
    setChannelPLMSelect() {
      const select = {
        brandName: this.dataList[this.lv1Checked].name,
        categoryName: this.lv2List[this.lv2Checked].name,
        channelName: this.lv3List[this.lv3Checked].name
      }
      this.$storage.setItem('channel_PLM_select', select)
    },
    goToPage(item) {
      const isBigHome = this.lv2List[this.lv2Checked].type === 2
      const categoryName = this.lv2List[this.lv2Checked].name
      const channelUCCodes = this.productChannelList.map((item) => item.productChannelCode).join(',')
      const params = {
        channelUCCodes,
        channelName: categoryName + this.lv3List[this.lv3Checked].name,
        type: item.code
      }
      if (isBigHome) {
        const productChannelList = this.productChannelList.map((item) => {
          return {
            name: item.categoryName,
            code: item.productChannelCode
          }
        })

        params.categoryList = JSON.stringify(productChannelList)
      }
      this.setChannelPLMSelect()
      const routeName = ['finished', 'product', 'set'].includes(item.code) ? 'group-product-productList' : 'group-product-defaultList'
      this.$jumpTo({ name: routeName, params })
    },
    toMessage(isAll = false, type = 'all') {
      if (isAll) {
        this.$storage.setItem('channel_PLM_select', null)
      } else {
        this.setChannelPLMSelect()
      }
      this.$jumpTo({
        name: 'group-product-announcement',
        params: {
          type
        }
      })
    },
    onSearch() {
      // 首页搜索默认全部
      const select = null
      this.$storage.setItem('channel_PLM_select', select)
      this.$jumpTo({ name: 'group-product-gSearch', params: { keyword: this.keyword } })
    },
    async getAllProductChannelList() {
      const { status, data } = await this.$http('business/getAllProductChannelList', {
        userId: this.userInfo?.id || ''
      })
      if (status && data) {
        this.$storage.setItem('channel_PLM', data)
      }
    }
  },
  async onLoad(query) {
    // 获取当前商场渠道编码缓存
    await this.getAllProductChannelList()
  },
  onShow() {
    this.initData()
  }
}
</script>

<style lang="scss" scoped>
.pages__group-product {
  height: 100vh;
  box-sizing: border-box;
  background-color: #f1f3f5;
  .search-btn {
    height: 60rpx;
    border-radius: 35rpx;
    font-size: 24rpx;
    color: #a4a4a4;
    background-color: #f1f1f1;
    .left {
      margin-left: 32rpx;
      margin-right: 16rpx;
    }
  }

  .market-classify-menu-item {
    min-width: 164rpx;
    height: 64rpx;
    line-height: 64rpx;
    padding: 0 10rpx;
    background-color: #f5f5f5;
    border-radius: 40px;
    margin-right: 16rpx;
    font-size: 28rpx;
    font-weight: 400;
    color: #333;
    text-align: center;
    &.active {
      background-color: #d1deff;
      font-weight: 500;
      color: #4378ff;
    }
  }

  .content {
    min-height: 0;
  }
  .content-left {
    width: 214rpx;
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
    background-color: #fff;
  }
}

.inner-list {
  padding: 24rpx;
}

.overflow-hidden {
  overflow: hidden;
}

.messge-box {
  position: relative;
  padding: 0 24rpx 0 4rpx;
  .message-num {
    position: absolute;
    top: -14rpx;
    right: 0rpx;
  }
}
.inner-item {
  position: relative;
  .inner-item-count {
    position: absolute;
    top: 40rpx;
    left: 160rpx;
  }
}
</style>
