<template>
  <view>
    <scroll-view scroll-y="true" :style="{ height: `calc(100vh - ${operateType === 'detail' ? 100 : 200}rpx)` }">
      <!-- 批量办理服务单 -->
      <OrderTaskSelector
        v-model="checkedServiceOrder"
        :serviceId="serviceId"
        :orderId="orderId"
        :standardTaskCode="standardTaskCode"
        v-if="operateType !== 'detail'"
      />

      <!-- 合同查看 -->
      <ContractView
        v-if="operateType !== 'detail'"
        :taskId="taskId"
        :orderId="orderId"
        :checkedServiceOrder="checkedServiceOrder"
      ></ContractView>

      <!-- 参考 -->
      <template v-if="operateType !== 'detail'">
        <sl-collapse title="合同审价" :toggler="true">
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
                  <view class="tag op-m-r-20" :class="{ active: audit === 1 }" @click="auditFun(1)">通过</view>
                  <view class="tag" :class="{ active: audit === 0 }" @click="auditFun(0)">不通过</view>
                </view>
              </sl-cell>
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
                  :tipsText="operateType === 'detail' ? '' : '支持多个文件上传'"
                  :disabled="operateType === 'detail'"
                  :deletable="operateType !== 'detail'"
                  :capture="['album']"
                  @uploading="uploadingOperate($event)"
                ></sl-upload>
              </sl-cell>
            </view>
          </template>
        </sl-collapse>
      </template>
      <!-- 历史记录 -->
      <HistoryRollback :standardTaskCode="standardTaskCode" :orderId="orderId"></HistoryRollback>
    </scroll-view>
    <BusinessButton
      :showUpdateBtn="taskReasonable"
      v-if="operateType !== 'detail'"
      @handleSubmit="handleSubmit"
      :isHandleNow="isHandleNow"
    ></BusinessButton>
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
import ContractView from '@/pages-standard-process/task/contractReviewDrawing/components/contractView'
import HistoryRollback from '@/pages-standard-process/task/contractReviewDrawing/components/historyRollback'
import BusinessButton from '@/pages-standard-process/task/contractReviewDrawing/components/businessButton'
import OrderTaskSelector from '@/pages-standard-process/task/components/orderTaskSelector'
import AlterationBtn from '@/pages-standard-process/customer-detail/components/AlterationBtn'
import Mixin from '@/pages-standard-process/task/contractReviewDrawing/mixin/index'

export default {
  components: {
    ContractView,
    HistoryRollback,
    BusinessButton,
    OrderTaskSelector,
    AlterationBtn
  },
  mixins: [Mixin],
  data() {
    return {
      audit: '',
      detail: {
        remark: '',
        attachments: []
      },
      taskReasonable: true //任务审核是否合理
    }
  },
  methods: {
    //审核
    auditFun(type) {
      if (this.operateType === 'detail') {
        return
      }
      this.audit = type
      if (this.audit !== '') {
        this.taskReasonable = this.audit === 1
      } else {
        this.taskReasonable = true
      }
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
  padding: 20rpx 28rpx;
}
.tag {
  background: #ddd;
  border-radius: 30rpx;
  text-align: center;
  font-size: 24rpx;
  width: 120rpx;
  line-height: 48rpx;
  &.active {
    background: #6892fd;
    color: white;
  }
}
.fix-btn {
  position: fixed;
  bottom: 0;
  width: calc(100% - 40rpx);
  padding-bottom: 20rpx;
}
</style>
