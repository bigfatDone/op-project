<!--
 * @Author: 周旭炽 zxuchi@163.com
 * @Date: 2025-08-27 11:37:47
 * @LastEditors: 周旭炽 zxuchi@163.com
 * @LastEditTime: 2025-10-12 15:04:43
 * @FilePath: \sale-tool-frontend\src\pages-crm\contract-sign\contractManagement.vue
-->
<template>
  <view class="contract-management">
    <!-- 页面标题 -->
    <view class="header op-flex-y-center op-flex-between">
      <view v-if="existDraft">您有一个草稿状态的电子合同</view>
      <view class="action-buttons">
        <u-button type="primary" size="small" @click="handleEdit">{{ existDraft ? '去编辑' : '新增' }}</u-button>
      </view>
    </view>

    <!-- 客户信息 -->
    <CustomerInfo ref="customerInfoRef"></CustomerInfo>

    <!-- 电子签约记录 -->
    <SignRecord ref="signRecordRef" />
  </view>
</template>

<script>
import CustomerInfo from './components/CustomerInfo.vue'
import SignRecord from './components/SignRecord.vue'
import { Toast } from '@/utils/dialog'

export default {
  name: 'ContractManagement',
  components: {
    CustomerInfo,
    SignRecord
  },
  data() {
    return {
      serviceId: '',
      existDraft: false // 是否存在草稿
    }
  },
  onLoad(query) {
    this.serviceId = query?.serviceId
    this.initPage()
    uni.$on('refresh-contract-management', () => {
      this.initPage()
    })
  },
  methods: {
    initPage() {
      this.$nextTick(() => {
        this.initComponentsData()
      })
      this.getEContractInfo()
    },
    initComponentsData() {
      this.$refs.customerInfoRef.init({
        serviceId: this.serviceId
      })
      this.$refs.signRecordRef.init({
        serviceId: this.serviceId
      })
    },
    // 获取草稿
    async getEContractInfo() {
      const { status, data, message } = await this.$http(
        'econtract/mtdsSelectTempEContract',
        {
          serviceId: this.serviceId
        },
        {
          loading: true
        }
      )
      if (!status) {
        return Toast(message || '获取草稿异常')
      }
      if (data) {
        this.existDraft = true
      }
    },
    handleEdit() {
      this.$jumpTo({
        name: 'edit-contract',
        params: {
          serviceId: this.serviceId
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.contract-management {
  min-height: 100vh;
  background-color: #f9f9f9;
  .header {
    padding: 20rpx;
    .action-buttons {
      margin-left: auto;
    }
  }
}
</style>
