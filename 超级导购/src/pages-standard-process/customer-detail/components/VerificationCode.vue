<template>
  <view>
    <!-- 验证码 Start -->
    <u-modal
      :show="modalObj.showModal"
      title="输入验证码"
      :showCancelButton="true"
      @confirm="confirmFun"
      @cancel="modalObj.showModal = false"
    >
      <u-row gutter="10" customStyle="margin-bottom: 10px">
        <u-col span="4">
          <u-text text="验证码" align="right"></u-text>
        </u-col>
        <u-col span="8">
          <u-input v-model="modalObj.value" placeholder="请输入验证码" type="number" />
        </u-col>
      </u-row>
    </u-modal>
  </view>
</template>
<script>
export default {
  props: {
    orderId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      // 合同签订 输入验证码
      modalObj: {
        showModal: false,
        value: '',
        orderId: ''
      }
    }
  },
  methods: {
    async confirmFun() {
      if (!this.modalObj.value) {
        this.$Toast('请输入验证码')
      } else {
        this.modalObj.showModal = false
        const { status, message } = await this.$http('customer/checkContractVerificationCode', {
          orderId: this.orderId,
          confirmVerificationCode: this.modalObj.value
        })
        if (status) {
          this.$Toast(message)
          this.$emit('onSearch')
        }
      }
    },
    show() {
      this.modalObj.showModal = true
    }
  }
}
</script>
