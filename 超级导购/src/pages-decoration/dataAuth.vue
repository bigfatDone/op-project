<template>
  <view>
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <view class="customer-info-panel">
      <view class="customer-info-bg"></view>
      <!-- 信息卡 -->
      <InfoCard class="info-card-panel" :serviceId="query.serviceId" />
      <view class="components-panel op-bg-fff op-m-x-lg">
        <sl-cell title="装企项目号">
          {{ auditInfo.fileConfirmInfo.projectId || '' }}
        </sl-cell>
        <sl-cell title="项目名称">
          {{ query.name || '' }}
        </sl-cell>
        <sl-cell title="项目文件">
          <sl-upload
            v-model="auditInfo.fileConfirmInfo.fileList"
            accept="all"
            :width="294 / 4"
            :height="294 / 4"
            :deletable="false"
            isPrivate
            :disabled="true"
            listType="text"
          ></sl-upload>
        </sl-cell>
        <sl-cell title="资料确认" :border="false">
          <u-radio-group v-model="formData.auditStatus" activeColor="#F58E18">
            <u-radio :name="true" label="资料确认无误"></u-radio>
            <view class="op-m-r-10"></view>
            <u-radio :name="false" label="资料有误"></u-radio>
          </u-radio-group>
        </sl-cell>
        <sl-cell v-if="!formData.auditStatus" title="备注">
          <u--textarea v-model="formData.remark" placeholder="请输入内容" maxlength="1000" count></u--textarea>
        </sl-cell>
      </view>
      <view class="btn-box op-flex-x-center">
        <view class="op-flex-1 op-m-r-lg">
          <u-button size="small" @click="cancel">取消</u-button>
        </view>
        <view class="op-flex-1">
          <u-button v-if="formData.auditStatus" type="primary" size="small" @click="submitAndAddContract">确认资料并发起电子合同</u-button>
          <u-button v-else type="primary" size="small" @click="handleAudit('no_pass')">资料有误 退回</u-button>
        </view>
      </view>
    </view>
  </view>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
import Customer from '@/store/crm/Customer.class.js'

import InfoCard from './components/InfoCard.vue'

// 信息卡需要加载的内容
const InfoCardBusiness = ['serviceNoInfo', 'serviceOrderList', 'labelList', 'labelListWxcp']
const handleFile = (fileList) => {
  if (!fileList) {
    return fileList
  }
  fileList.forEach((file) => {
    file.path = file.ossKey
    file.ossKey = file.url
  })
  return fileList
}

export default {
  components: {
    InfoCard
  },
  data() {
    return {
      query: null,
      customer: null,
      auditInfo: {
        fileConfirmInfo: {}
      },
      formData: {
        auditStatus: true,
        remark: ''
      },
      btnLoading: false
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo', 'userMenuHref', 'customerInfo'])
  },
  methods: {
    ...mapActions(['selectDictMapByCon', 'checkUserMenuToPost', 'getListMenuByAccount']),
    async getAuditInfo() {
      const { status, data, message } = await this.$http('decoration/selectContractAuditInfoList', {
        projectId: this.query.projectId,
        type: 'contract_file_confirm',
        status: 'waiting'
      })
      if (!status) {
        this.$Toast(message)
      }
      if (data.length) {
        this.auditInfo = data[0]
        this.auditInfo.fileConfirmInfo.fileList = handleFile(this.auditInfo.fileConfirmInfo.fileList)
      }
    },
    async handleAudit(type) {
      if (this.btnLoading) {
        return
      }
      this.btnLoading = true
      const params = {
        id: this.auditInfo.id,
        status: type
      }
      if (type === 'no_pass') {
        params.remark = this.formData.remark
      }
      const { status } = await this.$http('decoration/updateContractAuditInfoStatus', params)
      this.btnLoading = false
      if (status) {
        this.$Toast('操作成功')
      }
      return status
    },
    // 确认资料并发起电子合同
    async submitAndAddContract() {
      if (await this.handleAudit('pass')) {
        this.$jumpTo({
          name: 'contract-sign',
          params: {
            projectId: this.query.projectId,
            serviceId: this.query.serviceId
          }
        })
      }
    },
    cancel() {
      this.$back()
    }
  },
  async onLoad(query) {
    const { serviceId, customerId } = query
    this.query = query
    // 初始化信息卡
    await this.selectDictMapByCon({ dictTypeList: ['ROOT_MTDS_source_channel'] }) // 渠道来源
    if (!this.customerInfo || this.customerInfo.params.serviceId !== serviceId) {
      const customer = new Customer({ serviceId, customerId })
      await customer.init(InfoCardBusiness)
      this.customer = customer
      // 将页面初始化的服务号信息存入store
      this.$store.commit('visitCustomer', customer)
    } else {
      this.customer = this.customerInfo
    }
    this.getAuditInfo()
  }
}
</script>
<style lang="scss" scoped>
.customer-info-panel {
  position: relative;
  padding-bottom: 132rpx;
  .customer-info-bg {
    height: 473rpx;
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    z-index: -1;
    background: linear-gradient(360deg, #f2f4f7 0%, #5779cc 100%);
  }
  .components-panel {
    border-radius: 20rpx;
    overflow: hidden;
  }
  .btn-box {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 24rpx;
    background: #fff;
  }
}
</style>
