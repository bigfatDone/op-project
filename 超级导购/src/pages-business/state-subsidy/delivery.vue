<template>
  <view class="safe-padding-bottom">
    <view class="op-p-lg">
      <VerifyUploadRequireTips v-if="['106', '108'].includes(activityInfo.id)" />
      <DetailBusinessBox
        ref="DetailBusinessBoxRef"
        :activityInfo="activityInfo"
        :subsidyOrderInfo="subsidyOrderInfo"
        :activityColor="activityColor"
        :categoryDetail="true"
        :snEdit="true"
        @changeItemListAttr="changeItemListAttr"
      >
        <template #businessModule>
          <!-- 送货信息 -->
          <view class="cell-group op-m-t-lg">
            <view class="cell-group__title op-m-b-lg">送货信息</view>
            <view class="cell-group__info op-m-t-lg op-flex op-flex-between" @click="handleSelectDateTime('deliverDate')">
              <view class="op-required-after">送货日期</view>
              <view class="op-flex-xy-center">
                <view v-if="deliverDate">{{ formatDate(deliverDate, 'yyyy/MM/dd') || '' }}</view>
                <view v-else style="color: red">请选择送货日期</view>
                <view class="op-m-l-base">
                  <sl-icon name="icon-xiangyoujiantou1" color="#666" size="22rpx"></sl-icon>
                </view>
              </view>
            </view>
            <view class="cell-group__info op-m-t-lg op-flex op-flex-between" @click="handleSelectDateTime('installDate')">
              <view class="op-required-after">安装日期</view>
              <view class="op-flex-xy-center">
                <view v-if="installDate">{{ formatDate(installDate, 'yyyy/MM/dd') || '' }}</view>
                <view v-else style="color: red">请选择安装日期</view>
                <view class="op-m-l-base">
                  <sl-icon name="icon-xiangyoujiantou1" color="#666" size="24rpx"></sl-icon>
                </view>
              </view>
            </view>
          </view>
        </template>
      </DetailBusinessBox>
    </view>

    <view>
      <!-- 底部操作区占位 -->
      <view class="safe-padding-bottom" style="width: 100%; height: 136rpx"></view>

      <!-- 底部操作区 -->
      <view class="state-subsidy-footer safe-padding-bottom op-bg-fff">
        <view class="op-p-lg op-flex-xy-center">
          <view class="submit-btn op-flex-1" :style="{ backgroundColor: activityColor }" @click="handleSubmit">
            {{ !submitDisabled || isReSign ? '确认提交' : '分享给客户' }}
          </view>
        </view>
      </view>
    </view>

    <!-- 量尺日期 -->
    <u-datetime-picker
      v-if="showDatetimePicker"
      :show="showDatetimePicker"
      :value="dateTimeValue"
      :closeOnClickOverlay="true"
      @close="showDatetimePicker = false"
      @cancel="showDatetimePicker = false"
      @confirm="dateTimeConfirm"
      mode="date"
    ></u-datetime-picker>
    <!--  确认手机号姓名实名弹窗、修改手机号弹窗  -->
    <ConfirmIdentityWithPhoneModel ref="confirmIdentityWithPhoneModelRef" />
    <!-- 2025年湖北家装国补、第3轮专项补贴 确认手机号姓名实名弹窗、修改手机号弹窗 -->
    <ConfirmIdentityWithPhoneNameModel ref="confirmIdentityWithPhoneNameModelRef" />
  </view>
</template>
<script>
import { formatDate } from '@/utils/tools'
import { stateSubsidyShare, getSubsidyOrderSnList } from '@/pages-business/static/stateSubsidy'
import { Modal } from '@/utils/dialog'

import DetailBusinessBox from './components/detail-business-box.vue'
import ConfirmIdentityWithPhoneModel from './components/confirm-identity-with-phone-model.vue'
import VerifyUploadRequireTips from '@/pages-business/state-subsidy/components/verify-upload-require-tips.vue'
import ConfirmIdentityWithPhoneNameModel from '@/pages-business/state-subsidy/components/confirm-identity-with-phone-name-model.vue'
export default {
  components: {
    ConfirmIdentityWithPhoneNameModel,
    VerifyUploadRequireTips,
    ConfirmIdentityWithPhoneModel,
    DetailBusinessBox
  },
  data() {
    return {
      // 活动ID
      activityId: '',
      isReSign: false,
      // 补贴活动详情
      activityInfo: {},
      // 当前活动配置的规格，第一条存在则都存在
      activitySpecFormat: false,
      // 活动主题颜色
      activityColor: '#4378FF',
      // 补贴单ID
      subsidyOrderId: '',
      // 补贴单详情
      subsidyOrderInfo: {},
      // 商品明细SN码列表
      itemSnList: [],
      // 当前选择日期时间key
      selectedDateTimeKey: '',
      // 选择日期时间控制
      showDatetimePicker: false,
      // 当前选择日期时间val
      dateTimeValue: new Date().getTime(),
      // 送货日期
      deliverDate: '',
      // 安装日期
      installDate: ''
    }
  },
  computed: {
    submitDisabled() {
      const { deliveryOrderId, deliveryOrderSignStatus } = this.subsidyOrderInfo?.deliveryCo || {}
      // 送货单ID存在 && 送货单签约状态为签约中、已签约则不可再次提交
      // 收货单签约状态(deliveryOrderSignStatus):
      // sign_todo:签约中、sign_success:已签约、sign_invalid:已作废、sign_rejected:已拒签、sign_cancel:已取消
      return deliveryOrderId && ['sign_todo', 'sign_success'].includes(deliveryOrderSignStatus)
    }
  },
  methods: {
    formatDate,
    // 获取国补活动详细信息
    async getSubsidyActivityInfo(activityId) {
      if (!activityId) {
        return
      }
      const { status, message, data } = await this.$http(
        'stateSubsidy/getSubsidyActivityInfo',
        { id: activityId },
        {
          loading: '正在加载活动详情',
          hasToast: false
        }
      )
      if (!status) {
        this.$Toast(message || '类目字典获取失败')
        return
      }
      this.activityInfo = data
      const categoryList = data?.categoryList || []
      this.activitySpecFormat = !!categoryList[0]?.specFormat
      // 主题颜色
      this.activityColor = data?.activityColor || '#4378FF'
    },
    // 获取补贴单详情
    async getSubsidyOrderInfo() {
      if (!this.subsidyOrderId) {
        this.$Toast('补贴单ID异常')
        this.$back()
        return
      }
      const { status, data, message } = await this.$http(
        'stateSubsidy/getSubsidyOrderInfo',
        {
          id: this.subsidyOrderId
        },
        { loading: true }
      )

      if (!status) {
        this.$Toast(message || '补贴协议获取失败，请稍候重试')
        return
      }

      this.subsidyOrderInfo = data
      // 获取补贴单SN码
      this.subsidyOrderInfo.itemList = getSubsidyOrderSnList(this.subsidyOrderInfo?.itemList)
    },
    // 属性全都为空，表示为true；如果属性全都有值，也表示为true；否则为false
    checkObjectAttrs(obj, properties = []) {
      // 检查是否所有属性都有值
      const allFilled = properties.every((prop) => !!obj[prop])
      return allFilled
    },
    // 确认提交
    handleSubmit() {
      if (this.submitDisabled && !this.isReSign) {
        stateSubsidyShare({ subsidyOrderId: this.subsidyOrderId, activityId: this.activityId, shareTitle: '产品送货单确认' })
        return
      }
      const params = {
        subsidyOrderId: this.subsidyOrderId,
        deliverDate: this.deliverDate,
        installDate: this.installDate,
        redirectUrl: 'https://ai.oppein.com/terminal-web/#/pages/common/webview-back/index'
      }
      // 获取不包含时分秒的日期时间戳
      const getDate = (time) => {
        if (!time) {
          return 0
        }
        // 不包含时分秒的日期
        const day = new Date(time).toLocaleDateString()
        // 将不包含时分秒的日期转成时间戳
        return new Date(`${day} 00:00:00`).getTime()
      }
      const deliverDate = getDate(this.deliverDate)
      const installDate = getDate(this.installDate)
      const payDt = getDate(this.subsidyOrderInfo?.payDt)
      if (!deliverDate) {
        this.$Toast('请选择送货日期')
        return
      }
      if (deliverDate < payDt) {
        this.$Toast('送货日期不能早于订单支付日期')
        return
      }
      if (!installDate) {
        this.$Toast('请选择安装日期')
        return
      }
      if (installDate < deliverDate) {
        this.$Toast('安装日期不能早于送货日期')
        return
      }

      // 111、105家电补贴校验SN码必填
      if (['111', '105'].includes(this.activityId)) {
        // 主动获取子组件SN码数据
        this.itemSnList = (this.$refs.DetailBusinessBoxRef && this.$refs.DetailBusinessBoxRef.getSnList()) || []
        // 校验SN必填
        let isResult = true
        if (this.itemSnList && this.itemSnList.length) {
          this.itemSnList.forEach((item) => {
            if (!item.sn) {
              isResult = false
            }
          })
        }
        if (!isResult) {
          this.$Toast('请填写SN码')
          return
        }
      }

      params.itemSnList = this.itemSnList

      // 有规格的活动校验
      if (this.activitySpecFormat && ['107', '109'].includes(this.activityId)) {
        const {
          status: specStatus,
          message: specMessage,
          itemList
        } = this.subsidyOrderInfo.itemList.reduce(
          (prev, next) => {
            // 有规格的活动校验
            if (!this.checkObjectAttrs(next, ['width', 'length', 'height'])) {
              prev.status = false
              prev.message = '规格尺寸必须输入'
            }
            prev.itemList.push({
              id: next.id,
              length: next.length,
              width: next.width,
              height: next.height,
              category: next.category
            })
            return prev
          },
          {
            itemList: [],
            status: true,
            message: ''
          }
        )
        if (!specStatus) {
          this.$Toast(specMessage)
          return
        }

        params.itemList = itemList
      }
      // deliveryOrderSave
      const deliveryOrderSave = async () => {
        // 点击【是的，确认签约】按钮后，提交送货单
        const { status } = await this.$http('stateSubsidy/deliveryOrderSave', params, { loading: true })
        if (!status) {
          return
        }
        this.$Toast('提交成功')
        await stateSubsidyShare({
          subsidyOrderId: this.subsidyOrderId,
          activityId: this.activityId,
          businessType: 'delivery',
          shareTitle: '产品送货单确认'
        })
        this.getSubsidyOrderInfo()
      }
      Modal({
        title: '送货单确认',
        content: '注意：一个订单只能填写一次送货单，确认提交以后不能再次提交！',
        confirm: async () => {
          // 2025年湖北家装国补、第3轮专项补贴
          if (['106', '108'].includes(this.subsidyOrderInfo.activityId)) {
            // 修改名字、手机号
            this.$refs.confirmIdentityWithPhoneNameModelRef.showModal(this.subsidyOrderInfo, [deliveryOrderSave, () => {}])
          } else {
            this.$refs.confirmIdentityWithPhoneModelRef.showModal(this.subsidyOrderId, [deliveryOrderSave, () => {}])
          }
        },
        cancel: () => {
          this.$Toast('操作已取消')
        }
      })
    },
    // 触发选择日期选择器的业务类型
    handleSelectDateTime(type) {
      this.selectedDateTimeKey = type
      if (this[type]) {
        this.dateTimeValue = this[type]
      }
      this.showDatetimePicker = true
    },
    // 选择日期时间
    dateTimeConfirm({ value }) {
      this[this.selectedDateTimeKey] = value
      this.showDatetimePicker = false
    },
    // 变更类目itemList下的属性
    changeItemListAttr(index, keyName, value) {
      this.subsidyOrderInfo.itemList[index][keyName] = value
    }
  },
  onLoad({ subsidyOrderId, activityId, title }) {
    this.subsidyOrderId = subsidyOrderId
    this.activityId = activityId
    this.isReSign = title === '重签送货单'
    this.getSubsidyActivityInfo(activityId)
    this.getSubsidyOrderInfo()
  }
}
</script>
<style lang="scss" scoped>
@import '@/pages-business/state-subsidy/scss/state-subsidy.scss';
.state-subsidy-footer {
  position: fixed;
  width: 100%;
  bottom: 0;
  box-shadow: 0px 2px 4px 0px #333;
  z-index: 9;
  .submit-btn {
    line-height: 88rpx;
    color: #fff;
    background: #4378ff;
    border-radius: 44rpx;
    font-size: 32rpx;
    text-align: center;
  }
}
</style>
