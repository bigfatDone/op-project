<template>
  <view class="return-record-details">
    <sl-collapse :title="taskName" toggler>
      <template #content>
        <view class="op-p-10">
          <sl-cell padding="10rpx 20rpx" title="审核意见" :border="false">
            <template #title>
              <view class="op-flex">
                审核意见
                <view class="op-required op-p-l-sm"></view>
              </view>
            </template>
            <view class="op-flex">
              <view class="tag op-m-r-20">不通过</view>
            </view>
          </sl-cell>
          <view v-if="confirmType === 't_hetongshentu'">
            <view v-for="(space, index) in nodeDetails.spaceList" :key="index">
              <view class="title">{{ '空间' + (index + 1) }}{{ space.spaceName }}</view>
              <sl-cell padding="10rpx 20rpx" title="备注" :border="false" :isBlock="true">
                <u-textarea v-model="space.remarkContractAudit" placeholder="无" placeholderStyle="font-size:26rpx" disabled></u-textarea>
              </sl-cell>
              <sl-cell padding="10rpx 20rpx" title="相关附件" :border="false" :isBlock="true">
                <sl-upload v-model="space.contractConfirmAttachments" disabled></sl-upload>
              </sl-cell>
            </view>
          </view>
          <view v-else>
            <sl-cell padding="10rpx 20rpx" title="备注" :border="false" :isBlock="true">
              <u-textarea v-model="nodeDetails.propose" disabled placeholder="无" placeholderStyle="font-size:26rpx"></u-textarea>
            </sl-cell>
            <sl-cell padding="10rpx 20rpx" title="相关附件" :border="false" :isBlock="true">
              <sl-upload v-model="nodeDetails.attachments" disabled></sl-upload>
            </sl-cell>
          </view>
        </view>
      </template>
    </sl-collapse>
    <sl-collapse v-if="returnRecord.length" title="历史记录" toggler>
      <template #content>
        <view v-for="item in returnRecord" :key="item.id" class="return-record op-m-b-lg">
          <sl-cell padding="24rpx 20rpx 0 20rpx" title="操作节点" :border="false">
            <view>{{ item.taskName }}</view>
          </sl-cell>
          <template v-if="item.moduleList && item.moduleList.length">
            <view v-for="(module, index) in item.moduleList" :key="index" class="module-list">
              <view class="module">
                <view class="module-title">空间{{ index + 1 }}：{{ module.spaceName }}</view>
              </view>
              <view class="module-remark">{{ module.remarkContractAudit || '无' }}</view>
            </view>
          </template>
          <template v-else>
            <view class="module-list">{{ item.dealRemark }}</view>
          </template>
          <sl-cell padding="10rpx 20rpx" title="审核人" :border="false">
            <view>{{ item.assigneeName }}</view>
          </sl-cell>
          <sl-cell padding="10rpx 20rpx" title="审核时间" :border="false">
            <view>{{ formatDate(item.actCompleteDt, 'yyyy-MM-dd HH:mm:ss') }}</view>
          </sl-cell>
        </view>
      </template>
    </sl-collapse>
  </view>
</template>
<script>
import { isJSON, formatDate } from '@/utils/tools'
export default {
  data() {
    return {
      orderId: '',
      taskName: '',
      returnRecord: [],
      nodeDetails: {},
      confirmType: ''
    }
  },
  methods: {
    formatDate: formatDate,
    // 获取回退列表数据
    async getHistoryData() {
      if (this.orderId === '') {
        return
      }
      const params = {
        type: 'orderTask',
        status: 'return',
        orderId: this.orderId,
        standardTaskCode: ''
      }
      const { status, data, message } = await this.$http('todoTask/getTaskList', params, {
        loading: '请求数据中'
      })
      if (!status) {
        uni.showToast({ title: message || '数据获取失败', icon: 'none' })
        return
      }
      const records = data.records.filter((item) => ['t_hetongshentu', 't_hetongshenjia'].includes(item.standardTaskCode))
      if (records?.length) {
        this.returnRecord = records.map((item) => {
          let moduleList = []
          if (isJSON(item.dealRemark)) {
            moduleList = item.dealRemark ? JSON.parse(item.dealRemark) : []
          }
          return {
            ...item,
            moduleList
          }
        })
      }
    },
    // 获取最新回退记录审核详情
    async getDetails(params) {
      const { status, data } = await this.$http('todoTask/orderConfirmDetail', params)
      if (!status || !data) {
        return
      }
      this.nodeDetails = data
      console.log('this.nodeDetails===')
      console.log(this.nodeDetails)
    }
  },
  onLoad(query) {
    this.orderId = query.orderId
    this.taskName = query.taskName
    this.confirmType = query.confirmType
    this.getHistoryData()
    const params = {
      orderId: query.orderId,
      confirmType: query.confirmType,
      standardNodeCode: query.standardNodeCode
    }
    this.getDetails(params)
  }
}
</script>
<style lang="scss" scoped>
.return-record-details {
  padding-bottom: 60rpx;
  .return-record {
    font-size: 26rpx;
    color: #333;
    &:not(:first-child) {
      border-top: 1rpx solid #eee;
    }

    .module-list {
      margin: 0 24rpx;
      padding: 24rpx 0;
      border-bottom: 2rpx solid #eee;
    }

    .module {
      display: flex;
      margin-bottom: 24rpx;
    }
  }
  .tag {
    background: #ddd;
    border-radius: 30rpx;
    text-align: center;
    font-size: 24rpx;
    width: 120rpx;
    line-height: 48rpx;
  }
  .title {
    padding: 10rpx 20rpx;
    font-size: 24rpx;
  }
}
</style>
