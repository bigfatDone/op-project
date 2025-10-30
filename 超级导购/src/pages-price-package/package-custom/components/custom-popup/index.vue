<template>
  <CustomDialog
    ref="customDialogRef"
    :title="dialogDetail.title"
    :skip="dialogDetail.skip"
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
          <u-input
            class="input"
            v-model="params.planName"
            border="none"
            :placeholder="placeholderName"
            :disabled="planNameDisabled"
          ></u-input>
        </div>
        <div class="icon">
          <u-icon name="edit-pen-fill" color="#4378ff" size="38rpx"></u-icon>
        </div>
      </div>
      <div class="form-item op-flex-xy-center" v-if="!customerHide">
        <div class="label">客户姓名</div>
        <div class="op-flex-1">
          <u-input class="input" v-model="params.customerName" border="none" placeholder="输入客户姓名" :disabled="true"></u-input>
        </div>
        <div class="set-relation" @click="selectCustomer">关联</div>
      </div>
      <div class="form-item op-flex-xy-center" v-if="!customerHide">
        <div class="label">手机号</div>
        <div class="op-flex-1">
          <u-input class="input" v-model="params.customerTel" border="none" placeholder="输入客户手机号" :disabled="true"></u-input>
        </div>
      </div>
    </view>
  </CustomDialog>
</template>

<script>
import CustomDialog from '../custom-dialog'
import { isMobile } from '@/utils/validate'
import { Toast } from '@/utils/dialog'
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
      params: {
        customPackageId: '',
        planId: '', // 方案ID
        planName: '', // 方案名
        customerId: '', // 关联客户ID/潜客ID
        customerTel: '', // 客户电话
        customerName: '' // 客户姓名
      },
      // 控制方案名称禁用
      planNameDisabled: false,
      // 控制客户模块隐藏
      customerHide: false,
      // 跳过
      skip: ''
    }
  },
  computed: {
    dialogDetail() {
      const saveDialog = {
        title: '方案保存',
        skip: this.skip,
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
      const editDialog = {
        title: '方案编辑',
        confirmText: '确定',
        cancelText: '取消',
        confirmFn: 'save'
      }
      const type = { save: saveDialog, share: shareDialog, edit: editDialog }
      return type[this.type]
    }
  },
  methods: {
    show(type, params, options = { planNameDisabled: false, customerHide: false, skip: '' }) {
      this.planNameDisabled = !!options?.planNameDisabled
      this.customerHide = !!options?.customerHide
      this.skip = options?.skip || ''
      this.type = type
      this.params = params
      this.$refs.customDialogRef.show()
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
          this.params.customerId = customer.customerId
          this.params.customerName = customer.customerName
          this.params.customerTel = customer.customerTel
        }
      })
      this.$jumpTo({ name: 'choose-customer', params: { autoBack: 'yes', model: 'single', hideTabs: 'potential' } })
    },
    async confirm() {
      const rs = await this.saveVerify()
      if (!rs) {
        return
      }
      this.$refs.customDialogRef.hide()
      const params = this.params
      if (this.type === 'save') {
        this.$emit('save', params)
      } else if (this.type === 'share') {
        this.$emit('jumpToShare', params)
      } else {
        this.$emit('save', params)
      }
    },
    async cancel() {
      if (this.type === 'share') {
        const rs = await this.saveVerify()
        if (!rs) {
          return
        }
        this.$refs.customDialogRef.hide()
        this.$emit('jumpToDetail')
      }
    },
    async saveVerify() {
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
    color: #4378ff;
  }
}
</style>
