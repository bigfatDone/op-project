<template>
  <div class="group-product__materials op-bg-fff">
    <sl-navbar :showSearchBtn="false" :title="navTitle"></sl-navbar>
    <scroll-view id="scrollView" :style="{ height: scrollHeight }" scroll-y>
      <template v-if="caseDetail">
        <p_sCommon :caseDetail="caseDetail" type="set" :isBigHome="isBigHome" :isRelated="isRelated" :uCCodes="query.uCCodes"></p_sCommon>
        <div class="info-panel">
          <view class="op-m-y-lg image-wrapper" v-if="caseDetail.ProductDesc">
            <view class="image-title">设计灵感</view>
            <view class="image-des op-m-y-lg">{{ caseDetail.ProductDesc || '' }}</view>
          </view>
          <view class="op-m-y-lg image-wrapper" v-for="(item, index) in dataList" :key="index">
            <view class="image-title">{{ item.spaceName }}</view>
            <view class="scroll-list op-m-y-lg">
              <view v-for="(child, childIndex) in item.list" :key="childIndex" style="width: 100%" class="op-m-b-base">
                <Item
                  :item="child"
                  @onDetail="toDetail"
                  :imageHeight="400"
                  class="scroll-list-item"
                  :isBigHome="false"
                  :isRelated="true"
                  :isOneChannel="query.uCCodes.split(',').length === 1"
                  type="product"
                  tagPosition="left"
                  @onHistory="toHistory"
                ></Item>
                <!-- <view class="image-des op-m-y-lg">{{ child.ProductDesc || '' }}</view> -->
              </view>
            </view>
          </view>
        </div>
        <view class="op-bg-fff tips">温馨提示：因灯光及显示器等因素，可能造成产品图片与实际颜色存在些许差异，请以实际收到的货品为准。</view>
        <!-- 底部占位 -->
        <view class="safe-padding-bottom" style="height: 100rpx"></view>
      </template>
    </scroll-view>
    <view class="share-btn op-bg-fff" v-if="caseDetail">
      <view class="op-flex-1 op-flex-x-center">
        <u-button type="primary" shape="circle" @click="behaviorShare">分享</u-button>
      </view>
    </view>
    <!-- 分享 -->
    <SharePopup
      biType=""
      ref="SharePopupRef"
      :timelineIsShow="false"
      :posterIsCustom="false"
      :shareData="shareData"
      :showPoster="false"
    ></SharePopup>
  </div>
</template>
<script>
import env from '@/utils/env'

import { stringify } from 'qs'

import { uniRequestPromise } from '@/utils/uniapi'

import Item from './components/item.vue'

import { handlePathV2, formatDate } from '@/utils/tools'
import { mapGetters } from 'vuex'

import p_sCommon from './components/p_sCommon.vue'
import SharePopup from '@/root-components/share-popup/index.vue'

import { arrSortByKey } from './tool'
export default {
  components: {
    p_sCommon,
    Item,
    SharePopup
  },
  data() {
    return {
      navTitle: '至臻新境/PLHQ23016-232',
      caseDetail: null,
      dataList: [],
      scrollHeight: '100vh',
      query: {},
      space_vTags: [],
      // 是否大家居进来
      isBigHome: false,
      // 是否关联数据进来
      isRelated: false
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    shareData() {
      const channel_PLM_select = this.$storage.getItem('channel_PLM_select')
      const brandUrlMap = {
        欧铂丽: 'brand_oboli',
        欧铂尼: 'brand_oboni'
      }
      const brandCode = brandUrlMap[channel_PLM_select?.brandName] || 'brand_oppein'
      const params = {
        title: this.productTitle,
        shareType: `plm-set`,
        caseId: this.query.id,
        uCCodes: this.query.uCCodes,
        isBigHome: this.query?.isBigHome,
        isRelated: this.query?.isRelated,
        type: this.query.type,
        isOboli: brandCode === 'brand_oboli' ? 'yes' : '',
        isOboni: brandCode === 'brand_oboni' ? 'yes' : '',
        brandCode
      }
      return params
    },
    // 老板 集团人员看全部 不传hasPrice
    isBossOrGroupPerson() {
      return ['LaoBan'].includes(this.userInfo?.positionType) || this.userInfo?.orgId === '1'
    }
  },
  methods: {
    toHistory(item) {
      const params = {
        uCCodes: this.query.uCCodes,
        productCode: item.ProductCode
      }
      this.$jumpTo({
        name: 'group-product-announcement-history',
        params
      })
    },
    replaceSerialNumbers(str) {
      let index = 0
      return str.replace(/\d+\、/g, function () {
        index++
        return index === 1 ? arguments[0] : '\n' + arguments[0]
      })
    },
    async getScrollHeight() {
      const scrollViewEle = await this.$u.getRect('#scrollView')
      this.scrollHeight = `calc(100vh - ${scrollViewEle.top}px)`
    },
    handlePath(path, size = 1024) {
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    async getDetails(id) {
      const now = new Date()
      const params = {
        productOid: id,
        // 最近一年是否变更
        updatedOnStart: formatDate(now.setFullYear(now.getFullYear() - 1), 'yyyy-MM-dd'),
        updatedOnEnd: formatDate(now, 'yyyy-MM-dd')
      }

      this.query.productStatuses && (params.productStatuses = this.query.productStatuses.split(','))
      this.query.isNewProduct && (params.isNewProduct = this.query.isNewProduct === '1')

      this.query.uCCodes && (params.uCCodes = this.query.uCCodes.split(','))
      uni.showLoading('加载中...')
      const { Data } = await uniRequestPromise({
        url: `${env.plmGateway}/Products/GetProductDtl?${stringify(params, { arrayFormat: 'repeat' })}`,
        method: 'get'
      })
      uni.hideLoading()
      if (Data) {
        this.caseDetail = Data
        const { ProductCode, ProductName } = this.caseDetail
        this.navTitle = `${ProductCode || ''}${ProductCode && ProductName ? '/' : ''}${ProductName || ''}`
      }
    },
    async getSubProductByProductSet(id) {
      const now = new Date()
      const params = {
        // '05fecbf8-8edb-4176-ae6d-2588eb304086' ||
        productSetOid: id,
        uCCodes: this.query.uCCodes.split(','),
        // 统计文件未读
        userName: this.userInfo?.account,
        // 最近一年是否变更
        updatedOnStart: formatDate(now.setFullYear(now.getFullYear() - 1), 'yyyy-MM-dd'),
        updatedOnEnd: formatDate(now, 'yyyy-MM-dd'),
        pageIndex: 1,
        pageSize: 999
      }
      // 老板 集团人员看全部 不传hasPrice
      !this.isBossOrGroupPerson && (params.hasPrice = false)
      const { Data } = await uniRequestPromise({
        url: `${env.plmGateway}/Products/GetSubProductByProductSet?${stringify(params, { arrayFormat: 'repeat' })}`,
        method: 'get'
      })
      if (Data) {
        this.dataList = []
        Data.forEach((item) => {
          const Spaces_v = item.Spaces_v1.split('、')

          Spaces_v.forEach((v1) => {
            // 是否有数据
            const index = this.dataList.findIndex((_item) => _item.spaceName === v1)
            if (index === -1) {
              // 标记排序
              const sort = this.space_vTags.find((_space) => _space.Text === v1)?.Sort || 9999

              const obj = {
                spaceName: v1,
                list: [item],
                sort
              }
              this.dataList.push(obj)
            } else {
              this.dataList[index].list.push(item)
            }
          })
        })

        arrSortByKey(this.dataList, 'sort', true)
      }
    },
    toDetail(item) {
      const type = 'product'
      const params = {
        id: item.Oid,
        type,
        isBigHome: '0',
        isRelated: '1'
      }
      this.query.uCCodes && (params.uCCodes = this.query.uCCodes)
      this.$jumpTo({
        name: 'group-product-productDetails',
        params
      })
    },
    // 获取空间标签 用于排序
    async getTextConfigs() {
      const { Data } = await this.$http('business/getTextConfigs', { group: '空间' })
      if (Data && Data.length) {
        this.space_vTags = Data
      }
    },
    behaviorShare() {
      this.$refs.SharePopupRef.show()
    }
  },
  async onLoad(query) {
    this.query = query
    this.isBigHome = query.isBigHome === '1'
    this.isRelated = query.isRelated === '1'
    this.getScrollHeight()
    // 获取详情
    this.getDetails(query.id || '')
    await this.getTextConfigs()
    // 获取套系内容
    await this.getSubProductByProductSet(query.id || '')
  }
}
</script>
<style lang="scss" scoped>
.group-product__materials {
  .title {
    font-weight: 600;
    font-size: 42rpx;
    color: #333333;
  }
  .image-wrapper {
    position: relative;
    .image-title {
      width: 202rpx;
      height: 42rpx;
      font-weight: 600;
      font-size: 36rpx;
      color: #333333;
      text-align: center;
      margin: 0 auto;
      background-image: url('https://mtdsosscdn.oppein.com/MTDS/sale-tool-frontend/images/scenarioization/designBg.png');
      background-repeat: no-repeat;
      background-size: cover;
      background-position: 0 0;
    }
    .image-des {
      word-break: break-all;
      white-space: pre-wrap;
      font-size: 26rpx;
      color: #333333;
      line-height: 46rpx;
      letter-spacing: 1rpx;
    }
  }

  .info-panel {
    border-radius: 24rpx 24rpx 0 0;
    padding: 36rpx 30rpx 0 30rpx;
    box-sizing: border-box;
    width: 100%;
  }
  .scroll-list {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    .scroll-list-item {
      width: 100%;
      margin-bottom: 24rpx;
    }
  }
  .tips {
    font-size: 24rpx;
    color: #999999;
    letter-spacing: 2rpx;
    padding: 0 36rpx;
  }
  .share-btn {
    color: #999999;
    padding: 40rpx;
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100%;
    box-sizing: border-box;
  }
}
</style>
