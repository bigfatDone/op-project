<template>
  <view class="budget-quotation">
    <view class="op-flex op-flex-center package-comparison-float" id="scroll-container" v-if="houseArea || houseType || totalBudget">
      <view class="op-flex float-content">
        <view class="op-m-r-base" v-if="houseArea">{{ houseArea }}m²</view>
        <view class="op-m-r-base" v-if="houseType">{{ houseType }}</view>
        <view v-if="totalBudget">总预算{{ totalBudget }}w</view>
      </view>
    </view>
    <scroll-view class="scroll-panel" :style="{ height: scrollHeight }" scroll-y="true">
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
        <view class="customer-demand op-m-b-10">
          <view class="title-box">
            <view class="op-flex-xy-center">
              <text class="">客户需求：</text>
            </view>
          </view>
          <view class="op-flex op-flex-column demand-content">
            <view class="op-flex">
              <view class="demand-content-title">房屋面积</view>
              <view class="op-flex demand-content-input">
                <u-input
                  type="number"
                  v-model="houseArea"
                  placeholder="请输入房屋面积"
                  border="none"
                  :clearable="clearable"
                  input-align="right"
                  fontSize="13px"
                  maxlength="11"
                  @change="floatInputchange($event, 'houseArea')"
                ></u-input>
                <view class="op-m-l-10">m²</view>
              </view>
            </view>
            <view class="op-flex" @click="onClickArrowRight">
              <view class="demand-content-title">房屋户型</view>
              <view class="op-flex op-flex-end demand-content-input">
                <view class="houce-space-content" v-if="!houseType">请选择房屋户型</view>
                <view class="houce-space-content-active" v-else>{{ houseType }}</view>
                <view class="op-m-l-10" @click="onClickArrowRight">
                  <u-icon name="arrow-right" size="28rpx"></u-icon>
                </view>
              </view>
            </view>
            <view class="op-flex">
              <view class="demand-content-title">总预算</view>
              <view class="op-flex demand-content-input">
                <u-input
                  type="number"
                  v-model="totalBudget"
                  placeholder="请输入总预算"
                  border="none"
                  :clearable="clearable"
                  input-align="right"
                  fontSize="13px"
                  maxlength="11"
                  @change="floatInputchange($event, 'totalBudget')"
                ></u-input>
                <view class="op-m-l-10">万元</view>
              </view>
            </view>
          </view>
        </view>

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
      <SelectCategory ref="SelectCategory" :totalBudget="totalBudget" @save="saveQuotation(false)"></SelectCategory>
    </scroll-view>
    <QuotationFooter :list="btnList" bgColor="#81504F" @handle="saveQuotation"></QuotationFooter>
    <u-picker
      :show="showHouseType"
      :columns="houseTypeList"
      keyName="label"
      @confirm="changeHouseType"
      :closeOnClickOverlay="true"
      @close="showHouseType = false"
      @cancel="showHouseType = false"
    ></u-picker>
  </view>
</template>

<script>
// 全案预算报价
import { mapActions } from 'vuex'
import { Confirm } from '@/utils/dialog'
import { imageConfig } from '@/pages-price-package/static/config'
import QuotationFooter from '../components/QuotationFooter.vue'
import SelectCategory from '@/pages-price-package/ouboli/components/SelectCategory.vue'
import { nextTick } from '@/utils/uniapi'
export default {
  components: { QuotationFooter, SelectCategory },
  data() {
    return {
      imageConfig,
      btnList: [{ text: '选择套餐对比' }],
      planId: '',
      isSubmit: false,
      showHouseType: false,
      houseArea: null,
      houseType: '',
      totalBudget: null,
      houseTypeList: [],
      scrollHeight: `calc(100vh - 146rpx)`
    }
  },

  methods: {
    ...mapActions(['selectDictMapByCon']),
    async saveQuotation(jump = true) {
      const planData = this.$refs.SelectCategory.returnData()
      if (!planData) {
        return
      }
      if (this.isSubmit) {
        return
      }
      this.isSubmit = true
      const params = {
        quotationType: 'oboli',
        planId: this.planId,
        itemList: []
      }
      planData.forEach((item) => {
        item.children.forEach((items) => {
          params.itemList.push({
            columnId: items.id,
            unit: items.columnOptionValue.unit,
            number: items.columnOptionValue.number,
            price: items.columnOptionValue.price,
            name: items.name || ''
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
        // 保存客户需求
        this.savaBudgetDemand()
      }
      jump && this.jumpPage(data || this.planId)
      setTimeout(() => {
        this.isSubmit = false
        this.$refs.SelectCategory.clearData()
        this.houseArea = null
        this.houseType = ''
        this.totalBudget = null
      }, 2000)
    },
    // 保存客户需求
    async savaBudgetDemand() {
      const params = {
        planId: this.planId,
        area: +this.houseArea,
        houseType: this.houseType,
        budget: +this.totalBudget
      }
      const { status, data, message } = await this.$http('pricePackage/quotationBudgetDemandSave', params)
      if (!status) {
        this.$Toast(message || '客户需求保存失败')
      }
    },
    jumpPage(id) {
      this.$jumpTo({
        name: 'ouboli-comparison-package',
        params: { planId: id }
      })
    },
    onClickArrowRight() {
      this.showHouseType = true
    },
    async getHouseTypeList() {
      this.houseTypeList = [
        Array.from({ length: 6 }, (_, i) => `${i}室`),
        Array.from({ length: 6 }, (_, i) => `${i}厅`),
        Array.from({ length: 6 }, (_, i) => `${i}厨`),
        Array.from({ length: 6 }, (_, i) => `${i}卫`),
        Array.from({ length: 6 }, (_, i) => `${i}阳台`)
      ]
    },
    changeHouseType(value) {
      this.houseType = value.value.join('')
      this.showHouseType = false
      this.setScollTop()
    },
    floatInputchange(e, typeValue) {
      const val = e
      this.$nextTick(() => {
        // 限制只能输入一个.和2位小数
        let text = val.match(/^[\d|0]*(\.?\d{0,2})/g)[0] || ''
        // 当只输入.的时候前面补0
        if (text === '.') {
          text = '0.'
        }
        // 不能是01，02等0开头的值
        if (text.length === 2 && text.indexOf('.') < 0 && text[0] === '0') {
          text = text[1]
        }
        if (text === '0.00') {
          text = '0.01'
        }
        if (typeValue === 'houseArea') {
          this.houseArea = text
        } else if (typeValue === 'totalBudget') {
          this.totalBudget = text
        }
      })
      this.setScollTop()
    },
    // 初始化滚动组件高度
    async setScollTop() {
      const caseScrollList = await this.$u.getRect('#scroll-container')
      this.scrollHeight = `calc(100vh - ${caseScrollList.bottom}px - 146rpx)`
    }
  },
  async onLoad(query) {
    this.planId = query?.planId
    this.getHouseTypeList()
    nextTick(() => {
      this.$refs.SelectCategory && this.$refs.SelectCategory.initData(query?.planId)
    })
  }
}
</script>

<style lang="scss" scoped>
.budget-quotation {
  .scroll-panel {
    padding-bottom: 146rpx;
  }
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
    .demand-content {
      padding: 16rpx 34rpx;
      .demand-content-title {
        width: 100%;
        padding: 10rpx 0;
        width: 150rpx;
        font-size: 28rpx;
      }
      .demand-content-input {
        width: 100%;
        text-align: right;
        flex: 1;
        font-size: 26rpx;
        align-items: center;
        .houce-space-content {
          color: #c0c4cc;
          font-size: 26rpx;
          text-align: right;
        }
        .houce-space-content-active {
          color: #303133;
          font-size: 26rpx;
          text-align: right;
        }
      }
    }
  }
  .package-comparison-float {
    z-index: 999;
    position: absolute;
    width: 100%;
    text-align: center;
    .float-content {
      background: #fff;
      padding-bottom: 10rpx;
      border-bottom-left-radius: 10rpx;
      border-bottom-right-radius: 10rpx;
      border-style: solid;
      border-width: 2px;
      border-color: transparent;
      border-bottom-color: #f2f2f2;
      border-left-color: #f2f2f2;
      border-right-color: #f2f2f2;
      padding: 5rpx 30rpx;
      .float-content-label {
        font-size: 28rpx;
      }
    }
  }
}
</style>
