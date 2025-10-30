<template>
  <view>
    <view class="op-cooperate-item" v-if="item">
      <view class="right-subscript" v-if="item.companyId">
        <image mode="widthFix" style="width: 94rpx" :src="handlePath('/SPIAMP001/images/customer/company-subscript.png')"></image>
      </view>
      <!-- 失效标志 -->
      <view v-if="item.status === 'invalid'" class="invalid-tag">
        <sl-image-custom width="120rpx" mode="widthFix" :src="invalidImg" bgColor="transparent"></sl-image-custom>
      </view>
      <view class="message-tag" v-else @click="handleWechatMsgEnable">
        <u-icon v-if="showBell" name="bell-fill" size="22px" :color="item.wechatMsgEnable ? '#ff9800' : '#9e9e9e'"></u-icon>
      </view>
      <view class="cooperate-content op-flex-column" @click="jumpInfo(item)">
        <view class="cooperate-data">
          <view class="op-flex op-flex-between">
            <view class="customer-name op-nowrap op-flex op-flex-y-center" @longpress="$copyText(item.customerName, '客户姓名')">
              <view class="customer-name-text">{{ item.name }}</view>
              <view class="customer-phone op-flex op-flex-y-center" @click.stop="handlePhoneCall(item.tel)">
                <view class="customer-phone-icon op-flex-xy-center">
                  <u-icon name="phone-fill" color="#FFF" size="10"></u-icon>
                </view>
                <view class="customer-phone-text" @longpress="$copyText(item.tel, '客户手机号')">
                  {{ item.tel || '暂无手机号' }}
                </view>
                <sl-crm-tel-decrypt
                  v-if="item.status !== 'wait_customer_confirm'"
                  class="op-m-l-10"
                  :tel="item.tel"
                  :customerId="item.id"
                  type="broker"
                  @telDecrypt="
                    (tel) => {
                      $emit('telDecrypt', tel, index)
                    }
                  "
                ></sl-crm-tel-decrypt>
              </view>
            </view>
            <view class="customer-status op-flex-y-center" v-if="item.status && item.status !== 'invalid'">
              <view>{{ item.statusName }}</view>
            </view>
          </view>
          <view class="cooperate-describe op-flex op-flex-column op-p-t-20">
            <view class="op-flex-row op-flex-between">
              <view class="cooperate-describe-content op-flex-row margin-b-12" style="max-width: 80%">
                <u-icon name="map-fill" size="16" color="#CCCCCC"></u-icon>
                <text class="op-m-l-sm" v-if="item.regionName || item.address">
                  {{ (item.regionName && item.regionName.split('.').join('')) || '' }}{{ item.address || '' }}
                </text>
                <span v-else class="customer-address-text op-m-l-sm">暂无地址</span>
              </view>
              <view
                class="customer-reject-reason"
                v-if="item.status === 'rejected' && item.orgRejectReason"
                @click.stop="handleViewRejectReason"
              >
                查看原因
              </view>
            </view>

            <view class="cooperate-describe-content op-flex-column">
              <view class="op-flex-row margin-b-12">
                <view class="title">报备时间</view>
                <view class="op-m-l-base">{{ formatDate(item.reportDt, 'yyyy-MM-dd HH:mm:ss') || '暂无' }}</view>
              </view>
              <view class="op-flex op-flex-between margin-b-12">
                <view class="op-flex-row">
                  <view class="title">报备人</view>
                  <view class="op-m-l-base">{{ item.brokerName || '暂无' }}</view>
                  <view class="op-m-l-base" v-if="item.brokerTel">({{ item.brokerTel }})</view>
                </view>
              </view>
              <view v-if="item.companyId" class="op-flex-row margin-b-12">
                <view class="title">合作企业</view>
                <view class="op-m-l-base">{{ item.newCompanyName || item.brokerCompanyName || '暂无' }}</view>
              </view>
              <view class="op-flex-row margin-b-12">
                <view class="title">报备归属人</view>
                <template v-if="item.companyInviter">
                  <view class="op-m-l-base">{{ item.companyInviter.inviterName || '暂无' }}</view>
                  <view class="op-m-l-base" v-if="item.companyInviter.inviterDepartmentName">
                    ({{ item.companyInviter.inviterDepartmentName }})
                  </view>
                </template>
                <template v-else>
                  <view class="op-m-l-base">{{ item.brokerInviter.inviterName || '暂无' }}</view>
                  <view class="op-m-l-base" v-if="item.brokerInviter.inviterDepartmentName">
                    ({{ item.brokerInviter.inviterDepartmentName }})
                  </view>
                </template>
              </view>
            </view>
          </view>
        </view>
        <view v-if="footerMenuList.length && showFooter" class="cooperate-button op-flex-xy-center op-flex-between op-m-t-30">
          <view
            class="cooperate-button-item"
            :style="{ width: `calc(100% / ${footerMenuList.length} - 16rpx)` }"
            @click.stop="operate(bitem, item)"
            v-for="(bitem, bindex) in footerMenuList"
            :key="bindex"
          >
            {{ bitem.name }}
          </view>
        </view>
      </view>
    </view>
    <!-- 驳回原因详情弹窗 -->
    <u-popup
      :show="showRejectDetailPopup"
      mode="center"
      @close="closeRejectDetailPopup"
      round="12rpx"
      zIndex="999999"
      :safeAreaInsetBottom="false"
      :customStyle="{ width: '650rpx', 'max-height': '1000rpx' }"
    >
      <view class="dialog-content op-flex-column op-p-x-40 op-p-t-40">
        <view class="title op-flex-xy-center op-p-b-30">驳回原因</view>
        <view class="content">
          <view class="op-m-b-20 op-text-center">{{ item.orgRejectReason || '暂无' }}</view>
          <template v-if="item.rejectAttachmentList.length">
            <view class="op-p-b-sm">佐证信息</view>
            <view class="op-flex op-flex-wrap op-p-b-10">
              <sl-image-custom
                v-for="(img, idx) in item.rejectAttachmentList"
                :key="idx"
                width="180rpx"
                height="180rpx"
                mode="aspectFit"
                radius="8rpx"
                bgColor="#fff"
                :isPreview="true"
                :src="img.url ? img.url + '/' + img.ossKey : img.ossKey || img"
                :previewImages="item.rejectAttachmentList.map((i) => (i.url ? i.url + '/' + i.ossKey : i.ossKey || i))"
              ></sl-image-custom>
            </view>
          </template>
          <template v-if="item.rejectVoiceAttachments.length">
            <view class="op-p-b-sm op-m-t-10">语音备注</view>
            <view class="voice-list">
              <sl-recorder v-model="item.rejectVoiceAttachments" :multiple="true" text-color="#4378ff" :disabled="true"></sl-recorder>
            </view>
          </template>
        </view>
      </view>
      <view class="op-flex-xy-center op-p-lg footer-content">
        <view class="button confirm-button" @click="closeRejectDetailPopup">确认</view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import { DEFAULT_HEAD } from '@/utils/_var'
import { Confirm } from '@/utils/dialog'
import env from '@/utils/env'
import { formatDate, handlePath } from '@/utils/tools'
import { makePhoneCall } from '@/utils/uniapi'
import { mapActions, mapGetters } from 'vuex'
const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images`

export default {
  props: {
    // 当前信息
    item: {
      type: Object,
      default: null
    },
    index: {
      type: Number,
      default: 0
    },
    todoId: {
      type: String,
      default: ''
    },
    showBell: {
      type: Boolean,
      default: true
    },
    showFooter: {
      type: Boolean,
      default: true
    },
    btnPermission: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      defaultHead: DEFAULT_HEAD,
      showPopup: false,
      showBrandCategoryPopup: false,
      brandCategoryList: [],
      showLine: true,
      brandCategorySelectBefore: [],
      brandCategorySelect: [],
      checkedBrandCategory: [],
      buttonList: [
        {
          name: '查看',
          title: '查看',
          type: 'detail',
          permission: '',
          pageName: 'broker-customer-Info',
          params: {}
        },
        {
          name: '接收',
          title: '接收',
          type: 'confirm_receipt',
          permission: 'permission_broker_confirm_receipt',
          pageName: 'add-customer',
          params: {}
        },
        {
          name: '分配',
          title: '分配',
          type: 'allocation',
          permission: 'permission_broker_allocation',
          pageName: '',
          params: {}
        },
        {
          name: '编辑',
          title: '编辑',
          type: 'update',
          permission: 'permission_broker_update',
          pageName: '',
          params: {}
        },
        {
          name: '建档',
          title: '建档',
          type: 'filing',
          permission: 'permission_broker_filing',
          pageName: '',
          params: {}
        },
        {
          name: '待确认佣金',
          title: '待确认佣金',
          type: 'confirm_Commission',
          permission: 'permission_broker_confirm_commission',
          pageName: 'broker-customer-Info',
          params: {}
        },
        {
          name: '驳回',
          title: '驳回',
          type: 'reject',
          permission: '',
          pageName: '',
          params: {}
        }
      ],
      // 失效图标
      invalidImg: `${imageOssPath}/pages-business/zhengfubutie/invalid.png`,
      showRejectDetailPopup: false,
      innerAudio: null
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    rejectImages() {
      const arr = this.item?.rejectAttachmentList || this.item?.orgRejectAttachmentList || []
      return Array.isArray(arr) ? arr : []
    },
    rejectVoices() {
      const arr = this.item?.rejectVoiceAttachments || this.item?.orgRejectVoiceAttachments || []
      return Array.isArray(arr) ? arr : []
    },
    footerMenuList() {
      // 状态到按钮类型的映射配置
      const statusToButtons = {
        wait_confirm: ['detail', 'confirm_receipt', 'reject'],
        rejected: ['detail', 'update'],
        reported_order: ['detail', 'update', 'allocation', 'filing', 'confirm_Commission'],
        signed_contract: ['detail', 'update', 'confirm_Commission'],
        have_production_order: ['detail', 'update', 'confirm_Commission'],
        installed: ['detail', 'update', 'confirm_Commission'],
        invalid: ['detail']
      }

      // 获取当前状态对应的按钮列表，如果没有匹配则使用默认值
      let list = statusToButtons[this.item.status] || ['detail']

      // 根据waitConfirmEnable过滤confirm_Commission按钮
      if (!this.item.waitConfirmEnable) {
        list = list.filter((e) => e !== 'confirm_Commission')
      }
      // 已建档过滤掉建档按钮
      if (this.item.crmCustomerId) {
        list = list.filter((e) => e !== 'filing')
      }
      // A）当被分配人不为空且不是当前登录人时，隐藏分配按钮；
      // B）当客户建档时，隐藏分配按钮。
      if ((this.item.allocateId && this.item.allocateId !== this.userInfo?.id) || this.item.crmCreateDt) {
        list = list.filter((e) => e !== 'allocation')
      }

      let filterList = this.buttonList.filter((e) => list.includes(e.type))

      // 根据权限过滤按钮
      const btnPermission = this.btnPermission.map((e) => e.permission)
      filterList = filterList.filter((e) => !e.permission || btnPermission.includes(e.permission))
      return filterList
    }
  },

  async mounted() {},
  methods: {
    ...mapActions(['getListMenuByAccount']),
    formatDate: formatDate,
    handlePath,
    handlePhoneCall(mobile) {
      makePhoneCall(mobile)
    },

    async handleWechatMsgEnable() {
      if (!this.showBell) {
        return
      }
      const { status } = await this.$http('broker/handlewechatMsgToggle', {
        customerId: this.item.id,
        wechatMsgEnable: !this.item.wechatMsgEnable,
        clientType: 'market'
      })
      if (status) {
        this.$emit('wechatMsgToggle')
        const tips = this.item.wechatMsgEnable ? '已关闭该客户小程序通知提醒。' : '已开启该客户小程序通知提醒。'
        Confirm({
          title: '提示',
          content: tips,
          confirmText: '确定',
          showCancel: false,
          confirm: () => {}
        })
      }
    },

    async jumpInfo(item) {
      if (!this.showFooter) {
        return
      }
      // 跳转到客户详情
      this.$jumpTo({
        name: 'broker-customer-Info',
        params: {
          bringOrderId: this.item.id,
          brokerId: this.item.brokerId
        }
      })
    },

    // 操作
    async operate(bitem) {
      // // （查看/接收/分配/建档/驳回）点击时触发
      if (['detail', 'confirm_receipt', 'allocation', 'filing', 'reject'].includes(bitem.type)) {
        // 触发订阅
        uni.requestSubscribeMessage({
          tmplIds: ['LKDgqFatD0z8aZUi1X7sk9C64QSbeXKbSvsMS7R8GBU']
        })
      }
      const params = {
        companyId: this.item.companyId,
        bringOrderId: this.item.id,
        brokerId: this.item.brokerId
      }
      if (bitem.type === 'confirm_receipt') {
        this.$emit('showPopup', { ...this.item, bringOrderId: this.item.id, tel: this.item.tel })
        return
      } else if (bitem.type === 'allocation') {
        const params = {
          positionType: '',
          callBack: 'BRING_ORDER_ITEM_ALLOCATION_CALLBACK',
          title: '选择人员'
        }
        this.$jumpTo({ name: 'choose-member', params })
        uni.$once('BRING_ORDER_ITEM_ALLOCATION_CALLBACK', this.handleAssignedCustomer)
      } else if (bitem.type === 'filing') {
        this.$emit('showBrandCategoryPopup', { bringOrderId: this.item.id, tel: this.item.tel })
      } else if (bitem.type === 'reject') {
        Confirm({
          title: '温馨提示',
          content: '确认驳回（不接收）该报备客户？',
          confirmText: '确认',
          confirm: async (e) => {
            this.$emit('rejectCustomer', { customerId: this.item.id, todoId: this.todoId })
          }
        })
        return
      } else if (bitem.type === 'confirm_Commission') {
        // 跳转到客户详情-结算信息-待确认列表
        params.currentStatusIndex = '1'
      } else if (bitem.type === 'update') {
        // 跳转到客户报备页编辑
        const params = {
          id: this.item.id,
          type: 'customer'
        }
        this.$jumpTo({ name: 'broker-customer-report', params })
      }
      this.$jumpTo({
        name: bitem.pageName,
        params: params
      })
    },
    // 查看驳回原因（含佐证图与语音）
    handleViewRejectReason() {
      this.showRejectDetailPopup = true
    },
    closeRejectDetailPopup() {
      this.showRejectDetailPopup = false
      this.stopVoice()
    },
    resolveVoiceSrc(voice) {
      if (!voice) {
        return ''
      }
      if (typeof voice === 'string') {
        return voice
      }
      if (voice.url && voice.ossKey) {
        return `${voice.url}/${voice.ossKey}`
      }
      return voice.ossKey || ''
    },
    formatVoiceLabel(voice, idx) {
      const duration = voice?.duration || voice?.second || ''
      return `语音${idx + 1}${duration ? `（${duration}s）` : ''}`
    },
    ensureAudio() {
      if (!this.innerAudio) {
        // #ifdef H5
        this.innerAudio = new Audio()
        // #endif
        // #ifndef H5
        this.innerAudio = uni.createInnerAudioContext()
        // #endif
      }
      return this.innerAudio
    },
    playVoice(voice) {
      const src = this.resolveVoiceSrc(voice)
      if (!src) {
        return
      }
      const audio = this.ensureAudio()
      // #ifdef H5
      audio.src = src
      audio.play()
      // #endif
      // #ifndef H5
      audio.src = src
      audio.autoplay = true
      // #endif
    },
    stopVoice() {
      if (!this.innerAudio) {
        return
      }
      // #ifdef H5
      this.innerAudio.pause()
      // #endif
      // #ifndef H5
      this.innerAudio.stop()
      // #endif
    },
    // 分配
    async handleAssignedCustomer(e) {
      const assignedMember = e.length ? e[0] : {}
      const { status, message } = await this.$http('broker/allocateOrderCustomer', {
        customerId: this.item.id,
        allocateId: assignedMember.id
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.$Toast('分配成功')
      this.$emit('change')
    }
  }
}
</script>
<style lang="scss" scoped>
.op-cooperate-item {
  border-radius: 16rpx;
  background: #ffffff;
  overflow: hidden;
  position: relative;
  .right-subscript {
    position: absolute;
    top: 0;
    right: 0;
  }
  .invalid-tag {
    position: absolute;
    top: 0;
    right: 0;
  }

  .message-tag {
    position: absolute;
    top: 144rpx;
    right: 12px;
  }

  .margin-b-12 {
    margin-bottom: 12rpx;
  }

  .cooperate-content {
    padding: 24rpx;
    .cooperate-head {
      padding: 20rpx 0;
      .address-text {
        font-weight: 400;
        font-size: 24rpx;
        color: #666666;
      }
    }
    .cooperate-data {
      flex: 1;
      .customer-name {
        font-size: 36rpx;
        font-weight: 600;
        max-width: 500rpx;
        padding-right: 30rpx;
        color: #333;
        line-height: 1.5;
        position: relative;
        z-index: 1;
        &::after {
          content: '';
          position: absolute;
          width: 102rpx;
          height: 22rpx;
          background: linear-gradient(90deg, #d0ddff 0%, #ffffff 100%);
          border-radius: 11px;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: -1;
        }
        .customer-name-text {
          max-width: 200rpx;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }
      .customer-phone {
        padding-left: 24rpx;
        z-index: 1;
        &-icon {
          width: 30rpx;
          height: 30rpx;
          background-color: #06c285;
          border-radius: 30rpx;
          transform: rotateY(180deg);
          margin-right: 12rpx;
        }
        &-text {
          font-size: 28rpx;
          font-weight: 600;
          color: #333333;
        }
      }
      .cooperate-describe {
        .cooperate-describe-content {
          font-weight: 400;
          font-size: 24rpx;
          color: #666666;
          margin-bottom: 12rpx;
        }

        .customer-address-text {
          font-weight: 400;
          font-size: 24rpx;
          color: #666666;
        }
        .customer-reject-reason {
          font-weight: 400;
          font-size: 24rpx;
          color: #4378ff;
          line-height: 37rpx;
        }
      }
      .customer-status {
        font-weight: 400;
        font-size: 28rpx;
        color: #4367ff;
        letter-spacing: 0;
        text-align: center;
      }
    }
  }
}

.cooperate-button {
  height: 64rpx;
  color: #4367ff;
  font-size: 26rpx;
  font-weight: 400;
  margin-top: 12rpx;
  .cooperate-button-item {
    width: calc(100% / 3 - 16rpx);
    text-align: center;
    line-height: 64rpx;
    border: 1rpx solid #e5f0fd;
    background-color: #f6faff;
    border-radius: 32rpx;
  }
  .disabled {
    color: #96a7b5;
  }
}
.dialog-content {
  width: 545rpx;
  font-size: 28rpx;
  color: #666666;
  .title {
    text-align: center;
    font-size: 36rpx;
    color: #333333;
    font-weight: bold;
    padding-bottom: 48rpx;
  }
}
.dialog-content-brand {
  width: 610rpx;
  max-height: 1000px;
  box-sizing: border-box;
  overflow: auto;

  .title {
    text-align: center;
    font-size: 36rpx;
    color: #333333;
    font-weight: bold;
    padding-bottom: 48rpx;
  }
  .content {
    text-align: center;
    font-size: 32rpx;
    .tag {
      display: inline-block;
      margin: 0 16rpx 10rpx 0;
      padding: 10rpx 18rpx;
      font-size: 28rpx;
      font-weight: 400;
      color: #787b82;
      border-radius: 4rpx;
      background: #eceff5;
      &.disabled {
        opacity: 0.5;
      }
    }
    .active {
      background: $u-primary;
      color: #fff;
    }
  }
}
.footer-content {
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  .button {
    height: 60rpx;
    line-height: 60rpx;
    text-align: center;
    font-size: 30rpx;
    font-weight: 400;
    flex: 1;
  }
  .confirm-button {
    border-radius: 40rpx;
    background: #3278ff;
    color: #fff;
    border: 1rpx solid #3278ff;
  }
}
</style>
