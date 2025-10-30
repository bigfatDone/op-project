<template>
  <view class="cell-group op-p-lg" v-if="subsidyOrderInfo">
    <view class="cell-group__title op-m-b-lg op-flex-xy-center op-flex-between">
      客户信息
      <u-icon
        @click="show = !show"
        :label="show ? '收起' : '展开'"
        labelPos="left"
        labelSize="24rpx"
        labelColor="#999"
        :name="show ? 'arrow-up' : 'arrow-down'"
        color="#999"
        size="24rpx"
      ></u-icon>
    </view>
    <view class="title-line op-flex-y-center op-flex-between">
      <view class="cell-group__customer-name small op-nowrap">
        <view class="cell-group__customer-name--bg small" :style="customerNameBg"></view>
        客户：{{ subsidyOrderInfo.customerName || '' }}
      </view>
      <view class="cell-group__status">{{ getDictNameByValue('ROOT_MTDS_subsidy_order_status', subsidyOrderInfo.status) }}</view>
    </view>
    <view class="op-flex-y-center op-flex-between op-m-b-sm">
      <view class="cell-group__info m-b-0" @longpress="$copyText(subsidyOrderInfo.customerTel, '客户手机号')">
        客户手机号：{{ subsidyOrderInfo.customerTel || '' }}
      </view>
      <!-- 退款状态 -->
      <view class="op-font-sm op-color-333 op-nowrap op-text-right" v-if="subsidyOrderInfo.refundAuditStatus" style="width: 280rpx">
        {{ getDictNameByValue('ROOT_MTDS_subsidy_refund_audit_status', subsidyOrderInfo.refundAuditStatus) }}
      </view>
    </view>
    <view v-if="show">
      <view class="cell-group__info">登记时间：{{ formatDate(subsidyOrderInfo.createDt, 'yyyy/MM/dd HH:mm:ss') || '' }}</view>
      <view class="cell-group__info" @longpress="$copyText(subsidyOrderInfo.creator, '所属导购')">
        所属导购：{{ subsidyOrderInfo.creator || '' }}
      </view>
      <view class="cell-group__info" @longpress="$copyText(subsidyOrderInfo.serviceNo, '服务号')">
        服务号：{{ subsidyOrderInfo.serviceNo || '' }}
      </view>
      <view class="cell-group__info" @longpress="$copyText(subsidyOrderInfo.shopName, '所属门店')">
        所属门店：{{ subsidyOrderInfo.shopName || '' }}
      </view>
      <view class="cell-group__info" @longpress="$copyText(subsidyOrderInfo.no, '流水号')">流水号：{{ subsidyOrderInfo.no || '' }}</view>
      <view class="cell-group__info m-b-0">支付时间：{{ formatDate(subsidyOrderInfo.payDt, 'yyyy/MM/dd HH:mm:ss') }}</view>
      <view class="op-flex op-flex-between op-flex-wrap">
        <view class="cell-group__money">
          <text class="op-font-base op-color-333">金额合计：</text>
          <text class="cell-group__money--num">￥{{ getAmountThousands(subsidyOrderInfo.totalAmount) }}</text>
        </view>
        <view class="cell-group__money" v-if="paySuccess || refundTodo || refundSuccess">
          <text class="op-font-base op-color-333">补贴金额：</text>
          <text class="cell-group__money--num">￥{{ getAmountThousands(subsidyOrderInfo.subsidyAmount) }}</text>
        </view>
        <view class="cell-group__money" v-if="paySuccess || refundTodo || refundSuccess">
          <text class="op-font-base op-color-333">实际扣款：</text>
          <text class="cell-group__money--num">￥{{ getAmountThousands(subsidyOrderInfo.payAmount) }}</text>
        </view>
        <view class="cell-group__money" v-if="refundSuccess">
          <text class="op-font-base op-color-333">退款金额：</text>
          <text class="cell-group__money--num">￥{{ getAmountThousands(subsidyOrderInfo.refundAmount) }}</text>
        </view>
        <view class="cell-group__money" v-if="refundSuccess">
          <text class="op-font-base op-color-333">退款时间：</text>
          <text class="cell-group__money--num">{{ formatDate(subsidyOrderInfo.refundPayTime, 'yyyy/MM/dd HH:mm:ss') }}</text>
        </view>
      </view>
    </view>
  </view>
</template>
<script>
import { mapActions, mapGetters } from 'vuex'
import { getAmountThousands, formatDate, objectToStyle } from '@/utils/tools'
import { hexToRgb } from '@/pages-business/static/stateSubsidy'
export default {
  props: {
    subsidyOrderInfo: {
      type: Object,
      default: () => ({})
    },
    activityColor: {
      type: String,
      default: null
    },
    expanded: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      show: !!this.expanded
    }
  },
  computed: {
    ...mapGetters(['getDictNameByValue']),
    // 待签约
    signTodo() {
      return this.subsidyOrderInfo?.status === 'sign_todo'
    },
    // 待支付
    payTodo() {
      return this.subsidyOrderInfo?.status === 'pay_todo'
    },
    // 支付完成
    paySuccess() {
      return this.subsidyOrderInfo?.status === 'pay_success'
    },
    // 退款中
    refundTodo() {
      return this.subsidyOrderInfo?.status === 'refund_todo'
    },
    // 退款完成
    refundSuccess() {
      return this.subsidyOrderInfo?.status === 'refund_success'
    },
    // 客户名称底色
    customerNameBg() {
      const { r, g, b } = hexToRgb(this.activityColor)
      return objectToStyle({
        backgroundImage: `linear-gradient(270deg, #ffffff 0%, rgba(${r},${g},${b}, 0.15) 100%)`
      })
    }
  },
  async mounted() {
    /**
     * ROOT_MTDS_subsidy_order_status: MTDS字典-国补-登记状态
     * ROOT_MTDS_econtract_sign_status: MTDS字典-电子合同-签约进度
     * ROOT_MTDS_subsidy_refund_audit_status: MTDS字典-国补-退款状态
     */
    await this.selectDictMapByCon({
      dictTypeList: ['ROOT_MTDS_subsidy_order_status', 'ROOT_MTDS_econtract_sign_status', 'ROOT_MTDS_subsidy_refund_audit_status']
    })
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    getAmountThousands,
    formatDate
  }
}
</script>
<style lang="scss" scoped>
@import '@/pages-business/state-subsidy/scss/state-subsidy.scss';
</style>
