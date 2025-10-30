<template>
  <div class="group-product__materials op-bg-fff">
    <sl-navbar :showSearchBtn="false" :title="navTitle"></sl-navbar>
    <scroll-view id="scrollView" :style="scrollViewStyle" scroll-y>
      <template v-if="caseDetail">
        <p_sCommon
          :caseDetail="caseDetail"
          :type="query.type || 'product'"
          :isBigHome="isBigHome"
          :isRelated="isRelated"
          :uCCodes="query.uCCodes"
        ></p_sCommon>
        <div class="info-panel">
          <view class="content-tab">
            <u-sticky :offset-top="0" zIndex="100">
              <view class="content-tab-box" id="stickyView">
                <sl-u-tabs
                  :list="tabList"
                  lineWidth="60"
                  lineColor="#4378ff"
                  :activeStyle="{
                    color: '#4378ff',
                    fontWeight: '600'
                  }"
                  :inactiveStyle="{
                    color: '#333',
                    fontWeight: '400'
                  }"
                  itemStyle="height: 100rpx;"
                  @change="changeTabs"
                  :scrollable="false"
                ></sl-u-tabs>
              </view>
            </u-sticky>
            <div class="content-tab-content">
              <div v-if="currentTab === 'image'" class="op-p-t-20">
                <view v-for="(item, index) in caseDetail.Pictures" :key="index" class="op-m-b-base">
                  <sl-image-custom
                    :src="handlePath(item.Url)"
                    width="100%"
                    mode="widthFix"
                    radius="16rpx"
                    :isPreview="true"
                  ></sl-image-custom>
                </view>
                <view class="image-des">{{ caseDetail.ProductDesc || '' }}</view>
                <view class="op-bg-fff op-p-lg tips">
                  温馨提示：因灯光及显示器等因素，可能造成产品图片与实际颜色存在些许差异，请以实际收到的货品为准。
                </view>
              </div>
              <div v-else-if="currentTab === 'material'">
                <p_sSet :uCCodes="query.uCCodes" :tabCode="currentTab" :paramId="query.id" :stickyHeight="stickyHeight"></p_sSet>
              </div>
              <div v-else-if="currentTab === 'set'">
                <p_sSet :uCCodes="query.uCCodes" :tabCode="currentTab" :paramId="query.id" :stickyHeight="stickyHeight"></p_sSet>
              </div>
            </div>
          </view>
        </div>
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
import { handlePathV2, objectToStyle, formatDate } from '@/utils/tools'
import SharePopup from '@/root-components/share-popup/index.vue'
import p_sCommon from './components/p_sCommon.vue'
import p_sSet from './components/p_sSet.vue'
import { stringify } from 'qs'
import { uniRequestPromise } from '@/utils/uniapi'
import env from '@/utils/env'
import { mapGetters } from 'vuex'
export default {
  components: { p_sCommon, p_sSet, SharePopup },
  data() {
    return {
      navTitle: '',
      caseDetail: null,
      currentTab: 'image',
      tabList: [
        { name: '设计效果', tabType: 'image' },
        { name: '工艺材料', tabType: 'material' },
        { name: '相关套系', tabType: 'set' }
      ],
      scrollHeight: '100vh',
      stickyHeight: 0,
      // 是否大家居进来
      isBigHome: false,
      // 是否关联数据进来
      isRelated: false,
      query: {}
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    scrollViewStyle() {
      return objectToStyle({
        height: this.scrollHeight,
        position: 'relative'
      })
    },
    shareData() {
      const channel_PLM_select = this.$storage.getItem('channel_PLM_select')
      const brandUrlMap = {
        欧铂丽: 'brand_oboli',
        欧铂尼: 'brand_oboni'
      }
      const brandCode = brandUrlMap[channel_PLM_select?.brandName] || 'brand_oppein'
      const params = {
        title: this.productTitle,
        shareType: `plm-product`,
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
    }
  },
  methods: {
    changeTabs(item) {
      this.currentTab = item.tabType
    },

    handlePath(path, size = 1024) {
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    async getDetails(id) {
      uni.showLoading('加载中...')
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
      const { Data } = await uniRequestPromise({
        url: `${env.plmGateway}/Products/GetProductDtl?${stringify(params, { arrayFormat: 'repeat' })}`,
        method: 'get'
      })
      uni.hideLoading()
      if (Data) {
        this.caseDetail = Data

        const { ProductCode, ProductName, SecondFrontendCategoryName, ProductChannelStatuses } = this.caseDetail

        let productName = ProductName

        // 产品材料、非大家居单渠道取销售渠道名称
        if (!this.isBigHome && (!this.isRelated || this.query.uCCodes.split(',').length === 1)) {
          productName = ProductChannelStatuses.length ? ProductChannelStatuses[0].ChannelSaleName : ''
        }
        this.navTitle =
          (ProductCode || '') +
          (ProductCode && SecondFrontendCategoryName ? '/' : '') +
          (SecondFrontendCategoryName || '') +
          (ProductCode && productName ? '/' : '') +
          (productName || '')
      }
    },

    async getScrollHeight() {
      const scrollViewEle = await this.$u.getRect('#scrollView')
      this.scrollHeight = `calc(100vh - ${scrollViewEle.top - 50}px)`
      const stickyViewEle = await this.$u.getRect('#stickyView')
      this.stickyHeight = scrollViewEle.top + stickyViewEle.height
    },

    behaviorShare() {
      this.$refs.SharePopupRef.show()
    }
  },
  async onLoad(query) {
    this.query = query
    this.isBigHome = query.isBigHome === '1'
    this.isRelated = query.isRelated === '1'
    // 获取详情
    await this.getDetails(query.id || '')
    this.getScrollHeight()
  }
}
</script>
<style lang="scss" scoped>
.group-product__materials {
  .image-des {
    word-break: break-all;
    white-space: pre-wrap;
    font-size: 26rpx;
    color: #333333;
    line-height: 46rpx;
    letter-spacing: 1rpx;
  }
  .info-panel {
    border-radius: 24rpx 24rpx 0 0;
  }
  .content-tab {
    box-sizing: border-box;
    .content-tab-box {
      background: #fff;
      border-bottom: 1rpx solid #f1f3f5;
    }
    .content-tab-content {
      box-sizing: border-box;
      width: 100%;
      padding: 0 20rpx 20rpx 20rpx;
    }
  }
}
.tips {
  font-size: 24rpx;
  color: #999999;
  letter-spacing: 2rpx;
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
</style>
