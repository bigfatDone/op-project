<template>
  <view>
    <scroll-view scroll-y="true" :style="{ height: `calc(100vh - ${operateType === 'detail' ? 100 : 200}rpx)` }">
      <!-- 批量办理服务单 -->
      <OrderTaskSelector
        v-if="operateType !== 'detail'"
        v-model="checkedServiceOrder"
        :serviceId="serviceId"
        :orderId="orderId"
        :standardTaskCode="standardTaskCode"
      />

      <!-- 审核详情 -->
      <ReturnRecordView :orderId="orderId" v-if="returnNewRecord.length" :returnNewDetails="returnNewRecord[0]"></ReturnRecordView>
      <!-- 合同查看 -->
      <ContractView
        v-if="operateType !== 'detail'"
        :taskId="taskId"
        :orderId="orderId"
        :checkedServiceOrder="checkedServiceOrder"
      ></ContractView>

      <!-- 合同下单 -->
      <view class="card op-bg-fff">
        <view class="card-title">合同下单</view>
        <view>
          <sl-cell padding="10rpx 20rpx" title="备注" :border="false" :isBlock="true">
            <u-textarea
              v-model="detail.remark"
              :disabled="operateType === 'detail'"
              :count="true"
              maxlength="200"
              :placeholder="operateType === 'detail' ? '' : '请输入备注，不超过200字'"
              placeholderStyle="font-size:26rpx"
            ></u-textarea>
          </sl-cell>
          <sl-cell padding="10rpx 20rpx" title="相关附件" :border="false" :isBlock="true">
            <sl-upload
              v-model="detail.attachments"
              :tipsText="operateType !== 'detail' ? '支持多个文件上传' : haveOtherAttachments ? '更多附件请前往MTDS-电脑端查看' : ''"
              :disabled="operateType === 'detail'"
              :deletable="operateType !== 'detail'"
              :capture="['album']"
              @uploading="uploadingOperate($event)"
            ></sl-upload>
          </sl-cell>
        </view>
      </view>
    </scroll-view>
    <BusinessButton v-if="operateType !== 'detail'" @handleSubmit="handleSubmit" :isHandleNow="isHandleNow"></BusinessButton>
    <AlterationBtn
      :serviceId="serviceId"
      :orderId="orderId"
      :taskName="taskName"
      :source="standardTaskCode"
      :brand="brand"
      :category="category"
    ></AlterationBtn>
  </view>
</template>
<script>
import BusinessButton from '@/pages-standard-process/task/contractReviewDrawing/components/businessButton'
import ContractView from '@/pages-standard-process/task/contractReviewDrawing/components/contractView'
import OrderTaskSelector from '@/pages-standard-process/task/components/orderTaskSelector'
import AlterationBtn from '@/pages-standard-process/customer-detail/components/AlterationBtn'
import ReturnRecordView from './components/returnRecordView'

import Mixin from '@/pages-standard-process/task/contractReviewDrawing/mixin/index'

export default {
  components: { BusinessButton, ContractView, OrderTaskSelector, AlterationBtn, ReturnRecordView },
  mixins: [Mixin],
  data() {
    return {
      detail: {
        remark: '',
        attachments: []
      },
      returnNewRecord: []
    }
  },
  methods: {
    // 获取最新回退列表数据
    async getHistoryData() {
      if (this.orderId === '') {
        return
      }
      const params = {
        type: 'orderTask',
        status: 'return',
        orderId: this.orderId,
        standardTaskCodeList: ['t_hetongshenjia', 't_hetongshentu'],
        lastOne: true
      }
      const { status, data, message } = await this.$http('todoTask/getTaskList_return', params, {
        loading: '请求数据中'
      })
      if (!status) {
        uni.showToast({ title: message || '数据获取失败', icon: 'none' })
        return
      }
      this.returnNewRecord = data.records
    },
    uploadingOperate(status) {
      this.isImgUploading = status
    }
  }
}
</script>
<style lang="scss" scoped>
.border {
  width: 10rpx;
  height: 36rpx;
  background: #6892fd;
}
.card {
  margin: 16rpx 26rpx 0;
  border-radius: 12rpx;
  padding: 24rpx;
}
.title {
  font-size: 26rpx;
  padding: 10rpx 20rpx;
}
.card-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  line-height: 48rpx;
}
.return-record {
  font-size: 26rpx;
  color: #333;

  .module-list {
    margin: 0 24rpx;
    padding: 24rpx 0;
    border-bottom: 1rpx solid #eee;
  }

  .module {
    display: flex;
    margin-bottom: 24rpx;
  }
}
</style>
