<template>
  <view class="commission-rule-detail">
    <view class="status-card">
      <view class="status-header">
        <view class="status-title">{{ statusText }}</view>
      </view>
    </view>

    <view class="rule-card">
      <view class="rule-header">
        <view class="rule-title">佣金规则如下：</view>
      </view>
      <view class="rule-content">
        <RuleInfo :rules="ruleList" :remarks="remarks" />
      </view>
    </view>
  </view>
</template>

<script>
import RuleInfo from '@/pages-super-broker/components/RuleInfo.vue'

export default {
  components: {
    RuleInfo
  },
  data() {
    return {
      statusText: '',
      ruleList: [],
      remarks: ''
    }
  },
  onLoad(options) {
    if (options.id) {
      this.getDetail(options.id)
    }
  },
  methods: {
    async getDetail(id) {
      const { status, data, message } = await this.$http('broker/getCommissionConfigInfo', { id })
      if (!status) {
        return this.$toast(message || '获取详情失败')
      }

      const statusMap = {
        wait_confirm: '中介待确认',
        confirmed: '中介已确认',
        rejected: '中介已驳回'
      }
      this.statusText = statusMap[data.status]
      this.ruleList = data.detailList
        .filter((item) => {
          if (item.settleType === 'gift_reward') {
            return item.giftAttachmentList && item.giftAttachmentList.length > 0
          }
          return item.settleValue || item.isStage
        })
        .sort((a, b) => a.sort - b.sort)
      this.remarks = data.remarks || ''
    }
  }
}
</script>

<style lang="scss" scoped>
.commission-rule-detail {
  padding: 24rpx;
  min-height: 100vh;
  background: #f5f6f7;

  .status-card,
  .rule-card {
    background: #ffffff;
    border-radius: 16rpx;
    padding: 24rpx;
    margin-bottom: 24rpx;
  }

  .status-card {
    .status-header {
      .status-title {
        font-size: 32rpx;
        font-weight: 600;
        color: $u-primary;
      }
    }
  }

  .rule-card {
    background: #f1f8ff;
    border: 2rpx solid #c9e3ff;
    .rule-header {
      padding-bottom: 24rpx;

      .rule-title {
        font-size: 30rpx;
        color: #333333;
      }
    }
  }
}
</style>
