<template>
  <CustomDialog
    ref="RelationDialog"
    :title="dialogDetail.title"
    :confirmText="dialogDetail.confirmText"
    :cancelText="dialogDetail.cancelText"
    :showCancelButton="true"
    :autoHide="false"
    @close="close"
    @confirm="confirm"
    @cancel="cancel"
  >
    <view class="slot-content">
      <div class="form-item op-flex-xy-center">
        <div class="label">方案名称</div>
        <div class="op-flex-1">
          <u-input class="input" v-model="params.programmeName" placeholder="请输入方案名称" border="none"></u-input>
        </div>
        <div class="icon">
          <u-icon name="edit-pen-fill" color="#BD6841" size="38rpx"></u-icon>
        </div>
      </div>
      <div class="form-item op-flex-xy-center">
        <div class="label">客户姓名</div>
        <div class="op-flex-1">
          <u-input class="input" v-model="params.customerName" disabled border="none" placeholder="请选择关联客户"></u-input>
        </div>
        <div class="set-relation" @click="selectCustomer">关联</div>
      </div>
      <div class="form-item op-flex-xy-center">
        <div class="label">手机号</div>
        <div class="op-flex-1">
          <u-input class="input" v-model="params.phone" border="none" placeholder="请选择关联客户" disabled></u-input>
        </div>
      </div>
    </view>
  </CustomDialog>
</template>

<script>
// import { asyncRequest } from '@/services'
import CustomDialog from './CustomDialog'
export default {
  components: {
    CustomDialog
  },
  data() {
    return {
      params: {
        id: '', // 方案ID
        customerName: '', // 客户姓名
        programmeName: '', // 方案名
        customerId: '', // 关联客户ID
        serviceId: '', // 关联客户ID
        potentialCustomerId: '', // 潜客ID
        phone: '' // 客户电话
      },
      dialogDetail: {
        title: '方案保存',
        confirmText: '确定',
        cancelText: '取消',
        confirmFn: 'save'
      }
    }
  },
  methods: {
    show(params) {
      Object.keys(this.params).forEach((key) => {
        this.params[key] = params[key]
      })
      if (!this.params.programmeName) {
        this.params.programmeName = '全案报价'
      }
      this.$refs.RelationDialog.show()
    },
    close() {
      this.$emit('close')
    },
    selectCustomer() {
      uni.$off('on-selector-customer')
      uni.$once('on-selector-customer', async (customer) => {
        if (customer && customer.selectDataList && customer.selectDataList[0]) {
          if (customer.type === 'serviceNo') {
            this.params.customerId = customer.selectDataList[0]['customerId']
            this.params.serviceId = customer.selectDataList[0]['serviceId']
            this.params.customerName = customer.selectDataList[0]['customerName']
            await this.getServiceNoInfo(customer.selectDataList[0]['serviceId'])
          } else {
            this.params.potentialCustomerId = customer.selectDataList[0]['id']
            this.params.customerName = customer.selectDataList[0]['nickName']
            this.params.phone = customer.selectDataList[0]['tel']
          }
        }
      })
      this.$jumpTo({ name: 'choose-customer', params: { autoBack: 'yes', model: 'single' } })
    },
    // 获取服务号详情
    async getServiceNoInfo(serviceId) {
      if (!serviceId) {
        return false
      }
      const { status, data, message } = await this.$http('customer/selectCustomerService', {
        telEncrypt: false,
        serviceId
      })
      if (!status) {
        this.$Toast(message || '客户详情获取失败')
      }
      this.params.phone = data.tel
    },
    async confirm() {
      this.$emit('confirm', this.params)
    },
    async cancel() {
      this.$refs.RelationDialog.hide()
      this.$emit('close')
    }
  }
}
</script>
<style lang="scss" scoped>
.slot-content {
  .form-item {
    height: 100rpx;
    padding: 0 18rpx 0 24rpx;
    border: 1px solid #999999;
    border-radius: 4rpx;
    & + .form-item {
      margin-top: 18rpx;
    }
  }
  .label {
    width: 120rpx;
    font-size: 30rpx;
    font-family: PingFang SC;
    font-weight: 600;
    color: #303030;
    line-height: 100rpx;
    margin-right: 36rpx;
  }
  .set-relation {
    font-size: 30rpx;
    font-family: PingFang SC;
    font-weight: 400;
    color: #bd6841;
  }
}
</style>
