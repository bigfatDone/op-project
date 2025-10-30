<template>
  <view v-if="subsidyOrderInfo">
    <!-- 客户信息 -->
    <DetailCustomerV2
      v-if="activityInfo.id"
      :expanded="false"
      :subsidyOrderInfo="subsidyOrderInfo"
      :activityColor="activityColor"
    ></DetailCustomerV2>

    <!-- 业务模块内容 -->
    <view class="op-m-t-lg">
      <slot name="businessModule"></slot>
    </view>

    <!-- 购买明细 -->
    <view class="op-m-t-lg" v-if="categoryDetail">
      <DetailPurchase
        v-if="activityInfo.id"
        ref="DetailPurchaseRef"
        :activityId="activityInfo.id"
        :activityInfo="activityInfo"
        :subsidyOrderInfo="subsidyOrderInfo"
        :activityColor="activityColor"
        :activityCategoryType="activityInfo.activityCategoryType"
        :snEdit="snEdit"
        :showSNModel="showSNModel"
        @showSNModel="showSNModelFn"
        @changeItemListAttr="changeItemListAttr"
      ></DetailPurchase>
    </view>

    <!-- SN码示例弹窗 -->
    <u-modal :show="showSNModel" title="SN码示例">
      <template #default>
        <scroll-view scroll-y="true" style="height: 870rpx">
          <view class="op-flex op-flex-column op-m-b-base" v-for="(item, index) in snImgList" :key="index">
            <sl-image-custom
              width="576rpx"
              radius="8rpx"
              mode="widthFix"
              bg-color="d8d8d8"
              isPreview
              :previewImages="snImgList"
              :src="item"
            ></sl-image-custom>
          </view>
        </scroll-view>
      </template>
      <template #confirmButton>
        <view class="sn-modal-button" :style="{ backgroundColor: activityColor }" @click="showSNModel = false">我知道了</view>
      </template>
    </u-modal>
  </view>
</template>
<script>
import { handlePath } from '@/utils/tools'
import env from '@/utils/env'

// 客户信息
import DetailCustomerV2 from './detail-customer-v2.vue'
// 购买明细
import DetailPurchase from './detail-purchase.vue'

export default {
  components: { DetailCustomerV2, DetailPurchase },
  props: {
    activityInfo: {
      type: Object,
      default: () => ({})
    },
    subsidyOrderInfo: {
      type: Object,
      default: () => ({})
    },
    activityColor: {
      type: String,
      default: '#4378FF'
    },
    // 是否可编辑SN码
    snEdit: {
      type: Boolean,
      default: false
    },
    // 是否显示购买明细
    categoryDetail: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      showSNModel: false,
      snImgList: [
        `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/subsidy-sn/img1.png`,
        `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/subsidy-sn/img2.png`,
        `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/subsidy-sn/img3.png`
      ]
    }
  },
  computed: {
    // 控制页面滚动
    disabledScroll() {
      return this.showSNModel || false
    }
  },
  watch: {
    // 禁用页面滚动
    disabledScroll: {
      deep: true,
      handler(value) {
        //#ifdef MP-WEIXIN
        wx.setPageStyle({
          style: {
            overflow: value ? 'hidden' : 'unset'
          }
        })
        //#endif
      }
    }
  },
  methods: {
    handlePath,
    // 显示SN码示例
    showSNModelFn() {
      this.showSNModel = true
    },
    // SN码数据
    getSnList() {
      return this.$refs.DetailPurchaseRef && this.$refs.DetailPurchaseRef.getSnList()
    },
    changeItemListAttr(index, keyName, _val) {
      this.$emit('changeItemListAttr', index, keyName, _val)
    }
  }
}
</script>
<style lang="scss" scoped>
@import '@/pages-business/state-subsidy/scss/state-subsidy.scss';
</style>
