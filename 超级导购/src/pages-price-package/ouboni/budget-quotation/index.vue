<template>
  <view class="budget-quotation">
    <sl-image-custom
      :lazyLoad="true"
      :showError="false"
      :showLoading="false"
      :src="imageConfig.budgetQuotation"
      bgColor="transparent"
      width="100%"
      mode="widthFix"
    ></sl-image-custom>
    <view class="budget-quotation-head">
      <view class="title-box">
        <view class="op-flex-xy-center">
          <view class="op-flex-xy-center"><sl-icon name="xuangoupinlei" color="#919191" size="15"></sl-icon></view>
          <text class="title">选购品类：</text>
        </view>
        <view class="op-flex-xy-center quotation-btn" @click="$jumpTo('ouboli-my-quotation-plan')">
          <view class="op-flex-xy-center"><sl-icon name="baojiafangan1" color="#81504f" size="15"></sl-icon></view>
          <text class="text">我的报价方案</text>
        </view>
      </view>
    </view>
    <SelectCateogry ref="SelectCateogry" @save="saveQuotation(false)"></SelectCateogry>
    <QuotationFooter :list="btnList" bgColor="#81504F" @handle="saveQuotation"></QuotationFooter>
  </view>
</template>

<script>
// 全案预算报价
import { Confirm } from '@/utils/dialog'
import { imageConfig } from '@/pages-price-package/static/config'
import QuotationFooter from '../components/QuotationFooter.vue'
import SelectCateogry from '../components/SelectCategory.vue'
export default {
  components: { QuotationFooter, SelectCateogry },
  data() {
    return {
      imageConfig,
      btnList: [{ text: '选择套餐对比' }],
      planId: '',
      isSubmit: false
    }
  },
  methods: {
    async saveQuotation(jump = true) {
      const planData = this.$refs.SelectCateogry.returnData()
      if (!planData) {
        return
      }
      if (this.isSubmit) {
        return
      }
      this.isSubmit = true
      const params = {
        planId: this.planId,
        itemList: []
      }
      planData.forEach((item) => {
        item.children.forEach((items) => {
          params.itemList.push({
            columnId: items.id,
            unit: items.columnOptionValue.unit,
            number: items.columnOptionValue.number
          })
        })
      })
      const { status, data, code } = await this.$http('pricePackage/quotationDemandSave', params)
      if (code === '372000') {
        Confirm({
          title: '温馨提示',
          content: '当前报价已删除，是否新增报价？',
          confirm: async () => {
            this.planId = ''
            this.saveQuotation()
          }
        })
        this.isSubmit = false
        return
      }
      if (!status) {
        this.$Toast('方案保存失败')
        this.isSubmit = false
        return
      }
      // 新增会返回方案id，编辑不返回
      if (!this.planId) {
        this.planId = data
      }
      jump && this.jumpPage(data || this.planId)
      setTimeout(() => {
        this.isSubmit = false
      }, 2000)
    },
    jumpPage(id) {
      this.$jumpTo({ name: 'ouboli-comparison-package', params: { planId: id } })
    }
  },
  onLoad(query) {
    this.planId = query?.planId
    this.$refs.SelectCateogry.initData(query?.planId)
  }
}
</script>

<style lang="scss" scoped>
.budget-quotation {
  padding-bottom: 146rpx;
  .budget-quotation-head {
    background: #fff;
    .title-box {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16rpx 24rpx;
      .title {
        margin-left: 14rpx;
        font-size: 32rpx;
        font-weight: 600;
        color: #333;
      }
      .quotation-btn {
        padding: 8rpx 24rpx;
        border-radius: 30rpx;
        border: 1rpx solid #81504f;
        .text {
          margin-left: 10rpx;
          font-size: 28rpx;
          font-weight: 500;
          color: #81504f;
        }
      }
    }
  }
}
</style>
