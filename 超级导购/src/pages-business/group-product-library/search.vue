<template>
  <div class="group-product__search op-flex op-flex-column">
    <sl-navbar :showSearchBtn="false" :title="navTitle" id="navBox"></sl-navbar>
    <sl-search
      @onSearch="onSearch"
      placeholder="请搜索内容名称"
      v-model="keyword"
      clearabled
      bgColor="#F0F1F4"
      backgroundColor="#ffffff"
      padding="16rpx 24rpx 0 24rpx"
      v-if="['materials', 'technology', 'secondLevel_m', 'secondLevel_t'].includes(query.type)"
    ></sl-search>
    <div class="conditions-panel op-bg-fff">
      <view class="condition op-flex op-flex-xy-center" v-if="categoryList.length">
        <view class="label">品类</view>
        <view class="scroll-view">
          <scroll-view style="width: 100%" :scroll-x="true">
            <view class="list op-flex">
              <view
                v-for="(item, index) in categoryList"
                class="item-default item"
                :class="{
                  active: item.checked
                }"
                :key="index"
                @click="handleTags(item)"
              >
                {{ item.name }}
              </view>
            </view>
          </scroll-view>
        </view>
      </view>
      <view class="condition op-flex op-flex-xy-center">
        <view class="label">状态</view>
        <view class="scroll-view">
          <scroll-view style="width: 100%" :scroll-x="true">
            <view class="list op-flex">
              <view
                v-for="(item, index) in stateTags"
                class="item-state item"
                :class="{
                  active: item.checked
                }"
                :key="index"
                @click="handleTags(item)"
              >
                {{ item.name }}
              </view>
            </view>
          </scroll-view>
        </view>
      </view>
    </div>
    <sl-scroll-list
      ref="scrollList"
      :list="dataList"
      :total="total"
      :loading="loading"
      @reachBottom="reachBottom"
      :customStyle="scrollStyle"
      class="op-flex-1 scroll-list-wrapper op-height-100"
    >
      <template slot="content" v-if="dataList.length">
        <view class="scroll-list op-p-20">
          <!--  -->
          <Item
            v-for="(item, index) in dataList"
            :key="index"
            :item="item"
            :isBigHome="!!categoryList.length"
            :isRelated="['technology_set', 'materials_set', 'materials', 'technology'].includes(query.type)"
            :isOneChannel="query.uCCodes && query.uCCodes.split(',').length === 1"
            :showCategoryName="['materials', 'technology'].includes(query.type)"
            class="scroll-list-item op-flex-self-stretch"
            :type="query.type"
            @onDetail="toDetail(item)"
          ></Item>
        </view>
      </template>
    </sl-scroll-list>
  </div>
</template>
<script>
import { handlePathV2, formatDate } from '@/utils/tools'
import { mapGetters } from 'vuex'
import { stringify } from 'qs'
import { uniRequestPromise } from '@/utils/uniapi'
import env from '@/utils/env'

import Item from './components/item.vue'
// materials: 关联材料 technology：关联工艺  secondLevel_m: 材料二级分类  secondLevel_t: 工艺二级分类
const apiMap = {
  materials: 'GetProduct01ByProduct02',
  technology: 'GetProduct02ByProduct01',
  technology_set: 'GetProductSetByProduct02',
  materials_set: 'GetProductSetByProduct01',
  secondLevel_m: 'SearchFrontendCategoryProducts',
  secondLevel_t: 'SearchFrontendCategoryProducts'
}
export default {
  components: { Item },
  data() {
    return {
      keyword: '',
      navTitle: '欧派零售',
      // materials: 关联材料 technology：关联工艺  secondLevel_m: 材料二级分类  secondLevel_t: 工艺二级分类
      type: 'materials',
      // 大家居品类 secondLevel_m secondLevel_t才有
      categoryList: [],
      dataList: [],
      total: 0,
      loading: false,
      params: {
        pageIndex: 1,
        pageSize: 10
      },
      // 状态
      stateTags: [
        { code: '新品', name: '新品', checked: true },
        { code: '在售', name: '在售', checked: true },
        { code: '淘汰', name: '淘汰', checked: false }
      ],
      query: {},
      productStatuses: '',
      isNewProduct: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    scrollStyle() {
      return { height: `100%` }
    },
    // 老板 集团人员看全部 不传hasPrice
    isBossOrGroupPerson() {
      return ['LaoBan'].includes(this.userInfo?.positionType) || this.userInfo?.orgId === '1'
    }
  },
  methods: {
    handlePath(path, size = 1024) {
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    toDetail(item) {
      const params = { id: item.Oid || item.ProductOid }
      this.categoryList.length && (params.categoryList = JSON.stringify(this.categoryList))
      if (this.categoryList && this.categoryList.length) {
        // 品类 大家居才有
        let uCCodes = this.categoryList.filter((item) => item.checked).map((item) => item.code)
        if (!uCCodes.length) {
          uCCodes = this.categoryList.map((item) => item.code)
        }
        params.uCCodes = uCCodes.join(',')
      } else if (this.query.uCCodes) {
        params.uCCodes = this.query.uCCodes
      } else {
        const channel_PLM = this.$storage.getItem('channel_PLM')
        params.uCCodes = channel_PLM.join(',')
      }
      if (['materials', 'technology'].includes(this.type)) {
        params.type = this.type
      } else if (['materials_set', 'technology_set'].includes(this.type)) {
        params.type = 'set'
      } else {
        params.type = this.type === 'secondLevel_t' ? 'technology' : 'materials'
        params.productStatuses = this.productStatuses
        params.isNewProduct = this.isNewProduct
      }
      params.isBigHome = this.categoryList.length ? '1' : '0'
      params.isRelated = ['technology_set', 'materials_set', 'materials', 'technology'].includes(this.type) ? '1' : '0'
      console.log('params===', params)
      this.$jumpTo({
        name: `group-product-${['materials_set', 'technology_set'].includes(this.type) ? 'set' : 'default'}Details`,
        params
      })
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageIndex + 1)
      }
    },
    async getDataList(pageIndex = 1) {
      pageIndex === 1 && (this.dataList = [])
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      this.params.pageIndex = pageIndex

      const now = new Date()
      const reqParams = {
        ...this.params,
        // 统计文件未读
        userName: this.userInfo?.account,
        // 最近一年是否变更
        updatedOnStart: formatDate(now.setFullYear(now.getFullYear() - 1), 'yyyy-MM-dd'),
        updatedOnEnd: formatDate(now, 'yyyy-MM-dd')
      }

      let productStatuses = this.stateTags.filter((item) => item.checked).map((item) => item.code)
      // 如果没有选中状态，则默认查所有
      if (!productStatuses.length) {
        productStatuses = this.stateTags.map((item) => item.code)
      }
      productStatuses.includes('在售') && productStatuses.push('拟淘汰')
      reqParams.productStatuses = productStatuses.filter((item) => item !== '新品')
      // 是否新增
      reqParams.isNewProduct = productStatuses.includes('新品')

      // 老板 集团人员看全部 不传hasPrice
      !this.isBossOrGroupPerson && (reqParams.hasPrice = false)
      this.productStatuses = reqParams.productStatuses.join(',')
      this.isNewProduct = reqParams.isNewProduct ? '1' : '0'

      this.query.productTypeUCCodes && (reqParams.productTypeUCCodes = this.query.productTypeUCCodes)
      // materials: 关联材料 technology：关联工艺  secondLevel_m: 材料二级分类  secondLevel_t: 工艺二级分类
      if (['materials', 'technology', 'materials_set', 'technology_set'].includes(this.type)) {
        if (this.type === 'technology' || this.type === 'materials_set') {
          reqParams.product01Oid = this.query.id || ''
        } else {
          reqParams.product02Oid = this.query.id || ''
        }
        this.query.uCCodes && (reqParams.uCCodes = this.query.uCCodes.split(','))

        if (['materials', 'technology'].includes(this.type)) {
          reqParams.isSet = false
          reqParams.keyword = this.keyword
        }
      } else {
        // 一二级
        reqParams.frontendCategoryCodes = [this.query.frontendCategoryCodes]
        let uCCodes = this.query.uCCodes.split(',')
        // 品类 大家居才有
        if (this.categoryList && this.categoryList.length) {
          uCCodes = this.categoryList.filter((item) => item.checked).map((item) => item.code)
          if (!uCCodes.length) {
            uCCodes = this.categoryList.map((item) => item.code)
          }
        }

        // 渠道编码
        reqParams.uCCodes = uCCodes

        // 是否套系
        reqParams.isSet = false
        reqParams.groupType = this.type === 'secondLevel_t' ? '工艺' : '材料'
        this.categoryList.length && (reqParams.isBigHome = true)

        reqParams.keyword = this.keyword
      }

      const { Msg, Data, TotalCount, Succeed } = await uniRequestPromise({
        url: `${env.plmGateway}/Products/${apiMap[this.type]}?${stringify(reqParams, { arrayFormat: 'repeat' })}`,
        method: 'get'
      })
      this.loading = 'success'
      if (!Succeed) {
        this.loading = 'error'
        this.$Toast(Msg || '列表获取失败')
        return
      }
      let records = []
      // 'technology', 'materials_set', 'technology_set'
      if (['materials'].includes(this.type)) {
        Data.forEach((item) => {
          records.push(...item.Products)
        })
      } else {
        records = Data
      }

      this.dataList = pageIndex === 1 ? records : this.dataList.concat(records)
      this.total = TotalCount
    },
    onSearch() {
      this.getDataList()
    },
    handleTags(item) {
      item.checked = !item.checked
      this.getDataList()
    }
  },
  onLoad(query) {
    this.type = query.type
    const navTitleMap = {
      materials: '关联材料',
      technology: '关联工艺',
      materials_set: '相关套系',
      technology_set: '相关套系',
      secondLevel_m: decodeURIComponent(query.navTitle),
      secondLevel_t: decodeURIComponent(query.navTitle)
    }
    this.navTitle = navTitleMap[this.type]
    this.query = query
    if (query.categoryList && query.categoryList.length) {
      this.categoryList = JSON.parse(query.categoryList)
      this.categoryList.forEach((item) => {
        item.checked = false
      })
    }
    this.keyword = query.keyword || ''
    this.getDataList()
  }
}
</script>
<style lang="scss" scoped>
.group-product__search {
  height: 100vh;
  .scroll-list-wrapper {
    overflow: hidden;
  }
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
  .conditions-panel {
    padding-bottom: 10rpx;
    .condition {
      height: 80rpx;
      padding: 0 24rpx;
    }
    .label {
      width: 96rpx;
      text-align: center;
      font-size: 24rpx;
      color: #333;
    }
    .scroll-view {
      width: calc(100% - 96rpx);
    }
    .list {
      padding: 0 12rpx;
    }
    .item {
      padding: 0 24rpx;
      text-align: center;
      height: 50rpx;
      line-height: 50rpx;
      font-size: 24rpx;
      color: #333;
      white-space: nowrap;
      margin-right: 10rpx;
      border-radius: 29rpx;
    }
    .item-default {
      &.active {
        background: #3278ff;
        color: #fff;
      }
    }
    .item-state {
      border: 2rpx solid #dadada;
      background: #fff;
      &.active {
        background: #f1f6ff;
        border: 2rpx solid #4378ff;
        color: #4378ff;
      }
    }
  }
}
</style>
