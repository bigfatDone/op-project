<template>
  <view class="cooperate-page">
    <view class="cooperate-rule">
      <view class="rule op-flex op-flex-column">
        <view class="rule-head op-required op-flex op-flex-y-center">
          模板名称：
          <u-input
            v-model="templateInfo.name"
            placeholder="请输入模板名称"
            border="bottom"
            :disabled="disabled"
            :customStyle="{
              fontSize: '36rpx',
              fontWeight: '500',
              padding: '0'
            }"
          />
        </view>
        <view class="rule-head op-required op-flex op-flex-y-center" @click="showChannelPicker">
          渠道模式：
          <u-input
            v-model="templateInfo.channelModeName"
            disabled
            :disabledColor="disabled ? '#f5f7fa' : '#ffffff'"
            placeholder="请选择渠道模式"
            border="bottom"
            suffixIcon="arrow-right"
            @click.native="showChannelPicker"
          ></u-input>
        </view>
        <view class="rule-content op-flex op-flex-row">
          <u-icon name="info-circle" size="14" color="#575B66"></u-icon>
          <text class="op-m-l-10">温馨提示:</text>
        </view>
        <view class="rule-content op-m-t-10">当单个客户满足配置的佣金规则时，系统可自动计算出每个带单客户的总佣金</view>
      </view>
    </view>
    <CommissionRule
      ref="commissionRule"
      :initData="initSettlementData"
      :channelMode="templateInfo.channelMode"
      :remarks.sync="templateInfo.remarks"
      :togetherSettle.sync="templateInfo.togetherSettle"
      :hasModeNode="hasModeNode"
      :disabled="disabled"
    />

    <div class="op-m-t-lg op-p-lg bottom-btn-safe-padding-bottom" style="height: 88rpx" v-if="!disabled"></div>

    <view class="btn-panel bottom-btn-safe-padding-bottom op-bg-fff op-flex op-p-lg" v-if="!disabled">
      <div class="btn" @click="submit">保存</div>
    </view>

    <u-picker
      :show="isChannelPickerVisible"
      :columns="channelModeList"
      keyName="label"
      :closeOnClickOverlay="true"
      @confirm="changeChannelMode"
      @close="isChannelPickerVisible = false"
      @cancel="isChannelPickerVisible = false"
    ></u-picker>
  </view>
</template>
<script>
import { asyncdDelay, formatDate } from '@/utils/tools'
import { setPageTitle } from '@/utils/uniapi'
import CommissionRule from '../components/CommissionRule.vue'
import { channelModeList, channelModeMap } from '../static'

export default {
  components: {
    CommissionRule
  },
  data() {
    return {
      loading: false,
      saveLoading: false,
      // 操作类型 detail: 详情，create: 新增, edit: 编辑
      templateType: null,
      templateInfo: {
        id: '',
        name: '',
        channelMode: '',
        channelModeName: '',
        detailList: [],
        togetherSettle: false,
        remarks: ''
      },
      initSettlementData: [],
      channelModeList: [channelModeList],
      isChannelPickerVisible: false,
      settleModePickerVisible: false,
      hasModeNode: []
    }
  },
  computed: {
    disabled() {
      return this.templateType === 'detail'
    }
  },
  methods: {
    formatDate,
    // 根据渠道类型是都展示节点
    showNode(node) {
      return node.channelModes.includes(this.templateInfo.channelMode)
    },
    updateDescription({ item, description }) {
      item.description = description
    },
    showChannelPicker() {
      if (this.disabled) {
        return
      }
      this.isChannelPickerVisible = true
    },
    changeChannelMode(val) {
      const value = val && val.value && val.value.length ? val.value[0].value : null
      const label = val && val.value && val.value.length ? val.value[0].label : null
      this.templateInfo.channelMode = value
      this.templateInfo.channelModeName = label
      this.isChannelPickerVisible = false
    },
    // 获取模板详情
    async getCommissionTempInfo() {
      if (this.loading || !this.templateInfo.id) {
        return
      }
      this.loading = true
      const { status, data } = await this.$http('broker/getCommissionTempInfo', {
        id: this.templateInfo.id,
        showZero: true
      })
      this.loading = false
      if (!status) {
        return
      }
      const _detailList = data?.detailList || []
      if (!_detailList.length) {
        return
      }

      this.initSettlementData = _detailList
      this.templateInfo.name = data?.name || ''
      this.templateInfo.togetherSettle = data?.togetherSettle || false
      this.templateInfo.channelMode = data?.channelMode || ''
      this.templateInfo.channelModeName = channelModeMap[data?.channelMode] || ''
      this.templateInfo.remarks = data?.remarks || ''
    },
    // 保存
    async submit() {
      if (this.saveLoading) {
        return
      }
      const settlementList = this.$refs.commissionRule.getSettlementList()
      let valid = true
      settlementList.forEach((item) => {
        item.settleValue = item.settleType === 'gift_reward' ? 0 : item.settleValue
        if (item.settleValue > 0 && !item.settleType) {
          this.$Toast('请完善节点【' + item.settleNodeName + '】佣金配置')
          valid = false
          return
        }
      })
      if (!valid) {
        return
      }
      if (!this.templateInfo.name) {
        this.$Toast('请输入模板名称')
        return
      }
      if (!this.templateInfo.channelMode) {
        this.$Toast('请选择渠道模式')
        return
      }
      // 存在ID则实现更新，否则保存
      // 过滤没有配置数据的节点
      const detailList = settlementList.filter((item) => {
        // 礼品奖励类型：必须有附件
        if (item.settleType === 'gift_reward') {
          return item.giftAttachmentList?.length > 0
        }
        // 阶梯模式：必须有阶梯配置
        if (item.settleMode === 'stage') {
          return item.stageConfigList?.length > 0
        }
        // 固定模式：必须有设定值
        if (item.settleMode === 'fixed') {
          return !!item.settleValue
        }
        return true
      })
      this.templateInfo.detailList = detailList
      // 固定模式下，清空阶梯配置
      this.templateInfo.detailList.forEach((item) => {
        if (item.settleMode === 'fixed') {
          item.stageConfigList = []
        } else if (item.stageConfigList) {
          item.stageConfigList.forEach((stage) => {
            stage.settleType = item.settleType === 'one_price' ? 'contract_price_ratio' : item.settleType
          })
        }
      })
      // 过滤掉非当前channelMode的节点
      this.templateInfo.detailList = this.templateInfo.detailList.filter((item) =>
        item.channelModes.includes(this.templateInfo.channelMode)
      )
      this.saveLoading = true
      const { status, message } = await this.$http('broker/saveCommissionTempInfo', this.templateInfo, {
        loading: '保存中...'
      })
      this.saveLoading = false
      if (!status) {
        this.$Toast(message, '设置佣金失败')
        return
      }
      this.$Toast('保存成功！')
      await asyncdDelay(1000)
      uni.$emit('refreshCommissionTempList')
      this.$back()
    },
    // 获取阶梯模式配置
    async getModeConfig() {
      const { status, data } = await this.$http('broker/confirmConfigInfo', { id: 2 })
      if (status) {
        this.hasModeNode = data?.content ? JSON.parse(data.content) : []
      }
    }
  },
  onLoad(query) {
    setPageTitle(query?.title || '佣金规则详情')
    this.templateInfo.id = query?.templateId || ''
    this.templateType = query?.type || 'detail'
    if (query?.channelMode) {
      this.templateInfo.channelMode = parseInt(query.channelMode) || 1
      this.templateInfo.channelModeName = channelModeMap[query?.channelMode] || ''
    }
    this.getCommissionTempInfo()
    this.getModeConfig()
  },
  onUnload() {
    uni.$off('stageConfigConfirm')
  }
}
</script>
<style lang="scss" scoped>
.cooperate-rule {
  padding: 19rpx 24rpx 0 24rpx;
  .rule {
    background: #ffffff;
    border-radius: 16rpx;
    padding: 24rpx;
    .rule-head {
      font-weight: 500;
      font-size: 36rpx;
      color: #333333;
      padding-top: 16rpx;
      padding-bottom: 18rpx;
    }
    .rule-content {
      font-weight: 400;
      font-size: 24rpx;
      color: #474b4e;
    }
  }
}

.btn-panel {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10;
  .btn {
    height: 88rpx;
    line-height: 88rpx;
    border-radius: 44rpx;
    background: #4378ff;
    color: #fff;
    text-align: center;
    flex: 1;

    font-family: PingFangSC-SNaNrpxibold;
    font-weight: 600;
    font-size: 32rpx;
    &.disabled {
      opacity: 0.5;
    }
  }
}
</style>
