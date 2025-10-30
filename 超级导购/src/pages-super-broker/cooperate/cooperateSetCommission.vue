<template>
  <view class="cooperate-page">
    <view class="cooperate-rule">
      <view class="rule op-flex op-flex-column">
        <view class="rule-head">佣金规则</view>
        <view v-if="!isCompany" class="rule-content op-flex op-flex-row">
          <u-icon name="info-circle" size="14" color="#575B66"></u-icon>
          <text class="op-m-l-10">温馨提示:</text>
        </view>
        <view v-if="isCompany" class="rule-content op-m-t-10">
          <!-- TODO: 冯老板说：先不显示，现在上面不给充值和线上结算-->
          <!-- 充值金额用途于发放给中介佣金结算，余额充足时系统自动发放中介；余额不足时则会发放失败，请及时确保金额充足。 -->
        </view>
        <view v-else class="rule-content op-m-t-10">当单个客户满足配置的佣金规则时，系统可自动计算出每个带单客户的总佣金</view>
      </view>
    </view>
    <sl-u-tabs
      v-if="!isCompany"
      :list="tabList"
      :current="currentTab"
      @change="handleTabChange"
      :activeStyle="{ color: '$u-primary', fontWeight: 600 }"
      :inactiveStyle="{ color: '#666666', fontWeight: 400 }"
      itemStyle="height:88rpx;font-size:32rpx;"
      lineColor="$u-primary"
      lineWidth="40"
    ></sl-u-tabs>
    <view v-show="currentTab === 0">
      <CommissionRule
        ref="commissionRule"
        :initData="initSettlementData"
        :channelMode="channelMode"
        :remarks.sync="params.remarks"
        :togetherSettle.sync="params.togetherSettle"
        :hasModeNode="hasModeNode"
        :disabled="false"
        :isCompany="isCompany"
      />
    </view>
    <view v-show="currentTab === 1" class="adjust-record">
      <!-- 调整记录内容区域 -->
      <view class="adjust-list" v-if="adjustRecordList.length > 0">
        <view class="adjust-item" v-for="(item, index) in adjustRecordList" :key="index">
          <view class="adjust-item__top op-flex op-flex-between op-flex-items-start">
            <view class="submitter">提交人：{{ item.creator }}</view>
            <view class="status">
              {{ item.statusText }}
              <view v-if="item.status === 'rejected'" class="reason" @click="showReason(item)">查看原因</view>
            </view>
          </view>
          <view class="op-flex op-flex-between op-flex-items-center">
            <view class="submit-time op-m-t-sm">提交时间：{{ formatDate(item.createTime, 'yyyy-MM-dd HH:mm:ss') }}</view>
            <view class="detail-btn op-m-t-sm" @click="showDetail(item)">查看详情</view>
          </view>
        </view>
      </view>
      <u-loadmore
        v-if="loading === 'loading' || (loading !== 'loading' && adjustRecordList.length)"
        :status="loading"
        loading-text="努力加载中"
        loadmore-text="轻轻上拉"
        nomore-text="我是有底线的"
        bgColor="transparent"
      />
      <u-empty v-else mode="list" text="暂无数据" :icon="emptyImg"></u-empty>
    </view>
    <div v-show="currentTab === 0" class="op-m-t-lg op-p-lg bottom-btn-safe-padding-bottom" style="height: 88rpx"></div>
    <view v-show="currentTab === 0" class="btn-panel bottom-btn-safe-padding-bottom op-bg-fff op-flex op-p-lg">
      <template v-if="isCompany">
        <div class="btn submit" @click="saveFn">保存</div>
      </template>
      <template v-else>
        <div class="btn cancel" @click="handleCancel">取消</div>
        <div class="btn submit" @click="submit">提交调整</div>
      </template>
    </view>
  </view>
</template>
<script>
import CommissionRule from '../components/CommissionRule.vue'
import { EMPTY_LIST_IMG } from '@/utils/_var'
import { Confirm, Modal } from '@/utils/dialog'
import { formatDate } from '@/utils/tools'
import { mapGetters } from 'vuex'

export default {
  components: {
    CommissionRule
  },
  data() {
    return {
      emptyImg: EMPTY_LIST_IMG,
      loading: false,
      isCompany: false,
      currentTab: 0,
      tabList: [{ name: '当前规则' }, { name: '调整记录' }],
      channelMode: null,
      params: {
        orgId: '',
        brokerId: '',
        configList: [],
        togetherSettle: false,
        remarks: ''
      },
      dataList: [],
      adjustRecordList: [],
      adjustRecordPageNo: 1,
      adjustRecordPageSize: 10,
      adjustLoading: 'loading',
      initSettlementData: [],
      submitLoading: false,
      hasModeNode: []
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    formatDate,
    async getDataList() {
      if (this.loading) {
        return
      }
      const params = this.$deepClone(this.query)
      this.loading = true
      const { status, data } = await this.$http('broker/getCommissionConfigListInfo', params)
      this.loading = false
      if (!status) {
        return
      }
      if (data.detailList.length > 0) {
        this.initSettlementData = data.detailList
        this.params.togetherSettle = data.detailList[0].togetherSettle
        this.params.remarks = data.remarks || ''
      }
    },
    async getCompanyRules() {
      const { status, data } = await this.$http('broker/getCommissionNodeRatioInfo', {
        type: 'enterprise',
        businessId: this.query.companyId,
        orgId: this.query.orgId,
        selectLast: true,
        supplementNode: false,
        notDataReturnEnterpriseRation: false
      })
      if (!status || !data) {
        return
      }
      this.params.remarks = data.remarks || ''
      if (data.commissionNodeRatioList && data.commissionNodeRatioList.length > 0) {
        this.initSettlementData = data.commissionNodeRatioList
        this.params.togetherSettle = data.commissionNodeRatioList[0].togetherSettle
      }
    },
    handleTabChange({ index }) {
      this.currentTab = index
    },
    handleCancel() {
      uni.navigateBack()
    },
    async saveFn() {
      const settlementList = this.$refs.commissionRule.getSettlementList()
      const params = {
        type: 'enterprise',
        businessId: this.query.companyId,
        orgId: this.query.orgId,
        remarks: this.params.remarks,
        nodeDetailAndRatioCmdList: this.$deepClone(settlementList)
      }
      params.nodeDetailAndRatioCmdList.forEach((item) => {
        delete item.giftAttachmentList
        item.togetherSettle = this.params.togetherSettle
        item.stageConfigList.map((stageConfig) => {
          stageConfig.settleType = item.settleType
          return stageConfig
        })
        // 将数值转换为整型避免浮点误差 (扩展函数)
        const toCent = (v) => Math.round(Number(v || 0) * 100)
        const _settleValue = toCent(item.settleValue)
        // 计算企业佣金比例
        const sum = [
          toCent(item.personalCommissionRatio),
          toCent(item.currentDepartmentCommissionRatio),
          toCent(item.superiorDepartmentCommissionRatio)
        ].reduce((a, b) => a + b, 0)
        item.enterpriseCommissionRatio = +((_settleValue - sum) / 100).toFixed(2)
      })
      // 历史数据过滤掉非当前channelMode的节点
      params.nodeDetailAndRatioCmdList = params.nodeDetailAndRatioCmdList.filter((item) => item.channelModes.includes(this.channelMode))
      Confirm({
        title: '温馨提示',
        content: '将提交新佣金结算规则给合作企业/工作室确认?',
        confirm: async () => {
          if (this.submitLoading) {
            return
          }
          this.submitLoading = true
          const { status, message } = await this.$http('broker/commissionUpdate', params)
          this.submitLoading = false
          if (!status) {
            this.$Toast(message, '设置佣金失败')
            return
          }
          this.$Toast('保存成功！')
          setTimeout(() => {
            uni.navigateBack()
          }, 300)
        }
      })
    },
    // 保存
    async submit() {
      const settlementList = this.$refs.commissionRule.getSettlementList()
      const params = this.$deepClone(this.params)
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
      Confirm({
        title: '温馨提示',
        content: '将提交新佣金结算规则给中介确认?',
        confirm: async () => {
          if (this.submitLoading) {
            return
          }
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
          params.configList = detailList
          // 固定模式下，清空阶梯配置
          params.configList.forEach((item) => {
            if (item.settleMode === 'fixed') {
              item.stageConfigList = []
            } else if (item.stageConfigList) {
              item.stageConfigList.forEach((stage) => {
                stage.settleType = item.settleType === 'one_price' ? 'contract_price_ratio' : item.settleType
              })
            }
          })
          params.orgId = this?.userInfo?.orgId
          params.channelMode = this.channelMode
          // 历史数据过滤掉非当前channelMode的节点
          params.configList = params.configList.filter((item) => item.channelModes.includes(this.channelMode))
          this.submitLoading = true
          const { status, message } = await this.$http('broker/saveBatchCommissionConfig', params)
          this.submitLoading = false
          if (!status) {
            this.$Toast(message, '设置佣金失败')
            return
          }
          this.$Toast('保存成功！')
          setTimeout(() => {
            uni.navigateBack()
          }, 999)
        }
      })
    },
    showReason(item) {
      Modal({
        content: `驳回原因：${item.rejectReason}`,
        confirmText: '确认',
        showCancel: false
      })
    },
    showDetail(item) {
      this.$jumpTo({
        name: 'commission-rule-detail',
        params: {
          id: item.id
        }
      })
    },
    async getAdjustRecordList() {
      this.adjustLoading = 'loading'
      const { status, data } = await this.$http('broker/getCommissionConfigPage', {
        brokerId: this.query.brokerId,
        orgId: this.query.orgId,
        pageNo: this.adjustRecordPageNo,
        pageSize: this.adjustRecordPageSize,
        orderDescs: [
          {
            col: 'create_time',
            desc: true
          }
        ]
      })
      if (!status) {
        this.adjustLoading = 'error'
        return
      }
      const statusMap = {
        wait_confirm: '中介待确认',
        confirmed: '中介已确认',
        rejected: '中介已驳回'
      }
      data.records.forEach((item) => {
        item.statusText = statusMap[item.status]
      })
      if (this.adjustRecordPageNo === 1) {
        this.adjustRecordList = data.records
      } else {
        this.adjustRecordList.push(...data.records)
      }
      this.adjustLoading = data.total > this.adjustRecordList.length ? 'loadmore' : 'nomore'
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
    this.query = query
    this.params.orgId = query?.orgId
    this.params.brokerId = query?.brokerId
    this.isCompany = !!query?.companyId
    if (query?.channelMode) {
      this.channelMode = Number(query.channelMode)
    }
    if (query?.companyId) {
      this.getCompanyRules()
    } else {
      this.getDataList()
      this.getAdjustRecordList()
    }
    this.getModeConfig()
  },
  // 下拉刷新
  async onPullDownRefresh() {
    if (this.isCompany) {
      await this.getCompanyRules()
    } else if (this.currentTab === 0) {
      await this.getDataList()
    } else {
      this.adjustRecordPageNo = 1
      await this.getAdjustRecordList()
    }
    uni.stopPullDownRefresh()
  },
  // 上拉加载
  onReachBottom() {
    if (this.currentTab === 1 && this.adjustLoading === 'loadmore') {
      this.adjustRecordPageNo += 1
      this.getAdjustRecordList()
    }
  }
}
</script>
<style lang="scss" scoped>
.adjust-record {
  padding: 24rpx;
  .adjust-item {
    background: #ffffff;
    border-radius: 12rpx;
    padding: 24rpx;
    margin-bottom: 24rpx;
    &:last-child {
      margin-bottom: 0;
    }
    &__top {
      margin-bottom: 12rpx;
    }
    .submitter {
      font-size: 32rpx;
      color: #333333;
      font-weight: 500;
    }
    .submit-time {
      font-size: 24rpx;
      color: #999;
      margin-top: 12rpx;
    }
    .status {
      font-size: 28rpx;
      color: $u-primary;
      text-align: right;
      .reason {
        padding-top: 12rpx;
        font-size: 24rpx;
        color: #333;
      }
    }
    .detail-btn {
      padding: 14rpx 60rpx;
      background: #f6faff;
      border: 2rpx solid #e5f0fd;
      border-radius: 32rpx;
      font-size: 26rpx;
      text-align: center;
      color: $u-primary;
    }
  }
  .empty-record {
    height: 300rpx;
    background: #ffffff;
    border-radius: 16rpx;
    text {
      font-size: 30rpx;
      color: #999999;
    }
  }
}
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
    text-align: center;
    flex: 1;
    font-family: PingFangSC-SNaNrpxibold;
    font-weight: 600;
    font-size: 32rpx;
    &.disabled {
      opacity: 0.5;
    }
    &.cancel {
      background: #f2f2f2;
      color: #333;
      margin-right: 24rpx;
    }
    &.submit {
      background: #4378ff;
      color: #fff;
    }
  }
}
</style>
