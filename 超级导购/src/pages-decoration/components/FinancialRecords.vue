<template>
  <!-- 收款记录 -->
  <scroll-view scroll-y class="op-height-100 op-p-y-sm" style="padding-top: 0px">
    <div class="head-panel op-flex-y-center op-flex-between">
      <div class="title-panel op-p-x-lg op-flex-y-center">
        <view class="icon-panel op-m-r-base">
          <div class="iconfont icon-shoukuanjilu"></div>
        </view>
        <text class="title">收款记录</text>
      </div>
      <div v-if="total && total > 0" class="total">合计{{ total }}元</div>
    </div>
    <u-empty
      v-if="receiptList.length === 0 && loading === 'success'"
      mode="list"
      text="暂无数据"
      icon="https://mtdsosscdn.oppein.com/empty/list.png"
    ></u-empty>
    <view class="card-panel op-p-x-lg op-p-y-sm" v-for="(item, index) in receiptList" :key="item.receiptId">
      <view class="head-panel op-flex-between op-flex-y-center">
        <div class="title-panel op-flex-y-center">
          <view class="icon-panel"></view>
          <text class="title">{{ item.receiptNo }}</text>
        </div>

        <div class="collapse-panel op-flex-y-center" @click="itemToggle(index)">
          <text>{{ item.toggle ? '收起' : '展开' }}</text>
          <u-icon :name="item.toggle ? 'arrow-up' : 'arrow-down'" color="#93A4D0" size="18rpx"></u-icon>
        </div>
      </view>
      <div class="content-panel" v-if="item.toggle">
        <view class="card-panel op-p-x-lg op-p-y-sm" v-for="(water, index2) in item.receiptOrderList" :key="water.id">
          <view class="head-panel op-flex-between op-flex-y-center">
            <div class="title-panel op-flex-y-center">
              <view class="icon-panel"></view>
              <text class="title">流水{{ index2 + 1 }}</text>
            </div>

            <div class="collapse-panel op-flex-y-center" @click="waterToggle(index, index2)">
              <text>{{ water.toggle ? '收起' : '展开' }}</text>
              <u-icon :name="water.toggle ? 'arrow-up' : 'arrow-down'" color="#93A4D0" size="18rpx"></u-icon>
            </div>
          </view>
          <div class="content-panel" v-if="water.toggle">
            <view class="cell op-flex-between op-flex-y-center">
              <view class="label op-nowrap">流水号</view>
              <view class="content">{{ water.receiptOrderNo }}</view>
            </view>
            <view class="cell op-flex-between op-flex-y-center">
              <view class="label op-nowrap">服务单号</view>
              <view class="content">{{ water.brandName + water.categoryName + water.no }}</view>
            </view>
            <view class="cell op-flex-between op-flex-y-center">
              <view class="label op-nowrap">{{ water.receiptItemName }}</view>
              <view class="content">{{ water.receiptAmount / 100 }}元</view>
            </view>
            <view class="cell op-flex-between op-flex-y-center">
              <view class="label op-nowrap">收款项目</view>
              <view class="content">{{ water.receiptProjectName }}</view>
            </view>
            <view class="cell op-flex-between op-flex-y-center">
              <view class="label op-nowrap" style="width: 120rpx">结算方式</view>
              <view class="content op-flex-1">{{ water.receiptModeType }}</view>
            </view>
            <view class="cell op-flex-between op-flex-y-center">
              <view class="label op-nowrap">收款银行卡</view>
              <view class="content">{{ water.bankSimpleName || '无' }}</view>
            </view>
            <view class="cell op-flex-between op-flex-y-center">
              <view class="label op-nowrap">凭证号</view>
              <view class="content">{{ water.receiptVoucherNo || '无' }}</view>
            </view>
            <view class="cell op-flex-between op-flex-y-center">
              <view class="label op-nowrap">备注</view>
              <view class="content">{{ water.receiptRemark || '无' }}</view>
            </view>
          </div>
          <div class="content-panel">
            <view class="cell op-flex-between op-flex-y-center">
              <view class="label op-nowrap">附件</view>
              <view class="content">
                <text v-if="!water.attachments">无</text>
                <sl-upload
                  v-model="water.attachments"
                  accept="all"
                  :width="294 / 4"
                  :height="294 / 4"
                  :deletable="false"
                  isPrivate
                  :disabled="true"
                  listType="text"
                ></sl-upload>
              </view>
            </view>
          </div>
        </view>
      </div>
    </view>
  </scroll-view>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
import { formatDate } from '@/utils/tools'
export default {
  data() {
    return {
      loading: '',
      receiptList: [],
      total: 0
    }
  },
  computed: {
    ...mapGetters(['getDictCodeName', 'customerInfo']),
    // 服务单关联的报备
    serviceNoInfo() {
      return (this.customerInfo && this.customerInfo.serviceNoInfo) || {}
    }
  },
  created() {
    this.selectDictMapByCon({
      dictTypeList: ['ROOT_brand', 'ROOT_category', 'ROOT_MTDS_FINANCE_receipt_project', 'ROOT_MTDS_FINANCE_receipt_item'],
      restart: true
    })
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    formatDate,
    async itemToggle(index) {
      const item = this.receiptList[index]
      item.toggle = !item.toggle
      if (item.receiptOrderList && item.receiptOrderList.length) {
        return
      }
      const { status, data } = await this.$http('finance/selectReceiptInfo', {
        id: item.receiptId
      })
      if (!status) {
        return
      }
      item.receiptOrderList = data.receiptOrderList.map((x) => ({
        ...x,
        toggle: false,
        brandName: this.getDictCodeName('ROOT_brand', 'ROOT_brand_' + x.businessData.brand),
        categoryName: this.getDictCodeName('ROOT_category', 'ROOT_category_' + x.businessData.category),
        no: x.businessData.no,
        receiptProjectName: this.getDictCodeName(
          'ROOT_MTDS_FINANCE_receipt_project',
          'ROOT_MTDS_FINANCE_receipt_project_' + x.receiptProject
        ),
        receiptItemName: this.getDictCodeName('ROOT_MTDS_FINANCE_receipt_item', 'ROOT_MTDS_FINANCE_receipt_item_' + x.receiptItem)
      }))
    },
    waterToggle(index, index2) {
      const item = this.receiptList[index].receiptOrderList[index2]
      item.toggle = !item.toggle
    },
    // 收款列表
    async getReceiptList() {
      const { status, data } = await this.$http('finance/getInternalReceiptList', {
        serviceId: this.serviceNoInfo.serviceId
      })
      if (!status) {
        return
      }
      this.receiptList = data.map((x) => ({
        ...x,
        toggle: false,
        receiptOrderList: []
      }))
      this.total = data.reduce((pre, cur) => {
        if (cur.receiptType !== 'receipt_type_tzd' && cur.payScene === 'offline') {
          return (parseFloat(pre) + parseFloat(cur.receiptTotalMoney)).toFixed(2)
        } else {
          return pre
        }
      }, 0)
    },

    async init() {
      this.loading = 'loading'
      await this.getReceiptList()
      this.loading = 'success'
    }
  }
}
</script>

<style lang="scss" scoped>
.title-panel {
  height: 80rpx;
  font-size: 32rpx;
  font-family: PingFangSC-Semibold, PingFang SC;
  font-weight: 600;
  color: #333333;
  line-height: 80rpx;
}
.total {
  font-size: 26rpx;
  color: #333333;
}
.card-panel {
  position: relative;

  & + .card-panel::before {
    content: '';
    display: block;
    position: absolute;
    left: 24rpx;
    right: 0;
    top: 0;
    height: 1rpx;
    background-color: #edeff5;
  }

  .title-panel {
    height: 74rpx;
    font-size: 28rpx;
    font-family: PingFangSC-Semibold, PingFang SC;
    font-weight: 600;
    color: #333333;
    line-height: 74rpx;
  }
  .collapse-panel {
    font-size: 24rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #93a4d0;
    line-height: 48rpx;
  }
  .cell {
    padding: 7rpx 0;
    font-size: 26rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #333333;
    line-height: 44rpx;
    .content {
      word-break: break-all;
      text-align: right;
    }
  }
}
</style>
