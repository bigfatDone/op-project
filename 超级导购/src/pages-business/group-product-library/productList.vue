<template>
  <div class="group-product__list">
    <div id="navBox">
      <sl-navbar :showSearchBtn="false" :title="navTitle"></sl-navbar>
      <div class="head">
        <sl-search
          @onSearch="onSearch"
          placeholder="请搜索内容名称"
          v-model="keyword"
          clearabled
          bgColor="#F0F1F4"
          backgroundColor="#ffffff"
        ></sl-search>
      </div>
    </div>
    <div class="tabs">
      <ProductTagScreen
        :navBoxHeight="navBoxHeight + 'px'"
        :loading="loading"
        @confirm="handleSearch"
        :type="type"
        :categoryList="categoryList"
        :uCCodes="channelUCCodes"
      ></ProductTagScreen>
    </div>
    <sl-scroll-list ref="scrollList" :list="dataList" :total="total" :loading="loading" @reachBottom="reachBottom">
      <template slot="content" v-if="dataList.length">
        <view class="scroll-list op-p-20">
          <Item
            v-for="(item, index) in dataList"
            :key="index"
            :item="item"
            :isBigHome="!!categoryList.length"
            :isRelated="false"
            :type="type"
            :isOneChannel="channelUCCodes.split(',').length === 1"
            class="scroll-list-item op-flex-self-stretch"
            @onDetail="toDetail"
            @onHistory="toHistory"
          ></Item>
        </view>
      </template>
    </sl-scroll-list>
  </div>
</template>
<script>
import ProductTagScreen from './components/product-tag-screen.vue'

import Item from './components/item.vue'

import { handlePathV2, formatDate } from '@/utils/tools'

import env from '@/utils/env'

import { stringify } from 'qs'

import { uniRequestPromise } from '@/utils/uniapi'
import { mapGetters } from 'vuex'

export default {
  components: { ProductTagScreen, Item },
  data() {
    return {
      query: {},
      // 区分产品篇跟渠道篇
      type: 'product',
      // 渠道编码 首页传入
      channelUCCodes: '',
      navTitle: '欧派零售-产品篇',
      // 品类 大家居特有 首页获取
      categoryList: [],
      dataList: [],
      total: 0,
      loading: '',
      keyword: '',
      params: {
        isSet: true,
        pageIndex: 1,
        pageSize: 10
      },
      navBoxHeight: 0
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
    handlePath(path, size = 1024) {
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getPDataList(this.params.pageIndex + 1)
      }
    },
    async getPDataList(pageIndex = 1) {
      pageIndex === 1 && (this.dataList = [])
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      this.params.pageIndex = pageIndex
      const now = new Date()
      const params = {
        ...this.params,
        // 统计文件未读
        userName: this.userInfo?.account,
        // 最近一年是否变更
        updatedOnStart: formatDate(now.setFullYear(now.getFullYear() - 1), 'yyyy-MM-dd'),
        updatedOnEnd: formatDate(now, 'yyyy-MM-dd')
      }
      !params.uCCodes && (params.uCCodes = this.channelUCCodes.split(','))
      params.isSet = this.type === 'set'
      params.assembledCabinet = this.type === 'finished' // 是否成品柜
      params.groupType = '产品'
      this.categoryList.length && (params.isBigHome = true)
      // 老板 集团人员看全部 不传hasPrice
      !this.isBossOrGroupPerson && (params.hasPrice = false)
      const { Msg, Data, TotalCount, Succeed } = await uniRequestPromise({
        url: `${env.plmGateway}/Products/SearchFrontendCategoryProducts?${stringify(params, { arrayFormat: 'repeat' })}`,
        method: 'get'
      })
      this.loading = 'success'
      if (!Succeed) {
        this.loading = 'error'
        this.$Toast(Msg || '列表获取失败')
        return
      }
      if (!Data.length) {
        this.dataList = []
      } else {
        this.dataList = pageIndex === 1 ? Data : this.dataList.concat(Data)
      }
      this.total = TotalCount
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
    },

    toDetail(item) {
      const params = {
        type: this.type,
        id: item.Oid,
        uCCodes: this.channelUCCodes,
        categoryList: JSON.stringify(this.categoryList),
        isBigHome: this.categoryList.length ? '1' : '0',
        isRelated: '0',
        productStatuses: this.params.productStatuses.join(','),
        isNewProduct: this.params.isNewProduct ? '1' : '0'
      }
      this.$jumpTo({ name: `group-product-${this.type === 'finished' ? 'product' : this.type}Details`, params })
    },
    onSearch() {
      const params = {
        type: this.type,
        keyword: this.keyword
      }
      this.$jumpTo({ name: 'group-product-gSearch', params })
    },
    async handleSearch(params) {
      this.params = {
        isSet: true,
        pageIndex: 1,
        pageSize: 10,
        ...params
      }
      this.getPDataList()
    }
  },
  async onLoad(query) {
    this.query = query
    const typeName = {
      finished: '成品篇',
      set: '套系篇',
      product: '产品篇'
    }
    this.navTitle = query.channelName + '-' + typeName[query.type]
    this.channelUCCodes = query.channelUCCodes || ''
    this.type = query.type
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
