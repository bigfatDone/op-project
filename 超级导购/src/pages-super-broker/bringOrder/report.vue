<template>
  <view class="customer-report p-24rpx">
    <!-- 表单内容 -->
    <!-- 客户信息区域 -->
    <base-info-personal ref="baseInfoPersonalRef" v-model="formData" :fieldsShowList="fieldsShowList" />
    <!-- 底部按钮 -->
    <view class="customer-report__footer">
      <u-button type="primary" shape="circle" size="large" @click="submitForm" :loading="submitting">保存</u-button>
    </view>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import { formatDate, asyncdDelay } from '@/utils/tools'
import BaseInfoPersonal from '../components/customer-report/BaseInfoPersonal.vue'
export default {
  components: { BaseInfoPersonal },
  data() {
    return {
      submitting: false, // 提交状态
      orgInfo: null, // 联系人信息
      commissionRules: [], // 佣金规则
      mallOptions: [], // 商场选项
      pageQuery: {},
      formData: {
        name: '',
        tel: '',
        region: '',
        address: '',
        houseStatus: '',
        otherContact: '',
        age: '',
        sex: '',
        birthday: '',
        professional: '',
        phone: '',
        weixin: '',
        qq: '',
        remark: '',
        invoiceAttachmentList: [],
        orgId: '',
        inviteArriveDt: '',
        decorateBudget: 0,
        decorateArea: '',
        decoratePreference: '',
        realOwner: '',
        realOwnerTel: '',
        realOwnerShop: ''
      },
      fieldsShowList: [],
      fieldsConfigDefinedId: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    isPotential() {
      return this.pageQuery?.type === 'potential'
    },
    isUpdate() {
      return this.pageQuery?.type !== 'potential' && !!this.pageQuery?.id
    }
  },
  methods: {
    formatDate,
    // 获取客户详情
    async fetchCustomerDetail() {
      if (!this.pageQuery?.id) {
        return
      }
      uni.showLoading()
      const api = this.isPotential ? 'broker/getPotentialDetail' : 'broker/getBrokerCustomerInfo'
      const { status, data, message } = await this.$http(api, { id: this.pageQuery?.id || '' })
      uni.hideLoading()
      if (!status) {
        this.$Toast(message || '获取客户详情失败')
        return
      }
      if (this.isPotential) {
        this.formData.name = data.name
        this.formData.tel = data.tel
      } else {
        const customerDetail = data
        if (this.formData.orgId && !customerDetail.orgId) {
          customerDetail.orgId = this.formData.orgId
        }
        customerDetail.regionName = customerDetail.regionName?.replace(/\./g, '') || ''
        this.formData = customerDetail
      }
      this.$refs.baseInfoPersonalRef.initData(this.formData)
    },
    // 提交表单
    async submitForm() {
      const isValid = await this.validateForm()
      if (!isValid) {
        return
      }

      const params = this.getSubmitParams()

      // 更新客户
      if (this.isUpdate) {
        uni.showLoading('提交中')
        params.fieldsConfigId = this.fieldsConfigDefinedId
        const { status, message } = await this.$http('broker/updateCustomerReport', params)
        uni.hideLoading()
        if (status) {
          this.$Toast('提交成功')
          uni.$emit('refreshBroker', { tabType: 'bringOrder' })
          // 跳转到成功页面或返回上一页
          await asyncdDelay(1500)
          uni.navigateBack()
        } else {
          this.$Toast(message || '提交失败，请重试')
        }
        return
      }
    },
    // 获取提交参数
    getSubmitParams() {
      const baseInfo = this.$refs.baseInfoPersonalRef.getData()
      const params = {
        ...baseInfo,
        orgId: this.formData.orgId,
        // TODO...
        // brokerId: useUserStore().brokerInfo.id,
        birthday: baseInfo.birthday || null,
        needCustomerConfirm: false
      }
      if (this.isPotential) {
        params.potentialCustomerId = this.pageQuery?.id
      }
      return params
    },
    // 验证表单
    async validateForm() {
      const baseInfoValid = await this.$refs.baseInfoPersonalRef.validateForm()
      if (baseInfoValid) {
        return true
      }
      return false
    },

    async fetchFieldsConfigList() {
      const params = {
        orgId: this.userInfo.orgId || 1,
        channelMode: this.formData.channelMode
      }
      const { status, data } = await this.$http('broker/getFConfigCustomerInfo', params)
      if (!status) {
        return
      }
      if (data) {
        this.fieldsShowList = JSON.parse(data.fieldsShow)
        this.fieldsConfigDefinedId = data.id
        this.fieldsShowList.forEach((item) => {
          if (item.type === 'recorder') {
            this.formData[item.value] = []
          } else {
            this.formData[item.value] = ''
          }
        })
      }
      // 获取自定义配置字典
      await this.fetchConfigInfo()
    },
    async fetchConfigInfo() {
      const params = {
        id: '1'
      }
      try {
        const { status, data } = await this.$http('broker/getFieldsConfigInfo', params)
        if (!status) {
          return
        }
        if (this.fieldsShowList && this.fieldsShowList.length && data?.fieldsShow) {
          const customerFieldList = this.fieldsShowList
          const configFieldList = JSON.parse(data?.fieldsShow)
          const configMap = new Map(configFieldList.map((item) => [item.value, item.brokerShow]))
          const placeholderConfigMap = new Map(configFieldList.map((item) => [item.value, item.placeholder]))
          // 合并字段配置
          const mergedFields = customerFieldList.map((item) => ({
            ...item,
            brokerShow: configMap.get(item.value) || false,
            placeholder: placeholderConfigMap.get(item.value) || item.placeholder
          }))
          this.fieldsShowList = mergedFields
        }
      } catch (e) {
        console.error(e)
      }
    }
  },
  async onLoad(query) {
    this.pageQuery = query
    if (query?.id) {
      await this.fetchCustomerDetail()
      // 获取自定义表单配置，需先获取用户信息传入用户信息里的渠道字段
      this.fetchFieldsConfigList()
    }
  }
}
</script>
<style lang="scss" scoped>
// 全局页面布局
.customer-report {
  min-height: 100vh;
  padding-bottom: 300rpx;
  background-color: #f5f5f5;
}
// 底部按钮容器
.customer-report__footer {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 9;
  padding: 24rpx;
  background-color: #ffffff;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
}
</style>
