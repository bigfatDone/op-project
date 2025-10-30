<template>
  <view class="pages-toto-task__standard-roduct">
    <view class="content">
      <sl-card title="标准品产品信息">
        <view slot="right">
          <view v-if="contractConfirmStatus === 'nopass' || !contractConfirmStatus">
            <view class="select-btn" @click="gotoEditStandardProduct" v-if="isEdit">添加/编辑</view>
          </view>
        </view>
        <view slot="content" class="op-p-lg">
          <u-alert
            type="primary"
            fontSize="24rpx"
            description="说明：添加的标准品将作为合同内容需客户确认，同时客户也只能查看已确认的标准品物流及只能针对这部分标准品发起报修，请仔细检查客户所需标准品是否添加齐全。"
          ></u-alert>
          <view class="op-m-t-lg">
            <view v-if="orderStandardProducts.length" style="background-color: #f1f3f5" class="op-p-b-lg">
              <StandardFormTable v-if="orderStandardProducts.length" :list="orderStandardProducts" :isEdit="false"></StandardFormTable>
            </view>
            <view v-else class="no-data">暂未添加标准品</view>
          </view>
        </view>
      </sl-card>
    </view>
  </view>
</template>

<script>
import StandardFormTable from '../../business-pages/order-standard-products/components/standardFormTable.vue'
/**
 * 标准品信息
 */
export default {
  components: { StandardFormTable },
  props: {
    // 合同信息
    orderContractSignInfo: {
      type: Object,
      default: () => {
        return {}
      }
    },
    // 服务单信息
    orderSimpleInfo: {
      type: Object,
      default: () => {
        return {}
      }
    },
    // 合同确认状态
    contractConfirmStatus: {
      type: String,
      default: ''
    },
    // 是否可编辑
    isEdit: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {}
  },
  computed: {
    // 标准品List
    orderStandardProducts() {
      return this.orderContractSignInfo?.orderStandardProducts || []
    }
  },
  methods: {
    // 跳转到标准品添加列表
    gotoEditStandardProduct() {
      this.$storage.setItem('orderStandardProducts', this.orderContractSignInfo.orderStandardProducts)
      this.$jumpTo({
        name: 'order-standard-products',
        params: {
          brand: this.orderSimpleInfo.brand,
          category: this.orderSimpleInfo.category,
          marketClassify: this.orderSimpleInfo.belongMarketClassify
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.pages-toto-task__standard-roduct {
  .select-btn {
    color: #fff;
    background-color: #4378ff;
    border-color: #4378ff;
    border-width: 1px;
    border-style: solid;
    display: inline-block;
    min-width: 100rpx;
    border-radius: 6rpx;
    font-size: 10px;
    line-height: 1;
    padding: 5rpx 10rpx;
    text-align: center;
  }
  .no-data {
    height: 100rpx;
    line-height: 100rpx;
    padding-top: 24rpx;
    text-align: center;
    color: #666666;
    font-size: 26rpx;
  }
}
</style>
