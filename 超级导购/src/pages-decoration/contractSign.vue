<template>
  <view class="page-wrap">
    <view class="section op-m-b-20">
      <view class="section__title">客户信息</view>
      <view class="section__content op-p-20">
        <view class="op-flex-y-center op-m-b-20">
          <u-icon name="account-fill" size="22"></u-icon>
          <view class="op-m-l-10 op-m-r-10">{{ customerInfo.customerName }}</view>
          <view>{{ customerInfo.customerTel }}</view>
        </view>
        <view class="op-flex-y-center op-m-b-20">
          <u-icon name="map-fill" size="20"></u-icon>
          <view class="op-m-l-10">{{ customerInfo.customerAddress }}</view>
        </view>
      </view>
    </view>
    <view class="section">
      <view class="section__title">签约信息</view>
      <view class="section__content op-p-20">
        <view class="op-flex-y-center op-m-b-20">
          {{
            `合同金额：${contentForm.contractProjectAmount || 0}元 （套餐${contentForm.packageAmount || 0}元，个性化${
              contentForm.personalAmount || 0
            }元，定制${contentForm.customAmount || 0}元）`
          }}
        </view>
        <view class="pay-time-tips" @click="showPayDate = true">
          <u-icon name="info-circle" size="16" color="#3c9cff"></u-icon>
          <view class="op-m-l-10">付款时间说明</view>
        </view>
        <view class="pay-table">
          <view class="op-flex-x-center">
            <view class="td-1 p-td">支付次数</view>
            <view class="td-2 p-td">付款比例</view>
            <view class="td-3 p-td">支付金额（元）</view>
          </view>
          <view v-for="(item, index) in payPlanTable" :key="index" class="op-flex-x-center">
            <view class="td-1 p-td">第{{ contentForm.payPlanList[index].payNumber }}次</view>
            <view class="td-2 p-td">{{ item.payRatio }}</view>
            <view class="td-3 p-td">
              <u-input v-model="contentForm.payPlanList[index].payAmount" clearable></u-input>
            </view>
          </view>
        </view>
        <view class="input-row">
          <view class="input-row__label">项目地址</view>
          <view class="input-row__content">
            {{ contentForm.projectAddress || '暂无' }}
          </view>
        </view>
        <view class="input-row">
          <view class="input-row__label">
            <span class="star">*</span>
            户型
          </view>
          <view class="input-row__content">
            <view class="op-flex-y-center op-flex-wrap">
              <view class="house-space">
                <u-input v-model="contentForm.houseSpaceS" type="number" placeholder="请输入"></u-input>
                <view class="op-m-l-10">室</view>
              </view>
              <view class="house-space">
                <u-input v-model="contentForm.houseSpaceT" type="number" placeholder="请输入"></u-input>
                <view class="op-m-l-10">厅</view>
              </view>
              <view class="house-space">
                <u-input v-model="contentForm.houseSpaceW" type="number" placeholder="请输入"></u-input>
                <view class="op-m-l-10">卫</view>
              </view>
              <view class="house-space">
                <u-input v-model="contentForm.houseSpaceC" type="number" placeholder="请输入"></u-input>
                <view class="op-m-l-10">厨</view>
              </view>
              <view class="house-space">
                <u-input v-model="contentForm.houseSpaceY" type="number" placeholder="请输入"></u-input>
                <view class="op-m-l-10">阳台</view>
              </view>
            </view>
          </view>
        </view>
        <view class="input-row">
          <view class="input-row__label">
            <span class="star">*</span>
            计价面积
          </view>
          <view class="input-row__content">
            <u-input v-model="contentForm.houseArea" placeholder="请输入计价面积" clearable></u-input>
            <view class="op-m-l-10">㎡</view>
          </view>
        </view>
        <view class="input-row">
          <view class="input-row__label">签约装企</view>
          <view class="input-row__content">
            <u-input v-model="projectInfo.companyName" clearable disabled></u-input>
          </view>
        </view>
        <view class="input-row">
          <view class="input-row__label">
            <span class="star">*</span>
            客户身份证号
          </view>
          <view class="input-row__content">
            <u-input v-model="contentForm.customerIdCard" placeholder="请输入客户身份证号" clearable></u-input>
          </view>
        </view>
        <view class="input-row">
          <view class="input-row__label">
            <span class="star">*</span>
            开工时间
          </view>
          <view class="input-row__content" @click="pickDate('planWorkStartDt')">
            <u-input :value="formatDate(contentForm.planWorkStartDt, 'yyyy-MM-dd')" placeholder="请选择时间" readonly></u-input>
          </view>
        </view>
        <view class="input-row">
          <view class="input-row__label">
            <span class="star">*</span>
            竣工时间
          </view>
          <view class="input-row__content" @click="pickDate('planWorkEndDt')">
            <u-input :value="formatDate(contentForm.planWorkEndDt, 'yyyy-MM-dd')" placeholder="请选择时间" readonly></u-input>
          </view>
        </view>
        <view class="input-row">
          <view class="input-row__label">
            <span class="star">*</span>
            项目工期
          </view>
          <view class="input-row__content">
            <u-input v-model="contentForm.planWorkDay" placeholder="请输入" clearable></u-input>
            <view class="day-tips op-m-l-10">天（以实际工作日计算，周六日和法定节假日除外）</view>
          </view>
        </view>
        <view class="input-row">
          <view class="input-row__label">其他附件</view>
          <view class="input-row__content file-tips">(支持pdf、doc、docx格式，文件大小不超过5M)</view>
        </view>
        <sl-upload
          v-model="signInfo.otherAttachment"
          accept="file"
          :width="294 / 4"
          :height="294 / 4"
          :maxSize="5 * 1024 * 1024"
          isPrivate
          listType="text"
        ></sl-upload>
      </view>
    </view>
    <view class="btn-box op-flex-x-center">
      <view v-if="existDraft" class="op-flex-1 op-m-r-lg" @click="deleteDraft">
        <u-button size="small" @click="cancel">删除草稿</u-button>
      </view>
      <view class="op-flex-1 op-m-r-lg">
        <u-button type="primary" size="small" @click="saveSigning('save')">保存</u-button>
      </view>
      <view class="op-flex-1"><u-button type="primary" size="small" @click="saveSigning('create')">保存并提交</u-button></view>
    </view>

    <u-datetime-picker
      v-if="showDatePicker"
      v-model="pickerModel"
      :show="showDatePicker"
      mode="date"
      @cancel="showDatePicker = false"
      @confirm="confirmDate"
    ></u-datetime-picker>

    <u-modal :show="showPayDate" title="付款时间说明" @confirm="showPayDate = false">
      <view class="slot-content">
        <view class="pay-table">
          <view v-for="(item, index) in payPlanTable" :key="index" class="op-flex-x-center">
            <view class="p-td">{{ item.payDate }}</view>
          </view>
        </view>
      </view>
    </u-modal>
  </view>
</template>
<script>
import { deepClone, formatDate } from '@/utils/tools'
import { handleFile, handleOssKey, copyFileList } from './decorationTool.js'

const DEFAULT_SIGN_FORM = {
  submit: false,
  id: '',
  otherAttachment: []
}
const DEFAULT_CONTENT_FORM = {
  projectAddress: '',
  customerAddress: '',
  customerIdCard: '',
  houseSpaceS: '', // 室
  houseSpaceT: '', // 厅
  houseSpaceW: '', // 卫
  houseSpaceC: '', // 厨
  houseSpaceY: '', // 阳台
  houseArea: '',
  contractProjectAmount: '',
  payPlanList: [],
  planWorkDay: '',
  planWorkStartDt: '',
  planWorkEndDt: ''
}
export default {
  data() {
    return {
      query: {},
      loading: false,
      customerInfo: {},
      signInfo: {},
      contentForm: deepClone(DEFAULT_CONTENT_FORM),
      projectInfo: {},
      payPlanTable: [],
      showPayDate: false,
      showDatePicker: false,
      pickerModel: new Date().getTime(),
      existDraft: false
    }
  },
  onLoad(query) {
    this.query = query
    this.initPage()
  },
  methods: {
    formatDate,
    async initPage() {
      this.getServiceInfo()
      await this.getProjectInfo()
      this.configPayPlanTable()
      this.getEContractInfo()
    },
    async getServiceInfo() {
      if (!this.query.serviceId) {
        return
      }
      this.$showLoading()
      const { status, data } = await this.$http('customer/selectCustomerService', {
        serviceId: this.query.serviceId
      })
      this.$hideLoading()
      if (status) {
        this.customerInfo.customerId = data.customerId
        this.customerInfo.customerName = data.name
        this.customerInfo.customerTel = data.tel
        this.customerInfo.customerAddress = `${data.regionText}${data.address || ''}`
        this.customerInfo.serviceNo = data.serviceNo
        this.customerInfo.salesman = data.salesman
        this.customerInfo.shopName = data.shopName
        this.customerInfo.region = data.region
        this.customerInfo.address = data.address || ''
        this.oldName = data.name
      }
    },
    // 获取项目信息
    async getProjectInfo() {
      if (!this.query.projectId) {
        return
      }
      const { status, data } = await this.$http('decoration/getProjectInfo', {
        projectId: this.query.projectId
      })
      if (status) {
        this.projectInfo = data
      }
    },
    configPayPlanTable() {
      if (this.projectInfo?.decorationType.startsWith('all')) {
        this.payPlanTable = [
          {
            number: '第一次',
            payDate: '合同签订单日',
            payRatio: '60%',
            payAmount: ''
          },
          {
            number: '第二次',
            payDate: '水、电、管线隐蔽工程通过验收2个工作日内，泥木进场前',
            payRatio: '40%-10000',
            payAmount: ''
          },
          {
            number: '第三次',
            payDate: '泥木工程通过验收，扇灰做完底漆2个工作日内，未刷面漆前',
            payRatio: '10000',
            payAmount: ''
          }
        ]
      } else {
        this.payPlanTable = [
          {
            number: '一次',
            payDate: '合同签订单日',
            payRatio: '100%',
            payAmount: ''
          }
        ]
      }
    },
    // 获取草稿信息
    async getEContractInfo(type, econtractId) {
      const isReissue = type === 'reissue' || this.query.type === 'reissue'
      let api = 'decorSelectTempEcontract'
      const params = {}
      // 重新发起
      if (isReissue) {
        this.contentForm = deepClone(DEFAULT_CONTENT_FORM)
        this.signInfo = deepClone(DEFAULT_SIGN_FORM)
        api = 'selectContractInfo'
        params.econtractId = econtractId || this.query.econtractId
      } else {
        params.serviceId = this.query.serviceId
      }
      this.$showLoading()
      const { status, data } = await this.$http(`decoration/${api}`, params)
      this.$hideLoading()
      if (status) {
        if (data) {
          this.existDraft = true
          this.signInfo = data
          if (isReissue) {
            delete this.signInfo.id
          }
          this.contentForm = JSON.parse(data.content)
          this.signInfo.otherAttachment = handleFile(this.signInfo.otherAttachment)
          this.signInfo.contractConfirmAttachment = handleFile(this.signInfo.contractConfirmAttachment)

          if (isReissue) {
            this.signInfo.otherAttachment = await copyFileList(data.otherAttachment)
          }
          this.getPayList()
        } else {
          this.contentForm.projectAddress = this.projectInfo.projectAddress
          if (this.projectInfo?.decorationType.startsWith('all')) {
            this.contentForm.payPlanList = [
              { payNumber: 1, payAmount: '' },
              { payNumber: 2, payAmount: '' },
              { payNumber: 3, payAmount: '' }
            ]
          } else {
            this.contentForm.payPlanList = [{ payNumber: 1, payAmount: '' }]
          }
        }
      }
    },
    // 删除草稿
    deleteDraft() {
      if (!this.signInfo.id) {
        return
      }
      this.$confirm('删除将清空页面中的所有内容', '提示', {
        type: 'warning',
        cancelButtonTex: '取消',
        confirmButtonText: '确定'
      })
        .then(async () => {
          this.$showLoading()
          const { status, message } = await this.$http('decoration/deleteCustomerEcontract', {
            serviceElectronicContractId: this.signInfo.id
          })
          this.$hideLoading()
          this.$Toast(message)
          if (!status) {
            return
          }
          this.initPage()
        })
        .catch(() => {
          this.loading = false
        })
    },
    async saveSigning(type) {
      const handleFn = async () => {
        let params = deepClone(this.signInfo)
        params.projectId = this.query.projectId
        params.content = deepClone(this.contentForm)
        const numKeys = ['houseSpaceS', 'houseSpaceT', 'houseSpaceW', 'houseSpaceC', 'houseSpaceY']
        numKeys.forEach((key) => {
          if (!params.content[key]) {
            params.content[key] = 0
          }
        })
        if (params.content.payPlanList.length > 3) {
          params.content.payPlanList.length = 3
        }
        params.lastUpdator && delete params.lastUpdator
        params.lastUpdatorId && delete params.lastUpdatorId
        params.lastUpdateDt && delete params.lastUpdateDt
        params.otherAttachment = handleOssKey(this.signInfo.otherAttachment)
        delete params.contractConfirmAttachment
        params = { ...params }
        params.submit = false
        if (type === 'create') {
          // 提交
          params.submit = true
        }
        this.$showLoading()
        const { status, data, message } = await this.$http('decoration/decorSaveEcontract', params)
        this.$hideLoading()
        if (!status) {
          return
        }
        this.$Toast(message)
        if (type === 'create') {
          this.$jumpTo({
            name: 'contract-preview',
            params: {
              projectContractId: data?.projectContractId,
              contractUrl: encodeURIComponent(data?.contract?.url)
            }
          })
        }
      }

      const validateFn = () => {
        if (!this.contentForm.houseSpaceS) {
          this.$Toast('请输入户型结构')
          return false
        }
        if (!this.contentForm.houseArea) {
          this.$Toast('请输入计价面积')
          return false
        }
        if (!this.contentForm.customerIdCard) {
          this.$Toast('请输入客户身份证号')
          return false
        }
        if (!this.contentForm.planWorkStartDt) {
          this.$Toast('请输入开工时间')
          return false
        }
        if (!this.contentForm.planWorkEndDt) {
          this.$Toast('请输入竣工时间')
          return false
        }
        if (!Number(this.contentForm.planWorkDay)) {
          this.$Toast('请输入项目工期')
          return false
        }
        return true
      }

      if (type === 'create') {
        if (validateFn()) {
          handleFn()
        }
      } else {
        handleFn()
      }
    },
    getPayList() {
      const val = this.contentForm.contractProjectAmount
      if (!this.contentForm.payPlanList.length) {
        return
      }
      if (this.contentForm.payPlanList.length === 1) {
        this.contentForm.payPlanList[0].payAmount = val
      } else {
        this.contentForm.payPlanList[0].payAmount = val * 0.6
        this.contentForm.payPlanList[1].payAmount = val * 0.4 > 10000 ? val * 0.4 - 10000 : val * 0.4
        this.contentForm.payPlanList[2].payAmount =
          val - this.contentForm.payPlanList[0].payAmount - this.contentForm.payPlanList[1].payAmount
        this.contentForm.payPlanList[2].payAmount =
          this.contentForm.payPlanList[2].payAmount < 0 ? 0 : this.contentForm.payPlanList[2].payAmount
      }
    },
    pickDate(type) {
      this.pickType = type
      this.pickerModel = this.contentForm[this.pickType]
      this.$nextTick(() => {
        this.showDatePicker = true
      })
    },
    confirmDate({ value }) {
      this.contentForm[this.pickType] = value
      this.showDatePicker = false
    }
  }
}
</script>
<style lang="scss" scoped>
.page-wrap {
  padding-bottom: 110rpx;
  min-height: 100vh;
  font-size: 28rpx;
  .section {
    margin-bottom: 10rpx;
    background: #fff;
    &__title {
      padding: 24rpx;
      border-bottom: 2rpx solid #eee;
      font-size: 32rpx;
    }
    .input-row {
      padding: 20rpx 0;
      display: flex;
      &__label {
        width: 200rpx;
        display: flex;
        align-items: center;
        .star {
          margin-right: 6rpx;
          color: red;
        }
      }
      &__content {
        flex: 1;
        display: flex;
        align-items: center;
      }
      .day-tips {
        width: 340rpx;
      }
      .file-tips {
        color: red;
        font-size: 22rpx;
      }
    }
    .house-space {
      margin-bottom: 10rpx;
      margin-right: 10rpx;
      width: 200rpx;
      display: flex;
      align-items: center;
    }
    .pay-time-tips {
      margin-bottom: 10rpx;
      display: flex;
      align-items: center;
      color: #3c9cff;
      font-size: 24rpx;
    }
  }
  .pay-table {
    border: 2rpx solid #eee;
    border-bottom: 0;
    border-right: 0;
    .td-1 {
      flex-basis: 160rpx;
    }
    .td-2 {
      flex-basis: 250rpx;
    }
    .td-3 {
      flex-basis: 300rpx;
    }
    .p-td {
      padding: 10rpx 0;
      width: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      border-right: 2rpx solid #eee;
      border-bottom: 2rpx solid #eee;
    }
  }
  .btn-box {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 10;
    padding: 24rpx;
    background: #fff;
  }
}
</style>
