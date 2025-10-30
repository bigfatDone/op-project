<template>
  <div class="fund-custody-edit">
    <view class="fund-custody-item op-p-lg op-m-lg op-bg-fff">
      <div class="cell op-flex-y-center">
        <div class="label">客户信息</div>
        <div class="value op-flex-1" @click="selectCustomer">{{ customer ? customer.customerName : '选择客户' }}</div>
        <text class="iconfont icon-xiangyoujiantou1"></text>
      </div>
      <div class="cell op-flex-y-center">
        <div class="label" @click="showTips = true">
          客户身份证
          <u-icon name="info-circle" color="#575B66" size="28rpx"></u-icon>
        </div>
        <div class="value op-flex-1">
          <input v-model="params.customerIdCard" placeholder="请输入身份证" type="text" clearable border="none" />
        </div>
      </div>
      <div class="cell op-flex-y-center" @click="selectReceiptTypeShow = true">
        <div class="label">收款类型</div>
        <div class="value op-flex-1">{{ receiptTypeName }}</div>
        <text class="iconfont icon-xiangyoujiantou1"></text>
      </div>
      <u-picker
        :show="selectReceiptTypeShow"
        :columns="[receiptTypeList]"
        keyName="label"
        :immediateChange="true"
        @confirm="selectReceiptTypeConfirm"
        @cancel="selectReceiptTypeShow = false"
      ></u-picker>
      <div class="cell op-flex-y-center">
        <div class="label">定制合同金额(元)</div>
        <div class="value op-flex-1">
          <input v-model="params.customContractAmount" placeholder="请输入金额" type="digit" clearable border="none" />
        </div>
      </div>
      <div class="cell op-flex-y-center">
        <div class="label">装修合同金额(元)</div>
        <div class="value op-flex-1">
          <input v-model="params.decorationContractAmount" placeholder="请输入金额" type="digit" clearable border="none" />
        </div>
      </div>
      <div class="cell op-flex-y-center">
        <div class="label">总合同金额(元)</div>
        <div class="value op-flex-1">
          {{ totalAmount || '系统自动合计' }}
        </div>
      </div>
    </view>
    <view class="fund-custody-item op-p-x-lg op-m-lg op-bg-fff">
      <div class="tab-list op-flex-y-center">
        <div
          class="tab-item"
          :class="{ active: currentTabIndex === index }"
          @click="currentTabIndex = index"
          v-for="(item, index) in tabsList"
          :key="index"
        >
          {{ item.name }}
        </div>
      </div>
      <div v-if="currentTabIndex === 0" class="op-p-y-lg">
        <div class="panel" v-for="(item, index) in receiptList" :key="index">
          <div class="panel-title">第{{ item.nodeNum }}期收款 ({{ item.nodeName }})</div>
          <div class="panel-content">
            <view class="op-flex-y-center op-m-b-lg">
              <div class="op-flex-1">
                <text class="panel-label">收款比例：{{ Math.round(item.nodeRatio * 100) }}%</text>
              </div>
              <div class="op-flex-1">
                <text class="panel-label">
                  收款金额：{{ receiptAmountList[index] ? getAmountThousands(receiptAmountList[index].toFixed(2)) + '元' : '系统自动计算' }}
                </text>
              </div>
            </view>
            <text class="panel-label">说明：{{ item.remark }}</text>
          </div>
        </div>
      </div>
      <div v-else-if="currentTabIndex === 1" class="op-p-y-lg">
        <div class="panel" v-for="(item, index) in checkList" :key="index">
          <div class="panel-title">第{{ item.nodeNum }}期放款 ({{ item.nodeName }})</div>
          <div class="panel-content">
            <view class="op-flex-y-center op-m-b-lg">
              <div class="op-flex-1">
                <text class="panel-label">放款比例：{{ Math.round(item.nodeRatio * 100) }}%</text>
              </div>
              <div class="op-flex-1">
                <text class="panel-label">
                  放款金额：{{ checkAmountList[index] ? getAmountThousands(checkAmountList[index].toFixed(2)) + '元' : '系统自动计算' }}
                </text>
              </div>
            </view>
            <text class="panel-label">说明：{{ item.remark }}</text>
          </div>
        </div>
      </div>
    </view>
    <view class="foot-placeholder" style="height: 300rpx"></view>
    <view class="op-bg-fff fund-custody-footer op-p-lg bottom-btn-safe-padding-bottom">
      <view class="submit-btn" @click="handleSubmit()">保存</view>
    </view>
    <u-popup :show="showTips" mode="center" @close="showTips = false" round="12rpx" zIndex="999999" :safeAreaInsetBottom="false">
      <view class="tips_dialog">
        <view>
          <view class="explain-box-line">填写客户身份证用于创建客户资金托管账号（非必填，若未填则由客户支付时补充）</view>
        </view>
      </view>
    </u-popup>
  </div>
</template>
<script>
import { getAmountThousands } from '@/utils/tools'
export default {
  name: 'FundCustody',
  data() {
    return {
      tabsList: [
        { name: '客户支付', type: 'receipt' },
        { name: '验收放款', type: 'check' }
      ],
      currentTabIndex: 0,
      query: {
        id: '',
        templateType: ''
      },
      customer: null,
      receiptTypeList: [
        { value: 'decoration', label: '装修类' },
        { value: 'custom', label: '定制类' }
      ],
      selectReceiptTypeShow: false,
      params: {
        id: null,
        crmCustomerId: null,
        customerIdCard: null,
        customContractAmount: null,
        decorationContractAmount: null,
        receiptType: 'decoration'
      },
      receiptList: [],
      checkList: [],
      showTips: false
    }
  },
  computed: {
    receiptTypeName() {
      const rs = this.receiptTypeList.find((item) => item.value === this.params.receiptType)
      return rs?.label || ''
    },
    totalAmount() {
      return Number(this.params.customContractAmount || 0) + Number(this.params.decorationContractAmount || 0)
    },
    receiptAmountList() {
      return this.receiptList.map((item) => item.nodeRatio * this.totalAmount)
    },
    checkAmountList() {
      return this.checkList.map((item) => item.nodeRatio * this.totalAmount)
    }
  },
  methods: {
    getAmountThousands,
    selectCustomer() {
      if (this.params.id) {
        this.$Toast('编辑收款计划不允许重新选择客户')
        return
      }
      uni.$on('on-selector-customer', (customer) => {
        // console.log('on-selector-customer customer:', customer)
        if (customer && customer.selectDataList && customer.selectDataList[0]) {
          this.customer = customer.selectDataList[0]
          this.params.crmCustomerId = customer.selectDataList[0].customerId
        }
      })
      this.$jumpTo({ name: 'choose-customer', params: { autoBack: 'yes', model: 'single', hideTabs: 'potential' } })
    },
    selectReceiptTypeConfirm(e) {
      this.selectReceiptTypeShow = false
      this.params.receiptType = e.value[0].value
      this.getPlanList()
    },
    async getDetail() {
      const { status, data, message } = await this.$http('fundCustody/fundCustomerDetail', {
        id: this.params.id
      })
      if (!status) {
        this.$Toast(message || '获取失败')
        return
      }
      this.params.crmCustomerId = data.crmCustomerId
      this.params.customerIdCard = data.customerIdCard
      this.params.customContractAmount = data.customContractAmount
      this.params.decorationContractAmount = data.decorationContractAmount
      this.params.receiptType = data.receiptType
      this.customer = { customerName: data.customerName }
    },
    async getPlanList() {
      const { status, data, message } = await this.$http('fundCustody/planListTemplate', {
        templateType: this.params.receiptType
      })
      if (!status) {
        this.$Toast(message || '列表获取失败')
        return
      }
      this.receiptList = data.items.filter((x) => x.nodeType === 'receipt')
      this.checkList = data.items.filter((x) => x.nodeType === 'check')
    },
    async handleSubmit() {
      if (!this.params.crmCustomerId) {
        this.$Toast('请先选择客户')
        return
      }
      if (!this.totalAmount) {
        this.$Toast('请填写金额')
        return
      }
      if (this.params.customerIdCard) {
        if (!this.validatorIDCard(this.params.customerIdCard)) {
          this.$Toast('身份证格式错误')
          return
        }
      }
      const api = this.params.id ? 'fundCustody/fundCustomerUpdate' : 'fundCustody/fundCustomerAdd'
      const { status, message } = await this.$http(api, this.params)
      if (!status) {
        this.$Toast(message || '获取失败')
        return
      }
      uni.$emit('fundCustodyListUpdate')
      uni.$emit('fundCustodyDetailUpdate')
      this.$back()
    },
    //身份证格式校验
    validatorIDCard(val) {
      return /^[0-9]{17}[0-9X]$/i.test(val)
    }
  },
  async onLoad(query) {
    this.query = query
    this.params.id = query.id || ''
    if (this.params.id) {
      await this.getDetail()
    } else {
      this.params.receiptType = query.templateType
    }
    this.getPlanList()
  }
}
</script>
<style lang="scss" scoped>
.fund-custody-item {
  border-radius: 16rpx;
  font-weight: 400;
  font-size: 30rpx;
  font-family: PingFangSC-Regular;
  color: #333333;
  .cell {
    height: 90rpx;
    & + .cell {
      border-top: 1px solid #f5f5f5;
    }
  }
  .label {
    display: flex;
  }
  .value {
    text-align: right;
  }
  .iconfont {
    color: #cccccc;
    margin-left: 16rpx;
  }

  .panel + .panel {
    margin-top: 24rpx;
  }
  .panel-title {
    line-height: 45rpx;
    font-family: PingFangSC-Semibold;
    font-weight: 600;
    font-size: 32rpx;
    padding: 12rpx 0 24rpx;
    border-bottom: 1rpx solid #f5f5f5;
    margin-bottom: 24rpx;
  }
  .panel-label {
    line-height: 40rpx;
    font-size: 28rpx;
    // color: #333333;
  }
}

.tab-list {
  height: 84rpx;
  .tab-item {
    margin-right: 48rpx;
    position: relative;
    line-height: 45rpx;
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 32rpx;
    color: #333333;
    &.active {
      font-weight: 600;
      font-family: PingFangSC-Semibold;
      color: #4378ff;
      &::after {
        content: '';
        position: absolute;
        bottom: -17rpx;
        left: 50%;
        transform: translateX(-50%);
        width: 40rpx;
        height: 5rpx;
        background: #4378ff;
        border-radius: 3rpx 3rpx 0 0;
      }
    }
  }
}
// 底部操作区
.fund-custody-footer {
  position: fixed;
  width: 100%;
  left: 0;
  bottom: 0;
  box-shadow: 0px 2px 4px 0px #333;
  z-index: 9;
  box-sizing: border-box;
  background: #fff;
  .submit-btn {
    line-height: 88rpx;
    color: #fff;
    background: #4378ff;
    border-radius: 44rpx;
    font-size: 32rpx;
    text-align: center;
  }
}
.tips_dialog {
  width: 600rpx;
  padding: 40rpx;
  font-size: 28rpx;
  color: #666666;
  .explain-box-line {
    margin-bottom: 10rpx;
  }
}
</style>
