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
        @change="handleCheckedServiceOrder"
        @getCheckboxList="getCheckboxList"
      />

      <!-- 合同查看 -->
      <ContractView
        v-if="operateType !== 'detail'"
        :taskId="taskId"
        :orderId="orderId"
        :checkedServiceOrder="checkedServiceOrder"
      ></ContractView>
      <!-- 参考 -->
      <template>
        <sl-collapse title="合同审图" :toggler="true">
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
              <view v-for="(space, index) in spaceAllList" :key="index">
                <view class="title">{{ '空间' + (index + 1) }}:{{ space.spaceName }}</view>
                <sl-cell padding="10rpx 20rpx" title="备注" :border="false" :isBlock="true">
                  <u-textarea
                    v-model="space.remarkContractAudit"
                    placeholder="备注"
                    placeholderStyle="font-size:26rpx"
                    :disabled="operateType === 'detail'"
                    @input="(e) => uploadChange(e, space, 'remarkContractAudit')"
                  ></u-textarea>
                </sl-cell>
                <sl-cell padding="10rpx 20rpx" title="相关附件" :border="false" :isBlock="true">
                  <sl-upload
                    v-model="space.contractConfirmAttachments"
                    @changeImg="(e) => uploadChange(e, space, 'contractConfirmAttachments')"
                    :tipsText="operateType === 'detail' ? '' : '支持多个文件上传'"
                    :disabled="operateType === 'detail'"
                    :deletable="operateType !== 'detail'"
                    :capture="['album']"
                    @uploading="uploadingOperate($event)"
                  ></sl-upload>
                </sl-cell>
              </view>
            </view>
          </template>
        </sl-collapse>
      </template>
      <!-- 历史记录 -->
      <HistoryRollback :standardTaskCode="standardTaskCode" :orderId="orderId"></HistoryRollback>
    </scroll-view>
    <!-- 按钮 -->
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
import HistoryRollback from '@/pages-standard-process/task/contractReviewDrawing/components/historyRollback.vue'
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
      detail: {},
      spaceList: [],
      spaceAllList: [],
      taskReasonable: true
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
    transformSpaceList(spaceList) {
      let orderIdList = []
      if (!this.checkedServiceOrder.length) {
        orderIdList.push(this.orderId)
      } else {
        orderIdList = this.checkedServiceOrder.map((e) => e.orderId)
      }

      return spaceList
        .filter((item) => orderIdList.includes(item.orderId))
        .flatMap((item) =>
          item.list
            .filter((subItem) => subItem.id !== undefined && subItem.id !== null)
            .map((subItem) => ({
              orderId: item.orderId,
              no: item.no,
              ...subItem
            }))
        )
    },
    //获取空间信息
    async getSpaceList(orderId, no) {
      if (!orderId) {
        return
      }
      try {
        uni.showLoading({ title: '正在加载数据！' })
        const { status, data, message } = await this.$http('todoTask/orderConfirmDetail', {
          orderId: orderId,
          confirmType: this.standardTaskCode,
          standardNodeCode: this.standardNodeCode
        })

        uni.hideLoading()
        if (!status) {
          this.$Toast(message || '信息加载失败')
          return
        }
        if (data && data.spaceList) {
          this.spaceList.forEach((e) => {
            if (e.orderId === orderId && e.no === no) {
              e.list = data.spaceList || []
            }
          })

          this.spaceAllList = this.transformSpaceList(this.spaceList)
        }
      } catch (error) {
        console.error('获取方案确认', error)
      }
    },
    getCheckboxList(list) {
      this.spaceList = list.map((e) => ({ orderId: e.orderId, no: e.no, list: [] }))
      list.map((e) => {
        this.getSpaceList(e.orderId, e.no)
      })
    },
    handleCheckedServiceOrder() {
      this.spaceAllList = this.transformSpaceList(this.spaceList)
    },
    uploadChange(e, obj, type) {
      this.spaceList.forEach((ele) => {
        if (ele.orderId === this.orderId) {
          ele.list.forEach((item) => {
            if (item.id === obj.id) {
              item[type] = e
            }
          })
        }
      })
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

.fix-btn {
  position: fixed;
  bottom: 0;
  width: calc(100% - 40rpx);
  padding-bottom: 20rpx;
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
.title {
  padding: 10rpx 20rpx;
  font-size: 24rpx;
}
</style>
