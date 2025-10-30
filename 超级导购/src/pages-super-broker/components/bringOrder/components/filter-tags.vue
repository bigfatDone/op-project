<template>
  <view class="sale-tool-case-filter">
    <view class="case-filter-position">
      <view class="case-filter-content conditions-panel" :style="{ height: 'auto' }" id="case-filter-content">
        <template v-for="(item, index) in tagList">
          <view class="condition op-flex-xy-center" :key="index" v-if="item.children && item.children.length && isHasShow(item)">
            <view class="label">{{ item.name }}</view>
            <view class="scroll-view">
              <scroll-view style="width: 100%; height: 80rpx" :scroll-x="true">
                <view class="list op-flex-y-center">
                  <view
                    v-for="(cItem, cIndex) in item.children"
                    :key="cIndex"
                    class="item"
                    :class="{ active: item.select.includes(cItem.code) }"
                    @click="handSelectTag(index, cItem.code)"
                  >
                    {{ cItem.name }}
                    <div class="badge-box">
                      <u-badge numberType="overflow" type="error" max="999" :value="getStatisticsValue(item, cItem)"></u-badge>
                    </div>
                  </view>
                </view>
              </scroll-view>
            </view>
          </view>
        </template>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  inject: ['statistics'],
  data() {
    return {
      tagList: [],
      customerStatisticsMap: {
        wait_customer_confirm: 'customerWaitCustomerConfirm',
        wait_confirm: 'customerWaitConfirm',
        rejected: 'customerRejected',
        reported_order: 'customerReportedOrder',
        entered_shop: 'customerEnteredShop',
        measured: 'customerMeasured',
        paid_deposit: 'customerPaidDeposit',
        signed_contract: 'customerSignedContract',
        have_production_order: 'customerHaveProductionOrder',
        installed: 'customerInstalled',
        invalid: 'customerInvalid'
      },
      settleStatisticsMap: {
        settled: 'settleSettled',
        wait_settle: 'settleWaitSettle',
        wait_confirm: 'settleWaitConfirm'
      }
    }
  },
  computed: {
    subStatistics() {
      return this.statistics
    }
  },
  methods: {
    // 已签合同才显示合同类型
    isHasShow(tag) {
      if (tag.name !== '合同类型') {
        return true
      }
      const selectCustomerTag = this.tagList.find((item) => item.name === '客户状态')?.select
      return selectCustomerTag.includes('signed_contract')
    },
    init(tagList) {
      this.tagList = this.$deepClone(tagList)
    },
    handSelectTag(index, code) {
      // 选中客户状态，重置合同类型
      if (this.tagList[index].name === '客户状态') {
        this.tagList[1].select = ['all']
      }
      const selects = this.tagList[index]?.select || []
      const codeIndex = selects.indexOf(code)
      if (codeIndex > -1) {
        return
        // this.tagList[index].select = []
      } else {
        this.tagList[index].select = [code]
      }
      this.$emit('confirm', this.tagList)
    },
    // 查看更多搜索
    async handleMore() {
      this.$nextTick(() => {
        if (this.$refs.linkageTagRef) {
          this.$refs.linkageTagRef.setComposes(this.linkageComposes)
          this.$refs.linkageTagRef.initCollapse()
        }
        this.$refs.collapse.init()
      })
    },
    // 确认搜索
    async handleConfirm() {
      await this.asyncdDelay(100)
      await this.confirmData()
    },
    async confirmData() {
      this.$emit('confirm', {})
    },
    getStatisticsValue(item, cItem) {
      if (item.name === '客户状态') {
        return this.subStatistics[this.customerStatisticsMap[cItem.code]]
      }
      if (item.name === '结算状态') {
        return this.subStatistics[this.settleStatisticsMap[cItem.code]]
      }
      return 0
    }
  }
}
</script>
<style lang="scss">
.conditions-panel {
  .condition {
    height: 80rpx;
    padding: 0 24rpx;
  }
  .label {
    /* width: 120rpx; */
    text-align: center;
    font-size: 24rpx;
    font-weight: 500;
    color: #333333;
    letter-spacing: 1rpx;
    margin-right: 12rpx;
  }
  .scroll-view {
    width: calc(100% - 130rpx);
  }
  .list {
    padding: 0 12rpx;
    height: 100%;
  }
  .item {
    position: relative;
    margin-right: 24rpx;
    padding: 0 24rpx;
    text-align: center;
    height: 58rpx;
    line-height: 58rpx;
    font-size: 24rpx;
    font-weight: 400;
    color: #666666;
    white-space: nowrap;
    &.active {
      height: 58rpx;
      background: #dfeafc;
      font-weight: 500;
      font-size: 24rpx;
      color: #333333;
      border-radius: 29rpx;
    }
    .badge-box {
      position: absolute;
      top: -4rpx;
      right: -36rpx;
      width: fit-content;
    }
  }
}
.sale-tool-case-filter {
  box-sizing: border-box;
  background-color: #fff;
  .case-filter-position {
    position: relative;
    overflow: hidden;
    background-color: #fff;
    z-index: 2;
  }
  .case-filter-content {
    box-sizing: content-box;
    background-color: #ffffff;
    position: relative;
    z-index: 199;
    overflow: hidden;
    box-sizing: border-box;
    &-group {
      display: flex;
      align-items: center;
      margin-top: 12rpx;
    }
    &-title {
      padding-left: 42rpx;
      width: 140rpx;
      font-size: 24rpx;
      font-weight: 500;
      color: #333;
      box-sizing: border-box;
    }
    &-tabs {
      width: calc(100% - 160rpx);
      &-group {
        width: 100%;
      }
      &-item {
        float: left;
        font-size: 24rpx;
        font-weight: 400;
        height: 45rpx;
        width: calc(33.33% - 24rpx);
        background-color: #f1f3f5;
        color: #606266;
        border-radius: 40rpx;
        margin-right: 12rpx;
        margin-bottom: 12rpx;
        padding: 0 6rpx;
        &:nth-child(3n) {
          margin-right: 0;
        }
        &.active {
          background-color: #e9f1fc;
          border-radius: 29rpx;
        }
      }
      &-name {
        width: 100%;
        text-align: center;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      /deep/ .u-tab-item {
        z-index: 10;
      }
    }
  }
}
</style>
