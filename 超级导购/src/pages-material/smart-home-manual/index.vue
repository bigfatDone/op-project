<template>
  <view>
    <sl-scroll-page
      :list="dataList"
      :total="total"
      :loading="loading"
      @reachBottom="reachBottom"
      emptyText="暂无符合条件的内容"
      ref="opScrollList"
    >
      <view slot="head" class="op-bg-fff">
        <sl-search
          @onSearch="onSearch"
          placeholder="商品名称/产品编码"
          bgColor="#F5F5F5"
          clearabled
          v-model="params.likeKeyWord"
        ></sl-search>
        <!-- 下拉选择 -->
        <view
          class="op-flex-xy-center op-m-t-20 op-p-10 screening_head"
          v-if="
            (classifyList && classifyList.length) ||
            (productChannelList && productChannelList.length) ||
            (productSortList && productSortList.length)
          "
        >
          <sl-drop-down-select
            title="事业线"
            :list="classifyList"
            @confirm="classifySelect"
            v-model="screenParams.marketCode"
            class="op-flex-1 op-p-r-10"
            v-if="classifyList && classifyList.length"
          ></sl-drop-down-select>
          <sl-drop-down-select
            title="产品渠道"
            :list="productChannelList"
            @confirm="productChannelSelect"
            v-model="screenParams.productChannel"
            class="op-flex-1 op-p-r-10"
            v-if="productChannelList && productChannelList.length"
          ></sl-drop-down-select>
          <sl-drop-down-select
            title="产品分类"
            :list="productSortList"
            @confirm="productSortSelect"
            v-model="screenParams.productCategory"
            class="op-flex-1 op-p-r-10"
            v-if="productSortList && productSortList.length"
          ></sl-drop-down-select>
        </view>
      </view>
      <template #content>
        <view class="op-m-t-20 op-m-l-20 op-m-r-20 op-p-20 op-bg-fff page_item" v-for="(item, index) in dataList" :key="index">
          <view class="op-flex page_item-head">
            <view class="op-flex-1 op-flex-start page_item-head-name" v-if="item.name">{{ item.name }}</view>
            <view class="op-flex op-flex-end page_item-head-price" v-if="item.standardPrice">{{ item.standardPrice }}</view>
          </view>
          <view class="op-flex page_item-content" v-if="item.productNo">
            <view class="op-flex-1 op-flex-start">产品编码</view>
            <view class="op-flex op-flex-end">{{ item.productNo }}</view>
          </view>
          <view class="op-flex page_item-content" v-if="item.classify1">
            <view class="op-flex-1 op-flex-start">一级目录</view>
            <view class="op-flex op-flex-end">{{ item.classify1 }}</view>
          </view>
          <view class="op-flex page_item-content" v-if="item.classify2">
            <view class="op-flex-1 op-flex-start">二级目录</view>
            <view class="op-flex op-flex-end">{{ item.classify2 }}</view>
          </view>
          <view class="op-flex page_item-content" v-if="item.model">
            <view class="op-flex-1 op-flex-start">产品型号</view>
            <view class="op-flex op-flex-end">{{ item.model }}</view>
          </view>
          <view class="op-flex page_item-content" v-if="item.unit">
            <view class="op-flex-1 op-flex-start">单位</view>
            <view class="op-flex op-flex-end">{{ item.unit }}</view>
          </view>
          <view class="op-flex page_item-content" v-if="item.settlementPrice && showSettlementPrice">
            <view class="op-flex-1 op-flex-start">结算价</view>
            <view class="op-flex op-flex-end">{{ item.settlementPrice }} 元</view>
          </view>
        </view>
      </template>
    </sl-scroll-page>
  </view>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
export default {
  data() {
    return {
      loading: 'loading',
      showSettlementPrice: false,
      params: {
        categoryId: '1124',
        likeKeyWord: '',
        tags: [],
        pageNo: 1,
        pageSize: 20
      },
      screenParams: {
        marketCode: '',
        productChannel: '',
        productCategory: ''
      },
      dataList: [],
      total: 0,
      classifyList: [],
      productSortList: [],
      productChannelList: []
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    ...mapActions(['getListMenuByAccount', 'selectDictMapByCon']),
    // 获取UC权限
    async getUcPermissions() {
      this.showSettlementPrice = false
      const menuDataList = await this.getListMenuByAccount({
        menuPermission: 'smart-home-manual/settlement-price',
        treeFlag: true,
        filterRangeFlag: true
      })
      if (menuDataList.length) {
        this.showSettlementPrice = true
      }
    },
    async getPageList(pageNo = 1) {
      if (pageNo === 1) {
        this.dataList = []
      }
      this.params.pageNo = pageNo
      this.loading = 'loading'
      const { status, data } = await this.$http('material/getArticleDetailPage', this.params)
      if (!status) {
        this.loading = 'error'
        return
      }
      const list = data.records.map((item) => {
        return {
          ...JSON.parse(item.content)
        }
      })
      this.dataList = this.dataList.concat(list)
      this.total = data.total
      this.loading = 'success'
    },
    onSearch() {
      this.getPageList(1)
    },
    reachBottom() {
      if (this.dataList.length < this.total) {
        this.getPageList(this.params.pageNo + 1)
      }
    },
    handleTags(type) {
      this.params.tags.forEach((item, index) => {
        if (item.typeCode === type) {
          this.params.tags[index].code = this.screenParams[type]
        }
      })
      this.getProductSort()
    },
    classifySelect(data) {
      if (!data) {
        return
      }
      this.screenParams.marketCode = data
      data && this.handleTags('marketCode')
    },
    productChannelSelect(data) {
      if (!data) {
        return
      }
      this.screenParams.productChannel = data
      data && this.handleTags('productChannel')
    },
    productSortSelect(data) {
      if (!data) {
        return
      }
      this.screenParams.productCategory = data || '全部'
      if (data === '全部') {
        if (this.params.tags.length === 3) {
          this.params.tags.pop()
        }
        this.getPageList(1)
      } else {
        this.params.tags.length < 3 && this.params.tags.push({ typeCode: 'productCategory', code: data })
        if (this.params.tags.length === 3) {
          this.params.tags.forEach((item, index) => {
            if (item.typeCode === 'productCategory') {
              this.params.tags[index].code = data
            }
          })
        }
        this.getPageList(1)
      }
    },
    // 事业线
    async getClassify() {
      const handleMarketCode = (item) => {
        this.screenParams.marketCode = item.value
        this.params.tags.push({ typeCode: 'marketCode', code: item.value })
      }
      if (this.userInfo?.orgId !== '1') {
        const { status, data } = await this.$http('common/getOrgBrandListByConToPost', {
          orgId: this.userInfo?.orgId,
          orgBrand: 'brand_oppein',
          orgCategory: 'category_zhinengjiaju'
          // orgForbiddenStatusList: this.userInfo?.orgId !== '1' ? [] : [0, 1]
        })
        if (!status) {
          return
        }
        const res = new Map()
        this.classifyList = data
          .filter(
            (item) =>
              !res.has(item.orgBelongMarketClassify) &&
              res.set(item.orgBelongMarketClassify, 1) &&
              !res.has(item.orgBelongMarketClassifyName) &&
              res.set(item.orgBelongMarketClassifyName, 1)
          )
          .map((c) => {
            return {
              label: c.orgBelongMarketClassifyName,
              value: c.orgBelongMarketClassify
            }
          })

        if (this.classifyList && this.classifyList.length) {
          handleMarketCode(this.classifyList[0])
        }
      } else {
        const data = await this.selectDictMapByCon({
          dictTypeList: ['ROOT_market_classify']
        })
        this.classifyList = data['ROOT_market_classify'].map((item) => {
          return {
            label: item.label,
            value: item.value
          }
        })
        if (this.classifyList && this.classifyList.length) {
          handleMarketCode(this.classifyList[0])
        }
      }
    },
    // 产品渠道
    async getProductChannel() {
      const { status, data } = await this.$http('priceBook/getDictProductChannelList', {
        dictType: 'ROOT_ProductChannel',
        dictBrand: 'brand_oppein',
        dictCategory: 'category_zhinengjiaju'
      })
      if (!status) {
        return
      }
      const res = new Map()
      this.productChannelList = data.filter(
        (item) => !res.has(item.value) && res.set(item.value, 1) && !res.has(item.label) && res.set(item.label, 1)
      )
      if (data && data.length) {
        this.screenParams.productChannel = data[0].value
        this.params.tags.push({ typeCode: 'productChannel', code: this.screenParams.productChannel })
      }
    },
    // 产品分类
    async getProductSort(first = '') {
      // first-首次加载
      if (!this.screenParams.marketCode || !this.screenParams.productChannel) {
        return
      }
      const params = {
        brand: 'brand_oppein',
        category: 'category_zhinengjiaju',
        marketCode: this.screenParams.marketCode,
        productChannel: this.screenParams.productChannel
      }
      const { status, data } = await this.$http('material/getClassify2', params)
      if (!status) {
        return
      }
      this.productSortList = [{ label: '全部', value: '全部' }]
      data.forEach((item) => {
        this.productSortList.push({
          label: item.name,
          value: item.code
        })
      })
      if (first || !data.length) {
        this.screenParams.productCategory = '全部'
      }
      this.getPageList(1)
    }
  },
  onLoad(query) {
    // console.log('userInfo-------', this.userInfo)
    query?.title &&
      uni.setNavigationBarTitle({
        title: query.title
      })
    this.getUcPermissions()
    this.getClassify().then(() => {
      this.getProductChannel().then(() => {
        if (this.screenParams.marketCode && this.screenParams.productChannel) {
          this.getProductSort('1')
        }
      })
    })
  }
}
</script>
<style lang="scss" scoped>
.screening_head {
  width: 100%;
  border-top: 1rpx solid rgb(233, 233, 233);
}
.page_item {
  border-radius: 15rpx;
  &-head {
    font-size: 34rpx;
    font-weight: 600;
    &-name {
      color: #333333;
    }
    &-price {
      color: #f19048;
    }
  }
  &-content {
    font-size: 24rpx;
    color: #666666;
    margin-top: 20rpx;
  }
}
</style>
