<template>
  <u-icon v-if="tel && tel.includes('*')" name="eye" color="#4378FF" @click.native.stop="handleTelDecrypt"></u-icon>
</template>

<script>
import { request } from '@/services'

export default {
  name: 'CrmTelDecrypt',
  props: {
    /**
     * 手机号
     */
    tel: {
      type: String,
      default: ''
    },
    /**
     * 客户id
     */
    customerId: {
      type: String,
      default: ''
    },
    /**
     * 服务号id
     */
    serviceId: {
      type: String,
      default: ''
    },
    /**
     * 服务单id
     */
    orderId: {
      type: String,
      default: ''
    },
    /**
     * scene 场景值
     * scene.customer_tel 查询客户号码
     * scene.customer_tel_update 修改客户号码
     */
    scene: {
      type: String,
      default: 'customer_tel'
    },
    /**
     * 解密类型
     * mtds 解密
     * promo 解密
     */
    type: {
      type: String,
      default: 'mtds'
    },
    /**
     * 优惠宝解密参数
     */
    userAccountId: {
      type: String,
      default: ''
    },
    targetAccountId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      loading: false
    }
  },
  computed: {
    isMtdsValid() {
      return this.customerId || this.serviceId || this.orderId
    },
    isPromoValid() {
      return this.userAccountId && this.targetAccountId
    }
  },
  methods: {
    async handleTelDecrypt() {
      if (this.loading) {
        return
      }

      try {
        this.loading = true
        this.$showLoading('')

        const typeMap = {
          mtds: this.mtdsDecrypt,
          promo: this.promoDecrypt,
          broker: this.brokerDecrypt
        }

        const result = (await typeMap[this.type]()) || (await this.mtdsDecrypt())

        if (result) {
          this.$emit('telDecrypt', result)
        }
      } catch (error) {
        console.error('解密失败:', error)
        this.$Toast('解密失败，请稍后重试')
      } finally {
        this.loading = false
        this.$hideLoading()
      }
    },

    async brokerDecrypt() {
      if (!this.customerId) {
        return this.$Toast('请传入客户id')
      }

      const { status, data } = await request('broker/brokerTelDecrypt', {
        customerId: this.customerId
      })

      return status ? data : null
    },

    async mtdsDecrypt() {
      if (!this.isMtdsValid) {
        this.$Toast('请传入客户id、服务号id、服务单id三选一必传')
        return null
      }

      const { status, data } = await request('customer/crmTelDecrypt', {
        customerId: this.customerId,
        serviceId: this.serviceId,
        orderId: this.orderId,
        scene: this.scene
      })

      return status ? data : null
    },

    async promoDecrypt() {
      if (!this.isPromoValid) {
        this.$Toast('请传入用户id和目标用户id')
        return null
      }

      const { status, data } = await request('activity/customer/fetchMobile', {
        userAccountId: this.userAccountId,
        targetAccountId: this.targetAccountId
      })

      return status ? data : null
    }
  }
}
</script>

<style lang="scss" scoped></style>
