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
          <u-input class="input" v-model="params.planName" border="none" :placeholder="placeholderName"></u-input>
        </div>
        <div class="icon">
          <u-icon name="edit-pen-fill" color="#BD6841" size="38rpx"></u-icon>
        </div>
      </div>
      <div class="form-item op-flex-xy-center">
        <div class="label">客户姓名</div>
        <div class="op-flex-1">
          <u-input
            class="input"
            v-model="params.customerName"
            border="none"
            placeholder="输入客户姓名"
            :disabled="!!params.customerId"
          ></u-input>
        </div>
        <div class="set-relation" @click="selectCustomer">关联</div>
      </div>
      <div class="form-item op-flex-xy-center">
        <div class="label">手机号</div>
        <div class="op-flex-1">
          <u-input
            class="input"
            v-model="params.customerTel"
            border="none"
            placeholder="输入客户手机号"
            :disabled="!!params.customerId"
          ></u-input>
        </div>
      </div>
    </view>
  </CustomDialog>
</template>

<script>
// import { asyncRequest } from '@/services'
import CustomDialog from '../custom-dialog'
import { isMobile } from '@/utils/validate'
import { Toast, Confirm } from '@/utils/dialog'
export default {
  components: {
    CustomDialog
  },
  props: {
    placeholderName: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      type: 'save',
      showPopup: false,
      params: {
        planId: '', // 方案ID
        planName: '', // 方案名
        customerId: '', // 关联客户ID/潜客ID
        customerType: '', // 客户/潜客
        customerTel: '', // 客户电话
        customerName: '' // 客户姓名
      },
      schemeName: '',
      customer: null,
      buttonInfo: null,
      operationType: null,
      customerType: null,
      loading: false,
      defaultRelation: null
    }
  },
  computed: {
    dialogDetail() {
      const saveDialog = {
        title: '方案保存',
        confirmText: '确定',
        cancelText: '取消',
        confirmFn: 'save'
      }
      const shareDialog = {
        title: '方案分享',
        confirmText: '去分享',
        cancelText: '预览',
        confirmFn: 'share',
        cancelFn: 'save'
      }
      const type = { save: saveDialog, share: shareDialog }
      return type[this.type]
    }
  },
  methods: {
    show(type, params) {
      // console.log('submit-popup show', type)
      this.type = type
      this.params = params
      this.$refs.RelationDialog.show()
    },
    close() {
      this.$emit('close')
    },
    selectCustomer() {
      uni.$off('on-selector-customer')
      uni.$once('on-selector-customer', (rs) => {
        console.log('on-selector-customer rs:', rs)
        if (rs && rs.selectDataList && rs.selectDataList[0]) {
          const customer = rs.selectDataList[0]
          this.params.customerType = rs.type === 'serviceNo' ? 'customer' : 'potentialCustomer'
          if (this.params.customerType === 'customer') {
            // 客户
            this.params.customerId = customer.customerId
            this.params.customerName = customer.customerName
            this.params.customerTel = customer.customerTel
          } else {
            // 潜客
            this.params.customerId = customer.id
            this.params.customerName = customer.nickName
            this.params.customerTel = customer.tel
          }
        }
      })
      this.$jumpTo({ name: 'choose-customer', params: { autoBack: 'yes', model: 'single' } })
    },
    async confirm() {
      const rs = await this.save('去分享')
      if (!rs) {
        return
      }
      this.$refs.RelationDialog.hide()
      if (this.type === 'save') {
        this.$emit('save')
      } else if (this.type === 'share') {
        this.$emit('jumpToShare')
      }
    },
    async cancel() {
      if (this.type === 'share') {
        const rs = await this.save('预览')
        if (!rs) {
          return
        }
        this.$refs.RelationDialog.hide()
        this.$emit('jumpToDetail')
      }
    },
    async save(type = '保存') {
      if (!this.params.customerId && this.params.customerTel) {
        if (!isMobile(this.params.customerTel)) {
          Toast('手机号输入有误')
          return false
        } else if (!this.params.customerName) {
          Toast('禁止只输入手机号不输入客户姓名')
          return false
        }
      }
      if (!this.params.planName) {
        this.params.planName = this.placeholderName
      }
      const { status, data, message } = await this.$http('pricePackage/packagesPlanBindCustomer', this.params)
      if (!status) {
        if (data) {
          return await new Promise((resolve) => {
            Confirm({
              title: '提示',
              content: message,
              confirm() {
                resolve(true)
              },
              cancel() {
                resolve(false)
              },
              confirmText: '继续' + type
            })
          })
        } else {
          Toast(message || '保存失败')
          return false
        }
      }
      return true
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
