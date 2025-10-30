<template>
  <div class="group-product__list">
    <sl-navbar :showSearchBtn="false" id="navBox" :title="navTitle"></sl-navbar>
    <div class="head">
      <sl-search
        @onSearch="onSearch"
        placeholder="请搜索内容名称"
        v-model="keyword"
        clearabled
        bgColor="#F0F1F4"
        backgroundColor="#ffffff"
        padding="16rpx 24rpx 0 24rpx"
      ></sl-search>
    </div>
    <div class="tabs">
      <DefaultTagScreen
        :loading="loading"
        @confirm="handleSearch"
        @moreChange="handleMoreChange"
        :type="type"
        :categoryList="categoryList"
        :uCCodes="channelUCCodes"
      ></DefaultTagScreen>
    </div>
    <sl-scroll-list
      ref="scrollList"
      :list="dataList"
      :total="frontendCategoryListParams.length"
      :loading="loading"
      @reachBottom="reachBottom"
    >
      <template slot="content" v-if="dataList.length">
        <view v-for="(item, index) in dataList" :key="index">
          <view v-if="item.list && item.list.length" class="op-p-20">
            <view class="op-flex op-flex-between op-flex-y-center op-m-b-lg" style="font-size: 28rpx; color: #333333">
              <view>{{ item.name }}({{ item.total }})</view>
              <view @click="viewMore(item)" v-if="item.list && item.list.length" style="font-size: 24rpx; color: #666666">更多></view>
            </view>
            <view class="scroll-list" v-if="item.list && item.list.length">
              <Item
                class="scroll-list-item op-flex-self-stretch"
                v-for="(child, childIndex) in item.list"
                :item="child"
                :key="childIndex"
                :isBigHome="!!categoryList.length"
                :isRelated="false"
                :isOneChannel="channelUCCodes.split(',').length === 1"
                :type="type"
                @onDetail="toDetail"
                @onHistory="toHistory"
              ></Item>
            </view>
            <view
              v-if="item.list && item.list.length"
              style="text-align: center; color: #4378ff; font-size: 22rpx"
              class="op-m-t-lg"
              @click="viewMore(item)"
            >
              查看更多 >
            </view>
            <view v-else style="text-align: center; font-size: 26rpx; color: #666666" class="op-m-t-lg">暂无数据</view>
          </view>
        </view>
        <view
          v-if="dataLength === 0 && loading !== 'loading'"
          style="text-align: center; font-size: 26rpx; color: #666666; height: 120rpx; line-height: 120rpx"
          class="op-m-t-lg"
        >
          暂无数据
        </view>
      </template>
    </sl-scroll-list>
  </div>
</template>
<script>
import DefaultTagScreen from './components/default-tag-screen.vue'

import Item from './components/item.vue'

import { handlePathV2, formatDate } from '@/utils/tools'
import { mapGetters } from 'vuex'

import env from '@/utils/env'

import { stringify } from 'qs'

import { uniRequestPromise } from '@/utils/uniapi'

export default {
  components: { DefaultTagScreen, Item },
  data() {
    return {
      navTitle: '欧派零售-工艺篇',
      dataList: [],
      total: 0,
      loading: '',
      keyword: '',
      navBoxHeight: 0,
      type: 'technology',
      // 渠道编码 首页传入
      channelUCCodes: '',
      // 品类 大家居特有 首页获取
      categoryList: [],
      // 请求参数
      frontendCategoryListParams: [],
      requestPages: 1,
      dataLength: 0,
      // 选中状态
      productStatuses: '',
      isNewProduct: '0'
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    // 老板 集团人员看全部 不传hasPrice
    isBossOrGroupPerson() {
      return ['LaoBan'].includes(this.userInfo?.positionType) || this.userInfo?.orgId === '1'
    }
  },
  methods: {
    handlePath(path, size = 1024) {
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.loading === 'loading') {
        return
      }
      if (this.dataList.length < this.frontendCategoryListParams.length) {
        this.requestPages++
        const params = this.frontendCategoryListParams[this.requestPages - 1]
        this.getDDataList(params)
      }
    },

    async getDDataList(reqParams = {}) {
      if (this.loading === 'loading') {
        return
      }
      this.loading = 'loading'
      const now = new Date()
      const params = {
        ...reqParams,
        groupType: this.type === 'technology' ? '工艺' : '材料',
        // 统计文件未读
        userName: this.userInfo?.account,
        // 最近一年是否变更
        updatedOnStart: formatDate(now.setFullYear(now.getFullYear() - 1), 'yyyy-MM-dd'),
        updatedOnEnd: formatDate(now, 'yyyy-MM-dd'),
        pageIndex: 1,
        pageSize: 4
      }
      // 老板 集团人员看全部 不传hasPrice
      !this.isBossOrGroupPerson && (params.hasPrice = false)

      this.categoryList.length && (params.isBigHome = true)

      delete params.name
      delete params.code

      const { Msg, Data, TotalCount, Succeed } = await uniRequestPromise({
        url: `${env.plmGateway}/Products/SearchFrontendCategoryProducts?${stringify(params, { arrayFormat: 'repeat' })}`,
        method: 'get'
      })

      this.loading = 'success'
      const item = {
        code: reqParams.code,
        name: reqParams.name,
        channelUCCodes: reqParams.channelUCCodes,
        total: 0,
        list: []
      }

      if (!Succeed) {
        this.loading = 'error'
        this.$Toast(Msg || '列表获取失败')
        return item
      }

      if (Data) {
        item.total = TotalCount
        item.list = Data || []
      }
      this.dataList.push(item)
      this.dataLength = this.dataLength + item.list.length

      if (this.dataList.length >= this.frontendCategoryListParams.length) {
        return
      }
      // 一页三条
      if (this.dataLength < 3 * this.requestPages || (this.requestPages === 1 && this.dataLength >= 3)) {
        this.requestPages++

        const params = this.frontendCategoryListParams[this.requestPages - 1]
        this.getDDataList(params)
      }
    },
    toDetail(item) {
      const params = {
        id: item.Oid,
        uCCodes: this.channelUCCodes,
        type: this.type,
        isBigHome: this.categoryList.length ? '1' : '0',
        isRelated: '0',
        productStatuses: this.productStatuses,
        isNewProduct: this.isNewProduct
      }
      this.$jumpTo({
        name: 'group-product-defaultDetails',
        params
      })
    },
    toHistory(item) {
      const params = {
        uCCodes: this.channelUCCodes,
        productCode: item.ProductCode
      }
      this.$jumpTo({
        name: 'group-product-announcement-history',
        params
      })
    },
    onSearch() {
      const params = {
        keyword: this.keyword
      }
      this.$jumpTo({ name: 'group-product-gSearch', params })
    },

    async handleSearch(params) {
      console.log('params', params)
      this.productStatuses = params.productStatuses.join(',')
      this.isNewProduct = params.isNewProduct ? '1' : '0'
      this.dataList = []
      this.requestPages = 1
      this.dataLength = 0

      const queue = params.frontendCategoryList || []

      this.frontendCategoryListParams = []

      for (let i = 0; i < queue.length; i++) {
        const reqParams = {
          // 一级
          // firstLevelCategoryName: params.firstLevelCategoryName,
          // 二级
          frontendCategoryCodes: [queue[i].code],
          // 状态
          productStatuses: params.productStatuses,
          // 是否新增
          isNewProduct: params.isNewProduct,
          // 是否套系
          isSet: false,
          name: queue[i].name,
          code: queue[i].code
        }
        reqParams.uCCodes = params.uCCodes || this.channelUCCodes.split(',')
        this.frontendCategoryListParams.push(reqParams)
      }
      this.getDDataList(this.frontendCategoryListParams[this.requestPages - 1])
    },
    handleMoreChange() {
      this.$nextTick(() => {
        setTimeout(() => {
          this.$refs.scrollList.initScroll()
        }, 500)
      })
    },
    viewMore(item) {
      // secondLevel_m: 'SearchFrontendCategoryProducts',
      // secondLevel_t: 'SearchFrontendCategoryProducts'
      const params = {
        type: this.type === 'technology' ? 'secondLevel_t' : 'secondLevel_m',
        uCCodes: this.channelUCCodes,
        frontendCategoryCodes: item.code,
        navTitle: encodeURIComponent(item.name)
      }
      this.categoryList.length && (params.categoryList = JSON.stringify(this.categoryList))
      this.$jumpTo({ name: 'group-product-search', params })
    }
  },
  async onLoad(query) {
    this.navTitle = query.channelName + '-' + (query.type === 'technology' ? '工艺篇' : '材料篇')
    this.type = query.type || 'technology'
    this.channelUCCodes = query.channelUCCodes || ''
    if (query.categoryList) {
      this.categoryList = JSON.parse(query.categoryList)
      this.categoryList.forEach((item) => {
        item.checked = false
      })
    }
    if (!this.navBoxHeight) {
      const navBox = await this.$u.getRect('#navBox')
      this.navBoxHeight = navBox.height
    }
  }
}
</script>
<style lang="scss">
.group__item .title-wrapper .u-icon {
  display: inline-block !important;
  margin-left: 10rpx;
  vertical-align: bottom;
}
</style>
<style lang="scss" scoped>
.group-product__list {
  .scroll-list {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    .scroll-list-item {
      width: 350rpx;
      margin-bottom: 10rpx;
    }
  }
}
</style>
