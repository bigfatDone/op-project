<template>
  <div class="zhengfubutie-index safe-padding-bottom">
    <guideline-button :manual-catalog-id="manualCatalogId" />
    <ZhengfubutieBgBoxEc activityColor="#899ef6" activityImage="MTDS/sale-tool-frontend/images/pages-business/zhengfubutie/bg-ec-1.jpg">
      <div class="op-p-lg">
        <div class="title-line op-flex op-flex-items-end op-flex-between">
          <div class="op-flex-xy-center">
            <div class="icon op-m-r-10">
              <sl-image-custom
                height="36rpx"
                mode="heightFix"
                bgColor="transparent"
                :src="handlePath(customerPicture, 100)"
                :showError="false"
                :showLoading="false"
                :lazyLoad="false"
              ></sl-image-custom>
            </div>
            <div class="title">
              <div class="bg"></div>
              <div class="op-relative">客户信息</div>
            </div>
          </div>
          <div v-if="!isUpdate" class="more" @click="$jumpTo({ name: 'gb-ec-list' })">
            <text class="more-text">查看记录</text>
            <view class="ml-8">
              <u-icon name="arrow-right" color="#4378FF" size="24rpx"></u-icon>
            </view>
          </div>
        </div>
        <div class="customer-box op-flex-y-center op-flex-between">
          <div class="info op-nowrap" :class="[!customerInfo.customerName && 'placeholder']">
            {{ customerInfo.customerName || '请选择客户' }} {{ customerInfo.customerTel || '' }}
          </div>
          <div v-if="!isUpdate" class="op-color-main" @click="chooseCustomer()">选择客户</div>
        </div>
        <div v-if="customerInfo.customerName" class="order-info">
          <div class="title">拍付订单信息</div>
          <div class="info-row">拍付订单号：{{ purchaseOrderInfo.orderNum || '' }}</div>
          <div class="info-row">拍付时间：{{ formatDate(purchaseOrderInfo.takeTime, 'yyyy/MM/dd HH:mm:ss') || '' }}</div>
          <div class="info-row">付款时间：{{ formatDate(purchaseOrderInfo.payTime, 'yyyy/MM/dd HH:mm:ss') || '' }}</div>
          <div class="info-row">拍付平台：{{ purchaseOrderInfo.platform || '' }}</div>
          <div class="info-row">拍付品类：{{ purchaseOrderInfo.categoryName || '' }}</div>
          <div class="info-row op-flex">
            <div class="op-flex-1">
              拍付金额：
              <span class="price">￥{{ getAmountThousands(purchaseOrderInfo.totalAmount || 0) }}</span>
            </div>
            <div class="op-flex-1">
              实付金额：
              <span class="price">￥{{ getAmountThousands(purchaseOrderInfo.payAmount || 0) }}</span>
            </div>
          </div>
          <div class="info-row op-flex">
            <div class="op-flex-1">
              政府补贴金额：
              <span class="price">￥{{ getAmountThousands(purchaseOrderInfo.subsidyAmount || 0) }}</span>
            </div>
            <div class="op-flex-1">
              其他抵扣：
              <span class="price">￥{{ getAmountThousands(purchaseOrderInfo.otherDiscountAmount || 0) }}</span>
            </div>
          </div>
          <div class="info-row">拍付内容：</div>
          <div class="shop-name-title">商品名称</div>
          <div class="info-row">{{ purchaseOrderInfo.couponContent }}</div>

          <div class="material-title op-flex op-flex-between">
            <div>上传佐证资料：</div>
            <div v-if="isNoPass" class="no-pass">
              <div>总部审核不通过</div>
              <div class="check-reason" @click="handlShowReason">查看原因</div>
            </div>
          </div>
          <div class="tips">
            (提示：上传资料需包含姓名/电话/以旧换新安装地址/订单交易成功截图，及身份证正反面照片，否则将可能导致总部审核不通过)
          </div>
          <div class="input-row op-flex-y-center">
            <span class="star">*</span>
            <span class="input-label">客户真实姓名：</span>
            <div class="op-flex-1">
              <input
                class="input"
                placeholder-class="placeholder-input"
                :class="{ error: auditForm.customerName }"
                v-model="formData.customerName"
                placeholder="请输入客户真实姓名"
              />
            </div>
          </div>
          <div class="input-row op-flex-y-center">
            <span class="star">*</span>
            <span class="input-label">客户手机号：</span>
            <div class="op-flex-1">
              <input
                class="input"
                placeholder-class="placeholder-input"
                :class="{ error: auditForm.customerTel }"
                v-model="formData.customerTel"
                placeholder="请输入客户手机号"
              />
            </div>
          </div>
          <div class="input-row op-flex-y-center">
            <span class="star">*</span>
            <span class="input-label">客户安装地址：</span>
            <div class="op-flex-1">
              <input
                class="input"
                placeholder-class="placeholder-input"
                :class="{ error: auditForm.customerAddress }"
                v-model="formData.customerAddress"
                placeholder="请输入客户安装地址"
              />
            </div>
          </div>
          <div class="upload-block">
            <sl-upload v-model="formData.pictureList"></sl-upload>
          </div>
        </div>
        <div v-else class="content-empty op-flex-xy-center">选择电商客户后根据订单号带出明细</div>
      </div>
    </ZhengfubutieBgBoxEc>

    <!-- 底部操作区占位 -->
    <view style="width: 100%; height: 136rpx"></view>

    <!-- 底部操作区 -->
    <div class="zhengfubutie-footer safe-padding-bottom op-bg-fff">
      <div class="op-p-lg op-flex-y-center op-flex-between">
        <div class="money-box">
          <text class="desc op-font-base op-color-333">合计</text>
          <text class="unit op-font-sm red">￥</text>
          <text class="num red">{{ getAmountThousands(total) }}</text>
        </div>
        <div class="submit-btn" @click="showDesc(true)">确认提交</div>
      </div>
    </div>

    <!-- 选择拍付订单弹窗 -->
    <u-popup :show="orderVisible" mode="bottom" :round="24" @close="orderVisible = false" :closeOnClickOverlay="false">
      <div class="order-popup">
        <div class="order-popup__title">选择拍付订单</div>
        <scroll-view scroll-y class="order-box">
          <div class="order-box__list">
            <u-radio-group v-model="orderValue" placement="column">
              <div v-for="(item, index) in orderList" :key="index" class="order-box__item op-flex" @click="clickOrder(item)">
                <u-radio :name="item.id"></u-radio>
                <div class="order-box__item-content op-flex-1">
                  <div class="order-num">拍付订单号：{{ item.orderNum }}</div>
                  <div class="">拍付品类：{{ item.brandName }}{{ item.categoryName }}</div>
                  <div class="">拍付平台：{{ item.platform }}</div>
                  <div class="">拍付金额：{{ item.totalAmount }}</div>
                  <div class="">拍付时间：{{ formatDate(item.takeTime, 'yyyy/MM/dd HH:mm:ss') || '' }}</div>
                </div>
              </div>
            </u-radio-group>
          </div>
        </scroll-view>
        <div class="submit-btn-box">
          <div class="submit-btn" @click="handleSelectOrder">确认</div>
        </div>
      </div>
    </u-popup>
    <!-- 审核不通过原因弹窗 -->
    <u-modal :show="reasonVisible" title="查看原因" @confirm="reasonVisible = false">
      <view class="no-pass-box">
        <div class="">
          <div>审核不通过原因</div>
          <div class="no-pass-reason">{{ reasonData.statusTwoRemark || '' }}</div>
        </div>
        <div class="op-m-b-20 op-flex op-flex-between">
          <div>审核人</div>
          <div>{{ reasonData.statusTwoUserName || '' }}</div>
        </div>
        <div class="op-flex op-flex-between">
          <div>审核时间</div>
          <div>{{ formatDate(reasonData.statusTwoTime, 'yyyy/MM/dd HH:mm:ss') || '' }}</div>
        </div>
      </view>
    </u-modal>

    <!-- 补贴规则popup -->
    <u-popup :show="descVisible" mode="center" bgColor="transparent" @close="closeDesc">
      <div class="desc-box">
        <div class="title">{{ descTitle }}</div>
        <scroll-view class="desc-content" scroll-y @scrolltolower="isReachBottom = true">
          <div class="content" v-html="descContent"></div>
        </scroll-view>
        <template v-if="isSubmit">
          <div class="finish-read op-flex-xy-center" @click="isFinishRead = !isFinishRead">
            <div class="checked-icon op-flex-xy-center op-m-r-sm" :class="[isFinishRead ? 'checked' : '']">
              <u-icon v-if="isFinishRead" name="checkmark-circle-fill" color="#4378ff" size="36rpx"></u-icon>
            </div>
            <text class="op-color-main">我已阅读该活动规范通知</text>
          </div>
          <div class="submit-btn" :class="{ disabled: descDisabled }" @click="handleSubmit()">
            确认{{ readCd > 0 ? `(${readCd})` : '' }}
          </div>
        </template>
      </div>
    </u-popup>
  </div>
</template>
<script>
import { handlePath, getAmountThousands, formatDate } from '@/utils/tools'
import { isMobile } from '@/utils/validate.js'
import env from '@/utils/env'

import ZhengfubutieBgBoxEc from '../components/bg-box-ec.vue'
import GuidelineButton from '../components/guideline-button.vue'

import { Confirm } from '@/utils/dialog'

const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images`
export default {
  components: {
    ZhengfubutieBgBoxEc,
    GuidelineButton
  },
  data() {
    return {
      customerPicture: `${imageOssPath}/pages-business/zhengfubutie/customer-picture.png?v=1`,
      customerInfo: {
        customerId: '',
        customerName: '',
        customerTel: ''
      },
      // 已选类目列表
      formList: [],
      // 选择拍付订单弹窗控制
      orderVisible: false,
      orderList: [],
      orderValue: '',
      // 拍付订单信息
      purchaseOrderInfo: {},
      // 补贴规则弹窗控制
      descVisible: false,
      // 补贴规则标题
      descTitle: '',
      // 补贴规则内容
      descContent: '',
      isSubmit: false,
      isFinishRead: false,
      readTimer: null,
      readCd: 5, // 打开对话框5秒
      isReachBottom: false, // 且滑动到底部，才可以提交
      formData: {
        customerName: '',
        customerTel: '',
        customerAddress: '',
        pictureList: []
      },
      auditForm: {},
      reasonVisible: false,
      isUpdate: false, // 是否是重新登记
      isNoPass: false, // 是否审核不通过
      reasonData: {},
      orderInfoDeatail: {},
      activityId: ''
    }
  },
  computed: {
    total() {
      return this.formList.reduce((prev, cur) => {
        if (cur.price && cur.num) {
          prev += +cur.price * cur.num
        }
        return +prev.toFixed(2)
      }, 0)
    },
    descDisabled() {
      return this.readCd > 0 || !this.isReachBottom || !this.isFinishRead
    },
    manualCatalogId() {
      const idMap = {
        UAT: '1099398088210997251',
        PRO: '1094326821829689350'
      }
      return idMap[env.nodeEnvType]
    }
  },
  mounted() {
    // 监听选择客户
    uni.$on('choose-customer', (rs) => {
      if (rs && rs.selectDataList && rs.selectDataList[0]) {
        const { customerId, customerName, customerTel, serviceId } = rs.selectDataList[0]
        this.customerInfo = {
          customerId,
          customerName,
          customerTel
        }
        this.getPurchaseOrderList(serviceId)
      }
    })
  },
  beforeDestroy() {
    // 注销监听
    uni.$off('choose-customer')
  },
  methods: {
    handlePath,
    getAmountThousands,
    formatDate,
    // 获取补贴协议说明
    async getDescContent() {
      // mcs目录：超级导购 - 协议与说明
      // 文章：2024年“以旧换新”活动的规范通知
      const _articleIds = {
        UAT: '1043943530005700608',
        PRO: '1045775877072642124'
      }
      const { status, data, message } = await this.$http(
        'business/selectArticleInfo',
        {
          id: _articleIds[env.nodeEnvType]
        },
        { hasToast: false }
      )
      if (!status) {
        this.$Toast(message || '补贴协议获取失败，请稍候重试')
        return
      }
      const detailContent = JSON.parse(data?.content || '{}')
      this.descTitle = data?.title || '2024年“以旧换新”活动的规范通知'
      this.descContent = detailContent?.richtextContent || ''
    },
    // 选择客户
    chooseCustomer(callback = 'choose-customer') {
      this.$jumpTo({
        // name: 'choose-customer',
        name: 'gb-ec-choose-customer',
        params: {
          autoBack: 'yes',
          callback
        }
      })
    },
    // 获取拍付订单列表
    async getPurchaseOrderList(serviceId) {
      const { status, data, message } = await this.$http('stateSubsidy/getPurchaseOrder', {
        serviceId
      })
      if (status) {
        // 国家补贴&状态为确认收货
        const list = data.filter((item) => {
          return item.orderStatus === '确认收货' && item.subsidyType
        })
        this.orderList = list
        if (list.length > 1) {
          this.orderVisible = true
          this.orderValue = list[0].id
        } else if (list.length === 1) {
          this.orderValue = list[0].id
          this.handleSelectOrder()
        } else {
          this.$Toast('暂无拍付订单')
        }
      } else {
        this.$Toast(message || '暂无拍付订单')
      }
    },
    clickOrder(item) {
      this.orderValue = item.id
    },
    // 选择拍付订单
    async handleSelectOrder() {
      this.orderVisible = false
      this.purchaseOrderInfo = this.orderList.find((item) => item.id === this.orderValue)
    },
    // 保存补贴记录
    async handleSubmit(invalidSubsidyOrder = false) {
      if (this.descDisabled && !this.isUpdate) {
        return
      }
      if (!this.customerInfo?.customerId) {
        this.$Toast('请选择客户')
        return
      }
      const { valid } = this.checkForm()
      if (!valid) {
        return
      }

      const params = {
        customerId: this.customerInfo.customerId,
        purchaseOrderId: this.orderValue,
        activityId: this.isUpdate ? this.orderInfoDeatail.activityId : this.activityId,
        ...this.formData
      }
      // 失效国补单
      invalidSubsidyOrder && (params.invalidSubsidyOrder = true)
      const { status, data, message, code } = await this.$http('stateSubsidy/saveEcommerce', params, {
        loading: '正在保存数据',
        hasToast: false
      })
      if (code === '400000') {
        Confirm({
          title: '温馨提示',
          content: message || '当前客户已存在待签约/已作废合同/已退款的国补单，是否失效原国补单，关联当前国补登记单？',
          confirmText: '确认',
          confirm: async () => {
            // 失效国补单
            this.handleSubmit(true)
          },
          cancel: () => {
            this.descVisible = false
          }
        })
        return
      }
      if (!status) {
        this.$Toast(message || '补贴协议获取失败，请稍候重试')
        return
      }
      this.descVisible = false
      this.$jumpTo({ name: 'gb-ec-share', params: { subsidyOrderId: data } })
    },
    // 表单校验
    checkForm() {
      this.$set(this.auditForm, 'customerName', !this.formData.customerName)
      this.$set(this.auditForm, 'customerTel', !isMobile(this.formData.customerTel))
      this.$set(this.auditForm, 'customerAddress', !this.formData.customerAddress)
      const result = {
        valid: !Object.values(this.auditForm).find((value) => value)
      }
      if (result.valid && (!this.formData.pictureList || !this.formData.pictureList.length)) {
        this.$Toast('请上传图片附件')
        result.valid = false
      }
      return result
    },
    // 获取重新登记补贴单详情
    async getSubsidyOrderInfo(subsidyOrderId) {
      if (!subsidyOrderId) {
        this.$Toast('补贴单ID异常')
        this.$back()
        return
      }
      const { status, data, message } = await this.$http(
        'stateSubsidy/getSubsidyOrderInfoEc',
        {
          id: subsidyOrderId
        },
        { loading: true }
      )

      if (!status) {
        this.$Toast(message || '补贴协议获取失败，请稍候重试')
        return
      }
      this.getCustomerInfo(data.customerId)
      this.orderInfoDeatail = data
      this.formData.customerName = data.customerName
      this.formData.customerTel = data.customerTel
      this.formData.customerAddress = data.customerAddress
      this.formData.pictureList = data.pictureList
      this.purchaseOrderInfo = data.purchaseOrderCo
      this.orderValue = data.purchaseOrderCo.id
      this.isNoPass = data.purchaseOrderStatusName === '总部审核不通过'
    },
    // 获取客户详情
    async getCustomerInfo(id) {
      const { status, data, message } = await this.$http('todoTask/selectCustomerInfo', { id, telEncrypt: false })
      if (!status) {
        this.$Toast(message || '获取客户信息失败')
      }
      this.customerInfo.customerId = data.id
      this.customerInfo.customerName = data.name
      this.customerInfo.customerTel = data.tel
    },
    async handlShowReason() {
      if (!this.reasonData.reason) {
        const { status, data, message } = await this.$http('stateSubsidy/getVerificationInfo', {
          id: this.purchaseOrderInfo.id
        })
        if (!status) {
          this.$Toast(message || '获取审核原因失败')
          return
        }
        this.reasonData = data
      }
      this.reasonVisible = true
    },
    // #region 弹窗阅读规则
    showDesc(isSubmit = false) {
      if (isSubmit) {
        if (!this.customerInfo?.customerId) {
          this.$Toast('请选择客户')
          return
        }
        const { valid } = this.checkForm()
        if (!valid) {
          return
        }
        if (this.isUpdate) {
          this.handleSubmit()
          return
        }
      }
      this.isSubmit = isSubmit
      this.descVisible = true
      this.readTimer = setInterval(() => {
        if (this.readCd > 0) {
          this.readCd--
        } else {
          this.clearTimer()
        }
      }, 1000)
    },
    clearTimer() {
      if (this.readTimer) {
        clearInterval(this.readTimer)
        this.readTimer = null
      }
    },
    closeDesc() {
      this.clearTimer()
      this.descVisible = false
    }
    // #endregion
  },
  onLoad(query) {
    if (query?.id) {
      this.isUpdate = true
      this.getSubsidyOrderInfo(query.id)
    }
    this.activityId = query?.activityId
    this.getDescContent()
  }
}
</script>
<style lang="scss" scoped>
.zhengfubutie-index {
  .ml-8 {
    margin-left: 8rpx;
  }
  .title-line {
    .icon {
      width: 36rpx;
      height: 36rpx;
      overflow: hidden;
    }
    .title {
      line-height: 50rpx;
      font-family: PingFangSC-SNaNpxibold;
      font-weight: 600;
      font-size: 36rpx;
      color: #333333;
      position: relative;
      .bg {
        content: '';
        display: block;
        width: 161rpx;
        height: 12rpx;
        background-image: linear-gradient(270deg, #ffffff 0%, #426bd6 100%);
        position: absolute;
        bottom: 0;
        left: 0;
      }
    }
  }
  .more {
    display: flex;
    align-items: center;
    .more-text {
      line-height: 40rpx;
      font-size: 28rpx;
      color: #4378ff;
      &.desc {
        color: #d1ab64;
      }
    }
  }
  .customer-box {
    margin-top: 24rpx;
    padding: 0 24rpx;
    line-height: 98rpx;
    background: #eff3ff;
    border: 1rpx solid #c9d8ff;
    border-radius: 12rpx;
    font-size: 32rpx;
    .info {
      color: #333333;
      max-width: 450rpx;
      &.placeholder {
        color: #999;
      }
    }
  }
  .content-empty {
    height: calc(100vh - 740rpx);
    min-height: 380rpx;
    font-size: 32rpx;
    color: #333;
  }
  .order-info {
    margin-top: 28rpx;
    color: #333;
    .title {
      margin-bottom: 24rpx;
      font-size: 32rpx;
      font-weight: 600;
    }
    .info-row {
      margin-bottom: 12rpx;
      font-size: 28rpx;
      .price {
        color: #ff853f;
      }
    }
    .shop-name-title {
      margin-top: 20rpx;
      margin-bottom: 18rpx;
      font-weight: 600;
      font-size: 24rpx;
    }
    .material-title {
      margin: 36rpx 0 16rpx;
      font-weight: 600;
      font-size: 28rpx;
      .no-pass {
        text-align: right;
        .check-reason {
          margin-top: 6rpx;
          color: #4378ff;
          font-size: 24rpx;
        }
      }
    }
    .tips {
      margin-bottom: 24rpx;
      line-height: 38rpx;
      font-size: 22rpx;
      color: #ff0000;
    }
    .input-row {
      margin-bottom: 16rpx;
      .star {
        margin-right: 10rpx;
        color: #ff0000;
      }
      .input-label {
        width: 220rpx;
        font-size: 28rpx;
      }
      .input {
        padding: 0 16rpx;
        width: 100%;
        height: 74rpx;
        line-height: 74rpx;
        box-sizing: border-box;
        color: #333;
        font-size: 28rpx;
        border: 1rpx solid #c0c0c0;
        border-radius: 8rpx;
        &.error {
          border-color: $u-type-error;
        }
      }
      /deep/ .placeholder-input {
        color: #999;
        font-size: 28rpx;
      }
    }
  }
  .zhengfubutie-footer {
    position: fixed;
    width: 100%;
    bottom: 0;
    box-shadow: 0px 2px 4px 0px #333;
    z-index: 9;
    .red {
      color: #ff630a;
    }
    .num {
      font-size: 42rpx;
    }
    .submit-btn {
      width: 276rpx;
      line-height: 88rpx;
      color: #fff;
      background: #4378ff;
      border-radius: 44rpx;

      font-size: 32rpx;
      text-align: center;
    }
  }
  .checked-icon {
    width: 28rpx;
    height: 28rpx;
    border: 1rpx solid #ddd;
    border-radius: 14rpx;
    &.checked {
      border-color: transparent;
    }
  }
  .order-popup {
    position: relative;
    background: #f4f6f7;
    border-radius: 24rpx;
    &__title {
      padding: 36rpx 0;
      font-size: 36rpx;
      color: #333;
      text-align: center;
    }
    .order-box {
      padding-bottom: 166rpx;
      height: 40vh;
      &__list {
        padding: 0 24rpx;
      }
      &__item {
        margin-bottom: 24rpx;
        padding: 36rpx 24rpx;
        font-size: 28rpx;
        color: #666;
        background: #fff;
        border-radius: 16rpx;
        &-content {
          margin-left: 18rpx;
          .order-num {
            color: #333;
            font-weight: bold;
          }
        }
      }
    }
    .submit-btn-box {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      padding: 36rpx 24rpx;
      background: #fff;
      .submit-btn {
        width: 100%;
        height: 94rpx;
        line-height: 94rpx;
        background: #4378ff;
        border-radius: 47rpx;
        font-size: 32rpx;
        color: #fff;
        text-align: center;
      }
    }
  }

  .no-pass-box {
    width: 100%;
    .no-pass-reason {
      padding: 24rpx;
    }
  }

  .desc-box {
    width: calc(100vw - 150rpx);
    padding: 40rpx 44rpx 34rpx;
    display: flex;
    flex-flow: column;
    background-image: linear-gradient(180deg, #d7e2ff 0%, #ffffff 15%, #ffffff 100%);
    border-radius: 16rpx;
    box-sizing: border-box;
    .title {
      line-height: 50rpx;
      font-family: PingFangSC-Medium;
      font-weight: 500;
      font-size: 36rpx;
      color: #333333;
      text-align: center;
      margin-bottom: 24rpx;
    }
    .desc-content {
      height: 600rpx;
    }
    .finish-read {
      margin: 0 -44rpx;
      padding: 0 44rpx;
      line-height: 90rpx;
      font-size: 24rpx;
      border-top: 1rpx solid #e9e9e9;
    }
    .submit-btn {
      line-height: 90rpx;
      color: #fff;
      background: #4378ff;
      border-radius: 45rpx;
      font-size: 32rpx;
      text-align: center;
      &.disabled {
        opacity: 0.5;
      }
    }
  }
}
</style>
