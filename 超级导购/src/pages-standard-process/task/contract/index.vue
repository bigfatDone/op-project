<template>
  <view>
    <ServiceOrderTab :list="brandCategoryList" @change="brandCategoryChange" v-if="brandCategoryList.length && !isEdit"></ServiceOrderTab>
    <view class="pages-toto-task__cantract op-p-b-lg">
      <!-- 品类tabs -->
      <view class=""></view>
      <!-- 客户基本信息 -->
      <sl-card title="客户基本信息">
        <view slot="right">
          <u-button size="mini" type="primary" @click="jumpServiceDetail">服务单详情</u-button>
        </view>
        <view slot="content">
          <sl-cell title="客户姓名" :content="customerInfo ? customerInfo.name : '-'"></sl-cell>
          <sl-cell title="客户电话" :content="customerInfo ? customerInfo.telEncrypt : '-'"></sl-cell>
          <sl-cell title="品牌品类" :content="brandCategoryName || '-'" border="none"></sl-cell>
        </view>
      </sl-card>

      <!-- 合同签订信息 -->
      <ContractInfo
        ref="contractInfoRef"
        v-model="orderContractSignInfo"
        :disabledFormItem="disabledFormItem"
        :contractConfirmVerify="contractConfirmVerify"
        :orderSimpleInfo="orderSimpleInfo"
        :isLifeHomeMarket="isLifeHomeMarket"
        :isEdit="isEdit"
        :isCustomerOrder="isCustomerOrder"
        @orderTypeChange="orderTypeChange"
      ></ContractInfo>

      <!-- 标准品产品明细 -->
      <StandardProduct
        :orderContractSignInfo="orderContractSignInfo"
        :orderSimpleInfo="orderSimpleInfo"
        :contractConfirmStatus="contractConfirmStatus"
        :isEdit="isEdit"
      ></StandardProduct>

      <view class="op-p-lg" v-if="!isEdit">
        <view class="op-flex op-flex-between demand-list op-font-base" @click="jumpDemandList">
          <view>需求变更总清单</view>
          <u-icon name="arrow-right" color="#D99148" size="13"></u-icon>
        </view>
      </view>

      <!-- operateType !== 'detail' -->
      <view class="pages-toto-task__foot op-flex-xy-center op-flex-between" v-if="!loading">
        <view class="op-flex-1 op-m-r-20 op-p-lg" v-if="contractConfirmStatus !== 'confirming' && isEdit">
          <u-button type="primary" text="保存合同" size="small" @click="instanceTaskSave"></u-button>
        </view>
        <view
          class="op-flex-1 op-m-r-20 op-p-lg"
          :class="{ 'op-m-l-20': !(contractConfirmStatus !== 'confirming' && isEdit) }"
          v-if="(isPassOrAutoConfirm || !isNeedConfirm) && isEdit"
        >
          <u-button type="primary" text="完成合同" size="small" @click="instanceTaskDealConfirm"></u-button>
        </view>
        <view
          class="op-flex-1 op-p-lg"
          v-if="
            showForwardToCustomerBtn && (!orderContractSignInfo.eContractAttachments || !orderContractSignInfo.eContractAttachments.length)
          "
        >
          <u-button
            type="primary"
            :text="needConfirmAndIsConfirm ? '转发给客户确认' : '转发给客户'"
            size="small"
            @click="handleSmallProgramShow()"
          ></u-button>
        </view>
        <view
          class="op-flex-1 op-m-r-20 op-p-lg"
          v-if="
            customerSource === 'enterprise_cooperation' && isNeedConfirm && orderContractSignInfo.orderMainContractCO.orderType === 'PTD'
          "
        >
          <u-button type="primary" text="客户号码确认" size="small" @click="handleNumberConfirmationShow()"></u-button>
        </view>
        <view v-if="!isEdit && showVCodeSecurity" class="op-flex-1 op-m-r-20 op-p-lg">
          <u-button type="primary" text="输入验证码" size="small" @click="handleTaskCode"></u-button>
        </view>
        <view v-if="!isEdit && contractSignDt" class="op-flex-1 op-m-r-20 op-p-lg">
          <u-button type="primary" text="变更合同" size="small" @click="changeContract"></u-button>
        </view>
        <view class="op-flex-1 op-p-lg" v-if="!isEdit && contractConfirmStatus === 'confirming'">
          <u-button type="primary" text="转发给客户" size="small" @click="handleSmallProgramShow()"></u-button>
        </view>
        <view class="op-flex-1 op-p-lg" v-if="showVCodeMessage">
          <u-button type="primary" text="发送验证码短信" size="small" @click="sendVCodeMessage()"></u-button>
        </view>
      </view>

      <!-- 装企报备 Start -->
      <EnterpriseProjectModal
        ref="enterpriseProjectModalRef"
        :orderSimpleInfo="orderSimpleInfo"
        :relationBusinessList="relationBusinessList"
        @confirm="getOrderContractSignInfo('checkData')"
        @show="disabledScroll = true"
        @close="disabledScroll = false"
      ></EnterpriseProjectModal>
      <!-- 装企报备 End -->

      <!-- 个人中心小程序码 Start -->
      <SmallProgramPopup
        ref="smallProgramPopupRef"
        :shareData="shareData"
        :orderSimpleInfo="orderSimpleInfo"
        @show="disabledScroll = true"
        @close="handleSmallProgramClose"
        @confirm="handleSmallProgramConfirm"
        @painterConfigChange="painterConfigChange"
      ></SmallProgramPopup>

      <!-- 客户确认 Start -->
      <NumberConfirmationModal
        ref="numberConfirmationModalRef"
        :orderSimpleInfo="orderSimpleInfo"
        :relationBusinessList="relationBusinessList"
        @confirm="handleNumberConfirm()"
        @show="disabledScroll = true"
        @close="disabledScroll = false"
      ></NumberConfirmationModal>
      <CustomerConfirmationModal
        ref="customerConfirmationModalRef"
        :orderSimpleInfo="orderSimpleInfo"
        :relationBusinessList="relationBusinessList"
        @confirm="handleCustomerConfirm()"
        @show="disabledScroll = true"
        @close="handleCustomerClose()"
      ></CustomerConfirmationModal>

      <KuPainter
        customStyle="position: absolute; left: -99999rpx;"
        :dancePalette="painterConfig.dancePalette"
        :palette="painterConfig.palette"
        :LRU="true"
        @didShow="handleDidShow"
        @imgOK="handleImgOk"
        @imgErr="handleImgErr"
        scaleRatio="7"
      />
      <!-- 个人中心小程序码 End -->

      <!-- 输入验证码 -->
      <VerificationCode ref="verificationCode" :orderId="orderId" @onSearch="init"></VerificationCode>

      <!-- 需求变更按钮 -->
      <AlterationBtn
        :serviceId="orderSimpleInfo.serviceInfo.id"
        :orderId="orderId"
        :taskName="query.title"
        :source="query.standardTaskCode"
        :brand="orderSimpleInfo.brand"
        :category="orderSimpleInfo.category"
      ></AlterationBtn>
    </view>
    <u-modal
      :show="isHoursVisible"
      title="温馨提示"
      @close="isHoursVisible = false"
      @cancel="isHoursVisible = false"
      @confirm="isHoursVisible = false"
    >
      <view style="text-indent: 32rpx; font-size: 26rpx">
        <text>
          欧派品牌的服务单发起合同确认后24小时内需消费者前往小程序【欧派家居集团】手动确认合同，如24小时未确认，您可再次手动点击“发送验证码短信”按钮，系统可下发短信验证码给客户。
        </text>
        <view class="op-flex op-flex-y-center op-m-y-40">
          <view>小程序二维码：</view>
          <sl-image width="240rpx" height="240rpx" radius="8rpx" bg-color="d8d8d8" :isPreview="true" :src="imageModalUrl"></sl-image>
        </view>
      </view>
    </u-modal>
  </view>
</template>

<script>
// const taskAssignedFn = 'TO_DO_TASK_ASSIGNED_CONFIRM'
import { getQrCodeContent, isObject, getOauth2AccessToken, objectToQuery, handlePath, btnCollector } from '@/utils/tools.js'
import { mapGetters } from 'vuex'
import { switchTab } from '@/utils/uniapi'

import env from '@/utils/env'

import ContractInfo from './components/contractInfo.vue'
import StandardProduct from './components/standardProduct.vue'
import EnterpriseProjectModal from './components/enterpriseProjectModal.vue'
import SmallProgramPopup from './components/smallProgramPopup.vue'
import KuPainter from '@/root-components/ku-painter'
import ServiceOrderTab from '../../customer-detail/components/serviceOrderTab'
import VerificationCode from '../../customer-detail/components/VerificationCode.vue'
import AlterationBtn from '../../customer-detail/components/AlterationBtn.vue'
import Timer from '@/pages-standard-process/task/mixin/timer'
import NumberConfirmationModal from '@/root-components/number-confirmation-modal'
import CustomerConfirmationModal from '@/root-components/customer-confirmation-modal'

export default {
  components: {
    ContractInfo,
    StandardProduct,
    EnterpriseProjectModal,
    SmallProgramPopup,
    KuPainter,
    ServiceOrderTab,
    VerificationCode,
    AlterationBtn,
    NumberConfirmationModal,
    CustomerConfirmationModal
  },
  mixins: [Timer],
  data() {
    return {
      loading: true,
      disabledScroll: false,
      // 任务ID
      taskId: null,
      // 服务单ID
      orderId: null,
      // 操作类型
      operateType: null,
      // 任务详情
      taskDetail: null,
      // 回退任务
      returnTask: null,
      // 历史任务
      taskHistoryList: null,
      // 合同签订信息
      orderContractSignInfo: null,
      // 电子签合同签订信息
      eContract: {},
      disabledFormItem: false,
      isShowModal: true,
      eContractSignStatus: '',
      // 服务单详情
      orderSimpleInfo: null,
      // 生活家商场标识
      isLifeHomeMarket: null,
      // 合同是否需要确认
      isNeedConfirm: null,
      // 校验数据
      checkMapData: {},
      // 关联项目(装企报备)
      relationBusinessList: [],
      // 装修项目关联ID
      decorationProjectId: '',
      // 当前海报弹窗操作类型 分享、任务提交成功弹窗
      smallProgramType: null,
      showForwardToCustomerBtn: true,
      painterConfig: {
        palette: null, // 静态模板
        dancePalette: null, // 动态模板
        currentPalette: null // 获取模板
      },
      brandCategoryList: [],
      query: {},
      customerSource: '',
      contractSignCount: 0, // 重复合同签订次数
      contractSignRepeatReason: '', // 重复合同签订标签
      contractSignRepeatRemark: '', // 重复合同签订备注
      // 显示发送验证码短信
      vCodeMessageDetail: null,
      isMoreThan24HoursAgo: false,
      isHoursVisible: false,
      imageModalUrl: `${env.ossUrl}/MTDS/sale-tool-frontend/images/mp-qrcode/uc-mp-home_black.png`,
      // 是否按客下单商场（主合同号需非必填）
      isCustomerOrder: false
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    // 分享带的参数。
    shareData() {
      return {
        shareType: 'contractSigned',
        saleOrgId: this?.userInfo?.orgId,
        title: this?.customerInfo?.name ? `${this.customerInfo?.name}的合同签订任务` : '合同签订',
        orderId: this.orderId,
        mtdsUserId: this?.userInfo?.id
      }
    },
    // 是否编辑模式
    isEdit() {
      return !(this.operateType === 'detail')
    },
    // 客户信息
    customerInfo() {
      return this.orderSimpleInfo?.customerInfo
    },
    // 品牌品类name
    brandCategoryName() {
      const brandName = this.orderSimpleInfo?.brandName
      const categoryName = this.orderSimpleInfo?.categoryName
      return `${brandName || ''}${categoryName || ''}`
    },
    // 合同确认状态
    contractConfirmStatus() {
      return this.orderContractSignInfo?.orderContract?.contractConfirmStatus
    },
    // 合同变更状态
    contractSignDt() {
      return this.orderContractSignInfo?.orderContract?.contractSignDt
    },
    // 是否需要确认 & 是否已确认
    needConfirmAndIsConfirm() {
      if (!this.isNeedConfirm) {
        return false
      }
      // 不需要确认、自动确认、验证码确认 以上状态不需要再确认
      return !['pass', 'auto_confirm', 'code_confirm'].includes(this.contractConfirmStatus)
    },
    // 客户是否确认已或自动确认
    isPassOrAutoConfirm() {
      // pass：已确认 auto_confirm：自动确认 code_confirm: 验证码确认
      const confirmedStatus = ['pass', 'auto_confirm', 'code_confirm']
      return confirmedStatus.includes(this.contractConfirmStatus)
    },
    // 是否待确认
    isConfirming() {
      return !!(this.contractConfirmStatus === 'confirming')
    },
    //  检测关联项目(装企报备)是否需要校验以及是否通过校验
    //  不存在 check_decorate_relation 则不需要校验
    //  checkMapData['check_decorate_relation'].status === false 需要校验并且未通过校验
    checkDecorateRelation() {
      if (!this.checkMapData['check_decorate_relation']) {
        return true
      } else {
        return this.checkMapData['check_decorate_relation'].status
      }
    },
    showVCodeSecurity() {
      // 欧派特殊处理
      if (this.orderSimpleInfo?.brand === 'brand_oppein') {
        return this.vCodeMessageDetail?.sentConfirmVerificationCode
      } else {
        return this.contractConfirmStatus === 'confirming'
      }
    },
    showVCodeMessage() {
      if (!this.vCodeMessageDetail) {
        return false
      }
      // 当前时间
      const now = new Date()
      // 第一次发送短信时间
      const selected = new Date(this.vCodeMessageDetail?.sendDt)
      const diff = now - selected
      const oneDayInMs = 24 * 60 * 60 * 1000

      // eslint-disable-next-line vue/no-side-effects-in-computed-properties
      this.isMoreThan24HoursAgo = diff > oneDayInMs

      return (
        this.orderSimpleInfo?.brand === 'brand_oppein' &&
        this.vCodeMessageDetail.confirmStatus === 'confirming' &&
        !this.vCodeMessageDetail?.sentConfirmVerificationCode
      )
    }
  },
  watch: {
    // 控制页面滚动效果 比用class效果更好 不会导致top置顶问题
    disabledScroll: {
      deep: true,
      handler(value) {
        wx.setPageStyle({
          style: {
            overflow: value ? 'hidden' : 'unset'
          }
        })
      }
    }
  },
  methods: {
    async init() {
      this.loading = true
      this.$showLoading('合同信息加载中...')
      // 获取任务详情
      await this.getTaskDetail()
      // 获取服务单详情
      await this.getOrderSimpleInfo()
      // 服务单-合同签订数据
      await this.getOrderContractSignInfo()
      this.loading = false
      this.$hideLoading()
      this.lifeHomeMarket()
      // 查询服务号基本信息
      this.getServiceNoInfo(this.orderSimpleInfo?.serviceInfo?.id)
      // 查询服务单合同确认信息
      this.getContractConfirmDetail()
      // 获取白名单 - 是否按客下单商场
      this.getPilotMallWhitelist()
    },
    async getPilotMallWhitelist() {
      const res = await this.$http('customer/checkWhitelist', {
        businessType: 'mtds_akxd_market',
        businessId: this.userInfo.orgNo
      })
      this.isCustomerOrder = res.data
    },
    // 查询服务单合同确认信息
    async getContractConfirmDetail() {
      try {
        if (!this.orderId) {
          return
        }
        const { status, data, message } = await this.$http('customer/getContractConfirmInfo', {
          orderId: this.orderId
        })
        if (!status) {
          this.$Toast(message || '查询服务单合同确认信息失败')
          return
        }

        this.vCodeMessageDetail = data
      } catch (error) {
        console.error('查询服务单合同确认信息', error)
      }
    },
    // 发送验证码短信
    async sendVCodeMessage() {
      if (!this.isMoreThan24HoursAgo) {
        this.isHoursVisible = true
        return
      }
      if (!this.orderId) {
        return
      }
      const { status, message } = await this.$http('customer/sendContractConfirmSms', {
        orderId: this.orderId
      })
      if (!status) {
        this.$Toast(message || '验证码短信发送失败')
      } else {
        this.$Toast('验证码短信发送成功')
      }
    },
    // 获取任务详情
    async getTaskDetail() {
      try {
        if (!this.taskId) {
          return
        }
        const { status, data, message } = await this.$http('todoTask/instanceTaskDetail', {
          taskId: this.taskId
        })
        if (!status) {
          this.$Toast(message || '数据获取失败')
          return
        }
        this.taskDetail = data
        // 代码上看 无用代码
        // this.findTaskHisTask()
      } catch (error) {
        console.error('获取服务单详情', error)
      }
    },
    // 获取回退的任务信息
    async findTaskHisTask() {
      try {
        const fromId = this.taskDetail?.fromId
        if (!fromId) {
          return
        }
        const { status, data, message } = await this.$http('todoTask/findTaskHisTask', {
          instanceTaskId: fromId
        })
        if (!status) {
          this.$Toast(message || '合同信息加载失败')
          return
        }
        this.taskHistoryList = data
        this.returnTask = (data || []).reduce((prev, next) => {
          if (next.isFallBack === 1) {
            prev = true
          }
          return prev
        }, false)
      } catch (error) {
        console.error('获取服务单详情', error)
      }
    },
    // 服务单-合同签订数据
    async getOrderContractSignInfo(type = 'getData') {
      try {
        if (!this.orderId) {
          return
        }
        const { status, data, message } = await this.$http('customer/contractSignInfo', {
          orderId: this.orderId,
          telEncrypt: true
        })
        if (!status) {
          this.$Toast(message || '合同信息加载失败')
          return
        }
        if (type === 'getData') {
          this.disabledFormItem = false
          this.eContractSignStatus = data?.econtractInfo?.econtractSignStatus || 'none'
          if (data?.econtractInfo && data?.econtractInfo?.econtractSignStatus === 'sign_success') {
            this.disabledFormItem = true
          }

          if (data?.econtractInfo && data?.econtractInfo?.econtractSignStatus === 'sign_success') {
            this.eContract = JSON.parse(JSON.stringify(data))
            const fileArr = data.econtractInfo?.photos.concat(data.econtractInfo?.attachments)
            delete this.eContract.econtractInfo

            this.$set(this.eContract, 'eContractAttachments', fileArr)
            // Object.keys(data.econtractInfo?.orderContract).forEach((key) => {
            //   this.eContract.orderContract[key] = data.econtractInfo.orderContract[key]
            // })

            uni.showModal({
              title: '温馨提示',
              content: '当前服务单已完成电子签约，可补充信息后点击完成合同',
              confirmText: '确定',
              showCancel: false,
              success: (res) => {
                if (res.confirm) {
                  this.handleDataFn(this.eContract)
                }
              }
            })
          } else if (this.isShowModal && data?.econtractInfo && data?.econtractInfo?.econtractSignStatus === 'sign_todo') {
            uni.showModal({
              title: '温馨提示',
              content: '当前服务单正在电子签约，可转发给客户电子签约链接',
              confirmText: '确定',
              showCancel: false,
              success: (res) => {
                if (res.confirm) {
                  this.handleDataFn(data)
                }
              }
            })
          } else {
            const contractData = data
            if (data?.econtractInfo?.econtractSignStatus === 'sign_success') {
              this.$set(contractData, 'eContractAttachments', [...data.econtractInfo.photos, ...data.econtractInfo.attachments])
            }
            this.handleDataFn(contractData)
          }
        } else if (type === 'checkData') {
          this.checkMapData = this.HandelCheckListData(data.checkList || [])
          this.relationBusinessList = data.serviceRelationList || []
        }
      } catch (error) {
        console.error('获取合同信息', error)
      }
    },
    // 处理校验数据
    HandelCheckListData(checkList) {
      return checkList.reduce((prev, next) => {
        if (!prev[next.type] && next.type) {
          prev[next.type] = { ...next }
        }
        return prev
      }, {})
    },
    // handle 合同签订数据
    handleDataFn(data) {
      this.orderContractSignInfo = data
      if (!this.orderContractSignInfo?.orderMainContractCO) {
        this.orderContractSignInfo.orderMainContractCO = {
          purchaseOrderNumber: '',
          cityName: '',
          bigCustomerName: '',
          contractCustomerName: '',
          mainContractNo: '',
          standardSampleNo: '',
          contractCategory: '',
          orderType: ''
        }
      }

      if (!this.orderContractSignInfo?.orderContract?.contractSignTime) {
        this.orderContractSignInfo.orderContract.contractSignTime = new Date().getTime()
      }

      if (this.orderContractSignInfo?.photos) {
        const photos = (this.orderContractSignInfo?.photos || []).reduce((prev, next) => {
          if (next.url.substr(-3) === 'com') {
            next.url = handlePath(next.ossKey)
          }
          prev.push(next)
          return prev
        }, [])
        this.orderContractSignInfo.photos = photos
      }

      this.orderContractSignInfo.orderStandardProducts = data?.orderStandardProducts || []
      // 装企报备逻辑处理
      this.checkMapData = this.HandelCheckListData(data.checkList || [])
      this.relationBusinessList = data.serviceRelationList || []
      this.contractConfirmVerify()

      // 获取到合同信息后初始化合同签订模块
      this.$refs.contractInfoRef && this.$refs.contractInfoRef.init(data)
    },
    // 获取服务号手机号
    async getServiceNoTel(orderId) {
      if (!orderId) {
        return ''
      }
      const { status, data } = await this.$http('customer/crmTelDecrypt', {
        customerId: '',
        serviceId: '',
        orderId,
        scene: 'customer_tel'
      })
      if (!status) {
        return ''
      }
      return data || ''
    },
    // 查询服务号基本信息
    async getServiceNoInfo(serviceId) {
      if (!serviceId) {
        console.error('服务号ID不存在')
        return
      }
      const { status, data, message } = await this.$http('customer/selectCustomerService', {
        serviceId,
        telEncrypt: false
      })
      if (!status) {
        this.$Toast(message || '服务号信息加载失败')
        return
      }
      this.customerSource = data.customerSource
      this.decorationProjectId = data.relationBusinessList.reduce((prev, next) => {
        if (next.businessType === 'zgj_decoration_project') {
          prev = next.businessId
        }
        return prev
      }, '')
    },
    // 获取服务单详情
    async getOrderSimpleInfo() {
      if (!this.orderId) {
        return
      }

      const customerTel = await this.getServiceNoTel(this.orderId)
      const { status, data, message } = await this.$http('customer/orderSimpleInfo', {
        orderId: this.orderId,
        telEncrypt: true
      })
      if (!status) {
        this.$Toast(message || '合同信息加载失败')
        return
      }
      data.customerInfo.telEncrypt = customerTel
      this.orderSimpleInfo = data
      if (data?.serviceInfo?.id) {
        await this.getServiceNoInfo(data.serviceInfo.id)
      }
    },
    // 判断商场是否为生活家商场
    async lifeHomeMarket() {
      try {
        const orgId = this.userInfo?.marketId
        if (!orgId) {
          return
        }
        const { status, data } = await this.$http('todoTask/lifeHomeMarket', {
          orgId
        })
        if (!status) {
          return
        }
        this.isLifeHomeMarket = data
      } catch (error) {
        console.error('判断商场是否为生活家商场', error)
      }
    },
    // 校验合同是否需要确认
    async contractConfirmVerify(type) {
      const orderType = type || this.orderContractSignInfo?.orderMainContractCO?.orderType
      try {
        if (!this.orderId || !orderType) {
          return
        }
        const params = {
          orderId: this.orderId,
          orderType
        }
        const { status, data, message } = await this.$http('todoTask/contractConfirmVerify', params)
        if (!status) {
          this.$Toast(message || '数据获取失败')
          return
        }
        this.isNeedConfirm = data.isNeedConfirm
      } catch (error) {
        console.error('获取服务单详情', error)
      }
    },
    // 切换系统合同类型
    orderTypeChange(type) {
      this.contractConfirmVerify(type)
    },
    // 跳转到服务单详情
    jumpServiceDetail() {
      this.$jumpTo({
        name: 'h5',
        params: {
          page: encodeURIComponent(`${env.aiUrl}/serviceNo/#/pages/serviceNo/serviceOrderInfo?serviceOrderId=${this.orderId}`),
          title: '服务单详情',
          opCollectId: 'sale-tool-page-h5-fuwudanxiangqing'
        }
      })
    },
    // 名片分享
    async handleSmallProgramShow() {
      this.isShowModal = true
      const { status } = await this.instanceTaskSave('save', false)
      if (!status) {
        return
      }
      if (this.needConfirmAndIsConfirm && this.contractConfirmStatus !== 'confirming') {
        this.smallProgramType = 'CONFIRM'
      } else {
        this.smallProgramType = 'SHARE'
      }
      this.$refs.smallProgramPopupRef && this.$refs.smallProgramPopupRef.show()
    },
    // 关闭小程序码 如果是完成任务的弹窗则直接回退页面
    handleSmallProgramClose() {
      this.disabledScroll = false
      if (this.smallProgramType === 'TASK_DEAL') {
        this.$back()
      }
    },
    // 完成客户确认后的回调
    handleSmallProgramConfirm() {
      this.disabledScroll = false
      if (this.smallProgramType === 'CONFIRM') {
        this.instanceTaskSave('confirm', false)
      }
    },
    // 如不通过则跳转到装管家-合同详情进行编辑
    // 【ID1100865】MTDS与装管家系统数据对接-MTDS
    projIsComplete() {
      return new Promise(async (resolve) => {
        if (!this.decorationProjectId) {
          return resolve({ status: false, message: '装管家项目ID不能为空' })
        }
        try {
          const { status, data, message } = await this.$http(
            'todoTask/projIsComplete',
            { projId: this.decorationProjectId },
            { loading: `装管家合同正在校验...` }
          )
          if (!status) {
            return resolve({ status: false, message: message || '装管家合同校验失败' })
          }
          if (data) {
            return resolve({ status: true, message: '' })
          } else {
            this.toProjectEdit(this.decorationProjectId)
            return resolve({ status: false, message: '' })
          }
        } catch (error) {
          return resolve({ status: false, message: '装管家合同校验失败' })
        }
      })
    },
    // 跳转到装管家-合同详情页编辑
    toProjectEdit(projId) {
      const params = {
        token: getOauth2AccessToken(),
        projId,
        activeTab: 'ProjectInfoComponent',
        fromType: 'sale-mp'
      }
      const projectUrl = `${env.mdecorationUrl}/project-edit?${objectToQuery(params)}`
      this.$jumpTo({
        name: 'h5',
        params: {
          page: encodeURIComponent(`${projectUrl}`),
          title: '项目修改',
          opCollectId: 'sale-tool-page-h5-edit-project'
        }
      })
    },
    // 选择产商品中心标准品回调
    orderStandardProductsEvent(orderStandardProducts) {
      this.orderContractSignInfo.orderStandardProducts = orderStandardProducts
    },
    // 获取提交服务单参数
    getParams() {
      const { orderMainContractCO, orderContract, photos, attachments, orderStandardProducts } = this.orderContractSignInfo
      const HandelFileData = (failArr) => {
        return failArr.map((fileItem) => {
          return {
            id: fileItem.id || '',
            name: fileItem.name,
            ossKey: fileItem.ossKey || fileItem.uid,
            uid: fileItem.ossKey || fileItem.uid,
            path: fileItem.url || fileItem.aliName,
            url: fileItem.url || fileItem.aliName
          }
        })
      }

      // 合同总金额
      const contractTotalAmount = orderContract?.contractTotalAmount
      // 代金券
      const contractVoucher = orderContract?.contractVoucher
      // 合同已收款金额
      const contractPayedAmount = orderContract?.contractPayedAmount
      const params = {
        orderMainContract: {
          mainContractNo: orderMainContractCO.mainContractNo, // 主合同号
          contractCategory: orderMainContractCO.contractCategory, // 合同品类
          orderType: orderMainContractCO.orderType, // 合同自编号订单类别
          standardSampleNo: orderMainContractCO.standardSampleNo, // 标准样编码
          purchaseOrderNumber: orderMainContractCO.purchaseOrderNumber, // 采购订单号
          cityName: orderMainContractCO.cityName, // 城市名
          bigCustomerName: orderMainContractCO.bigCustomerName, // 大客户名称
          contractCustomerName: orderMainContractCO.contractCustomerName // 合同签订客户名称
        },
        orderContract: {
          contractNo: orderContract.contractNo, // 合同号
          contractSerialNo: orderContract.contractSerialNo, // 合同流水号
          contractDeliverDt: orderContract.contractDeliverDt, // 合同预计送货日期
          contractSignTime: orderContract.contractSignTime, // 合同签订日期
          contractTotalAmount: +contractTotalAmount, // 合同总金额
          contractVoucher: +contractVoucher, // 代金券
          contractPayedAmount: +contractPayedAmount, // 合同已收款金额
          contractPayingAmount: contractTotalAmount - contractVoucher - contractPayedAmount, // 合同未收款金额
          contractSpaces: orderContract.contractSpaces, // 合同空间
          contractRemark: orderContract.contractRemark, // 合同备注
          hasDerucci: orderContract.hasDerucci === 1 ? true : false, // 是否订购慕思床垫
          sendConfirmMessage: false // 是否发送客户确认短信
        },
        orderStandardProducts,
        photos: HandelFileData(photos),
        attachments: HandelFileData(attachments)
      }

      return {
        id: this.taskId,
        planStartDt: this.taskDetail.planStartDt,
        planCompleteDt: this.taskDetail.planCompleteDt,
        createDt: this.taskDetail.createDt,
        actCompleteDt: this.taskDetail.actCompleteDt,
        businessId: this.orderId,
        businessData: this.$deepClone(params)
      }
    },
    // 提交合同参数校验
    verifyParams() {
      return new Promise(async (resolve) => {
        const verifyData = {
          status: false,
          message: '请填写完整！'
        }

        // 按客下单商场，不校验主合同号
        if (
          !this.isCustomerOrder &&
          (!this?.orderContractSignInfo?.orderMainContractCO || !this.orderContractSignInfo?.orderMainContractCO?.mainContractNo)
        ) {
          verifyData.message = '请先生成主合同号！'
          return resolve(verifyData)
        }
        if (!this?.orderSimpleInfo?.customerInfo?.tel) {
          verifyData.message = '请输入正确手机号码！'
          return resolve(verifyData)
        }
        if (!this?.orderSimpleInfo?.customerInfo?.address) {
          verifyData.message = '客户地址不能为空！'
          return resolve(verifyData)
        }
        if (!this?.orderContractSignInfo?.orderContract?.contractSignTime) {
          verifyData.message = '合同签订日期不能为空！'
          return resolve(verifyData)
        }
        if (!this?.orderContractSignInfo?.orderContract?.contractDeliverDt) {
          verifyData.message = '合同交期不能为空！'
          return resolve(verifyData)
        }
        if (!this?.orderContractSignInfo?.orderContract?.contractTotalAmount) {
          verifyData.message = '合同金额不能为空！'
          return resolve(verifyData)
        }
        if (this.isLifeHomeMarket && !this?.orderContractSignInfo?.orderMainContractCO?.purchaseOrderNumber) {
          verifyData.message = '采购订单号不能为空！'
          return resolve(verifyData)
        }
        if (!this?.orderContractSignInfo?.eContractAttachments && !(this?.orderContractSignInfo?.photos || []).length) {
          verifyData.message = '上传合同图片不能为空！'
          return resolve(verifyData)
        }

        // 用来检测标准品必填项是否已填
        const handleCheckStandard = (ele) => {
          return ['productName', 'productModel', 'productQuantity'].reduce((accumulator, item) => {
            if (!ele[item]) {
              accumulator = false
            }
            if (item === 'productQuantity') {
              ele[item] < 0 && (accumulator = false)
            }
            return accumulator
          }, true)
        }
        const standardCheck = (this?.orderContractSignInfo?.orderStandardProducts || []).reduce((accumulator, list) => {
          if (!handleCheckStandard(list)) {
            accumulator.push(1)
          }
          return accumulator
        }, [])
        if (standardCheck && standardCheck.length) {
          verifyData.message = '请检查标准品明细是否填写完整'
          return resolve(verifyData)
        }

        verifyData.status = true
        verifyData.message = ''
        return resolve(verifyData)
      })
    },
    // 完成合同参数校验
    verifyParamsDeal() {
      return new Promise(async (resolve) => {
        if (this.isNeedConfirm && !this.contractConfirmStatus && !['sign_todo', 'sign_success'].includes(this.eContractSignStatus)) {
          return resolve({
            status: false,
            message: '当前任务需要发送短信给客户确认，请点击【发送确认短信】按钮发送短信或等待客户完成确认'
          })
        }
        if (this.contractConfirmStatus === 'confirming') {
          return resolve({
            status: false,
            message: '请等待客户完成确认'
          })
        }
        if (this.contractConfirmStatus === 'nopass') {
          return resolve({
            status: false,
            message: '当前任务需要发送短信给客户确认，请点击【发送确认短信】按钮发送短信或等待客户完成确认'
          })
          // return resolve({
          //   status: false,
          //   message: '客户已驳回'
          // })
        }
        //  检测关联项目(装企报备)是否需要校验以及是否通过校验
        //  不存在 check_decorate_relation 则不需要校验
        //  checkMapData['check_decorate_relation'].status === false 需要校验并且未通过校验
        if (!this.checkDecorateRelation) {
          this.$refs.enterpriseProjectModalRef && this.$refs.enterpriseProjectModalRef.show()
          return resolve({
            status: false,
            message: ''
          })
        }

        // 为装修品类并且关联装管家时 调用装管家接口 判断是否符合校验
        if (this.orderSimpleInfo.category === 'category_zhuangxiu' && this.decorationProjectId) {
          const isComplete = await this.projIsComplete()
          return resolve(isComplete)
        }

        resolve({
          status: true,
          message: ''
        })
      })
    },
    // 保存合同
    async instanceTaskSave(type = 'save', isBack = true) {
      return new Promise(async (resolve) => {
        const { status: verify, message: verifyMessgae } = await this.verifyParams()
        if (!verify) {
          verifyMessgae && this.$Toast(verifyMessgae)
          resolve({ status: false })
          return
        }
        const messageTips = type === 'confirm' ? '客户确认发送' : '合同保存'
        try {
          const params = this.getParams()
          if (type === 'confirm') {
            params.businessData.orderContract.sendConfirmMessage = true
            params.businessData.orderContract.sendConfirmSms = false
            // if (this.contractConfirmStatus === 'nopass') {
            //   params.businessData.orderContract.sendConfirmSms = true
            // }
          }
          const { status, message } = await this.$http('todoTask/instanceTaskSave', params, { loading: `正在${messageTips}...` })
          if (!status) {
            resolve({ status: false })
            this.$Toast(message || `${messageTips}失败`)
            return
          }
          this.$Toast(`${messageTips}成功`)
          resolve({ status: true })
          uni.$emit('CONTRACT_LIST_REFRESH')
          setTimeout(() => {
            this.isShowModal = false
            this.init()
          }, 800)
        } catch (error) {
          resolve({ status: false })
          console.error(messageTips, error)
        }
      })
    },
    // 获取任务详情
    async getWorkflowTaskNextTask() {
      if (!this.taskId) {
        this.$Toast('任务ID不存在')
        return
      }

      const { status, data, message } = await this.$http(
        'todoTask/workflowTaskNextTask',
        { taskId: this.taskId },
        { loading: '获取下一步任务' }
      )
      if (!status) {
        this.$Toast(message || '获取下一步任务失败')
        return
      }
      const nextTask = data.map((x) => {
        return {
          id: x.id,
          principals: x.principals.map((item) => item.assigneeId),
          participants: x.participants.map((item) => item.assigneeId)
        }
      })
      return nextTask
    },
    // 确认完成合同
    async instanceTaskDealConfirm() {
      const { status: verify, message: verifyMessgae } = await this.verifyParams()
      if (!verify) {
        verifyMessgae && this.$Toast(verifyMessgae)
        return
      }
      const { status, message } = await this.verifyParamsDeal()
      if (!status) {
        message && this.$Toast(message)
        return
      }
      // this.$jumpTo({ name: 'todo-task-assigned', params: { taskAssignedFn, taskId: this.taskId } })
      const nextTask = await this.getWorkflowTaskNextTask()
      this.instanceTaskDeal(nextTask)
    },
    // 获取重复合同签订次数
    async getOrderContractCount() {
      const params = {
        customerTel: this.orderSimpleInfo.customerInfo.tel,
        brand: this.orderSimpleInfo.brand,
        category: this.orderSimpleInfo.category,
        orgId: this.orderSimpleInfo.customerInfo.orgId,
        salesmanId: this.orderSimpleInfo.customerInfo.salesmanId
      }
      const { status, data, message } = await this.$http('todoTask/orderContractCount', params)
      if (!status) {
        this.$Toast(message || `获取服务单合同数失败`)
        return
      }
      this.contractSignCount = data
    },
    // 客户号码确认
    handleNumberConfirmationShow() {
      //  检测关联项目(装企报备)是否需要校验以及是否通过校验
      //  不存在 check_decorate_relation 则不需要校验
      //  checkMapData['check_decorate_relation'].status === false 需要校验并且未通过校验
      if (!this.checkDecorateRelation) {
        this.$refs.enterpriseProjectModalRef && this.$refs.enterpriseProjectModalRef.show()
      } else {
        this.$refs.numberConfirmationModalRef && this.$refs.numberConfirmationModalRef.show()
      }
    },
    /* 客户号码确认回调 */
    async handleNumberConfirm(data) {
      this.showRadioModule = data.showRadioModule
      // 客户真实号码确认
      if (data.showRadioModule === 0) {
        // 调用接口查合同签订次数
        await this.getOrderContractCount()
        this.$refs.customerConfirmationModalRef &&
          this.$refs.customerConfirmationModalRef.show({ contractSignCount: this.contractSignCount })
      }
      // 暂不校验
      if (data.showRadioModule === 1) {
        this.noInvaildreason = data.noInvaildreason
        this.comfrimValid()
      }
    },
    async comfrimValid(send = false) {
      if (!this.orderContractSignInfo || !this.orderContractSignInfo.orderContract.id) {
        return this.$Toast('请先保存任务！')
      }
      const params = {
        orderContractId: this.orderContractSignInfo.orderContract.id,
        noneConfirm: this.showRadioModule === 0 ? false : true,
        sendConfirmMessage: !this.showRadioModule && [0, 1, 2].includes(this.contractSignCount),
        noneConfirmReason: this.showRadioModule === 1 ? this.noInvaildreason : '',
        contractSignRepeatReason: '',
        contractSignRepeatRemark: ''
      }

      if (!this.showRadioModuleshowRadioModule && [1, 2].includes(this.contractSignCount)) {
        params.contractSignRepeatReason = this.contractSignRepeatReason
      }
      if (!this.showRadioModuleshowRadioModule && this.contractSignRepeatReason === 'other') {
        params.contractSignRepeatRemark = this.contractSignRepeatRemark
      }
      const { status } = await this.$http('todoTask/preSaveContractConfirm', params)
      if (status) {
        this.init()
        this.$Toast('操作成功！')
        return
      }
    },
    /* 客户号码确认回调 */
    handleCustomerConfirm(data) {
      // 修改标签
      if (data.btnType === 'updateLabel') {
        this.$refs.numberConfirmationModalRef && this.$refs.numberConfirmationModalRef.show({ checkedTab: 1 })
      }
      // 转发客户确认
      if (data.btnType === 'forward') {
        this.handleSmallProgramShow()
      }
    },
    /* 修改号码回调 */
    handleCustomerClose(value) {
      this.disabledScroll = false
      // 修改号码
      if (value === 'updateNumber') {
        btnCollector('app_serviceNo_edit')
        const page = `${env.aiUrl}/serviceNo/#/pages/serviceNo/addServiceNo`
        const params = {
          serviceId: this.orderSimpleInfo?.serviceInfo?.id,
          customerId: this.orderSimpleInfo?.customerInfo?.id,
          isIndex: 'yes'
        }
        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(`${page}?${objectToQuery(params)}`),
            title: '修改号码'
          }
        })
      }
    },
    // 完成合同提交
    async instanceTaskDeal(nextTask) {
      try {
        const params = this.getParams()
        params['nextTask'] = nextTask
        const { status, message } = await this.$http('todoTask/instanceTaskDeal', params, { loading: `正在提交任务` })
        if (!status) {
          this.$Toast(message || `任务提交失败`)
          return
        }
        this.$Toast(`任务提交成功`)
        uni.$emit('CONTRACT_LIST_REFRESH')
        setTimeout(() => {
          this.$back()
        }, 1500)
        // this.smallProgramType = 'TASK_DEAL'
        // this.$refs.smallProgramPopupRef && this.$refs.smallProgramPopupRef.createPosters()
      } catch (error) {
        console.error('instanceTaskDeal', error)
      }
    },
    // 绘制结束生成URL成功
    handleImgOk(data) {
      this.$refs.smallProgramPopupRef.handleImgOk(data)
    },
    // 绘制结束生成URL失败
    handleImgErr(e) {
      this.$refs.smallProgramPopupRef.handleImgErr(e)
    },
    // 绘制结束
    handleDidShow() {
      this.$refs.smallProgramPopupRef.handleDidShow()
    },
    painterConfigChange(painterConfig) {
      this.painterConfig = painterConfig
    },
    jumpDemandList() {
      this.$jumpTo({
        name: 'plan-taskalteration-table',
        params: {
          serviceId: this.orderSimpleInfo?.serviceInfo?.id
        }
      })
    },
    brandCategoryChange(item) {
      this.orderId = item.item?.orderId
      this.getOrderSimpleInfo()
      this.getOrderContractSignInfo()
    },
    handleTaskCode() {
      this.$refs.verificationCode.show()
    },
    // 变更合同
    changeContract() {
      this.$jumpTo({
        name: 'task-contract-change',
        params: {
          orderId: this.orderId
        }
      })
    },
    timerOperate() {
      // 定时器每2分钟自动保存
      console.log('合同签订定时器每2分钟自动保存')
      this.instanceTaskSave('save', false)
    }
  },
  async onLoad(query) {
    let options = this.$deepClone(query)
    this.showForwardToCustomerBtn = query.showForwardToCustomerBtn ? false : true
    // 合同下单跳转查看详情
    this.brandCategoryList = (query.brandCategoryList && JSON.parse(query.brandCategoryList)) || []
    if (options?.scene) {
      const sceneData = await getQrCodeContent(query.scene)
      if (isObject(sceneData)) {
        options = { ...options, ...sceneData }
      }
    }
    this.query = options
    const fromApplication = options?.fromApplication
    const mtdsUserId = options?.mtdsUserId
    if (fromApplication && ['MTDS-PC', 'MTDS-APP'].includes(fromApplication)) {
      if (!mtdsUserId || mtdsUserId !== this.userInfo.id) {
        this.$Toast('当前登陆人非任务办理人！')
        setTimeout(() => {
          switchTab('home')
        }, 1000)
        return
      }
    }
    const { taskId, orderId, operateType } = options
    if (!taskId || !orderId) {
      console.error('任务ID或者服务单ID不存在')
      return
    }
    this.taskId = taskId
    this.orderId = orderId
    this.operateType = operateType
    this.isDoTimer = this.operateType !== 'detail'
    console.log('合同签订this.isDoTimer', this.isDoTimer)
    this.init()
    // 下一步任务确认
    // uni.$on(taskAssignedFn, this.instanceTaskDeal)
    // 监听标准品选择完成
    uni.$on('CHOOSE_ORDER_STANDARD_PRODUCTS', this.orderStandardProductsEvent)
    uni.$on('refresh', () => {
      this.init()
    })
  },
  onUnload() {
    // uni.$off(taskAssignedFn)
    uni.$off('CHOOSE_ORDER_STANDARD_PRODUCTS')
    uni.$off('refresh')
  }
}
</script>
<style lang="scss" scoped>
.pages-toto-task {
  &__cantract {
    padding-bottom: 150rpx;
    /deep/ .u-modal__content {
      padding: 0;
      padding-top: 0;
    }
    /deep/ .u-checkbox-group--row {
      flex-wrap: wrap;
      justify-content: space-between;
    }
    /deep/ .u-checkbox {
      padding: 6rpx 0;
    }
  }
  &__foot {
    background-color: #fff;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 26;
    box-shadow: 0px 0px 15rpx 0rpx rgba(0, 0, 0, 0.1);
  }
}
.demand-list {
  background: #fff;
  padding: 24rpx;
  border-radius: 10rpx;
}
</style>
