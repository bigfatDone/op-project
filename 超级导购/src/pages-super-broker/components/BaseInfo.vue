<template>
  <view class="info-card-panel op-p-lg" v-if="detail">
    <view class="info-card op-flex op-flex-column">
      <view class="customer-info op-flex-y-center op-flex-between op-p-b-base">
        <view class="customer-name op-nowrap op-flex op-flex-y-center op-flex-1" @longpress="$copyText(detail.name, '客户姓名')">
          <view class="customer-name-text op-nowrap">{{ detail.name || '客户姓名' }}</view>
          <view class="customer-phone op-flex op-flex-y-center" @click.stop="handlePhoneCall(detail.tel)">
            <view class="customer-phone-icon op-flex-xy-center">
              <u-icon name="phone-fill" color="#FFF" size="10"></u-icon>
            </view>
            <view class="customer-phone-text" @longpress="$copyText(detail.tel, '客户手机号')">
              {{ detail.tel || '暂无手机号' }}
            </view>
            <sl-crm-tel-decrypt
              v-if="detail.status !== 'wait_customer_confirm'"
              class="op-m-l-10"
              :tel="detail.tel"
              :customerId="detail.id"
              type="broker"
              @telDecrypt="
                (tel) => {
                  $emit('telDecrypt', tel)
                }
              "
            ></sl-crm-tel-decrypt>
          </view>
        </view>
        <view class="customer-status op-flex-y-center">
          <view>{{ detail.statusName }}</view>
        </view>
      </view>
      <view class="customer-address op-flex op-flex-y-center">
        <u-icon name="map-fill" size="24rpx" color="#CCCCCC"></u-icon>
        <text class="customer-address-text op-m-l-sm" v-if="detail.regionName || detail.address">
          {{ (detail.regionName && detail.regionName.split('.').join('')) || '' }}{{ detail.address || '' }}
        </text>
        <span v-else class="customer-address-text op-m-l-sm">暂无地址</span>
      </view>
      <view class="customer-describe op-flex op-flex-column op-p-t-20">
        <view class="op-flex">
          <view class="customer-describe-content op-flex">
            <view class="title">报备时间</view>
            <view class="op-m-l-base" @click="handleValueClick(formatDate(detail.reportDt, 'yyyy-MM-dd'))">
              {{ formatDate(detail.reportDt, 'yyyy-MM-dd') || '暂无' }}
            </view>
          </view>
          <view class="customer-describe-content op-flex">
            <view class="title">报备人</view>
            <view
              class="op-m-l-base op-nowrap"
              @click="handleValueClick(`${detail.creator}${detail.channelModeName ? `(${detail.channelModeName}渠道)` : ''}`)"
            >
              {{ detail.creator || '暂无' }}{{ detail.channelModeName ? `(${detail.channelModeName}渠道)` : '' }}
            </view>
          </view>
        </view>
        <view class="op-flex">
          <view class="customer-describe-content op-flex">
            <view class="title">归属导购</view>
            <view class="op-m-l-base op-nowrap" @click="handleValueClick(detail.salesman)">
              {{ detail.salesman || '暂无' }}
            </view>
          </view>
          <view class="customer-describe-content op-flex">
            <view class="title">导购电话</view>
            <view class="op-m-l-base op-nowrap" @click="handleValueClick(detail.salesmanTel)">
              {{ detail.salesmanTel || '暂无' }}
            </view>
          </view>
        </view>
        <!-- <view v-if="detail.brokerCompanyName" class="op-flex">
          <view class="customer-describe-content op-flex">
            <view class="title">报备人归属企业</view>
            <view class="op-m-l-base op-nowrap" @click="handleValueClick(detail.brokerCompanyName)">
              {{ detail.brokerCompanyName || '暂无' }}
            </view>
          </view>
        </view> -->
        <view v-if="isExpanded">
          <view class="op-flex op-flex-wrap">
            <view
              class="customer-describe-content op-flex"
              :class="{ 'full-width': item.label === '第三方推荐人' }"
              v-for="(item, index) in fieldsShowList"
              :key="index"
            >
              <view class="title">{{ item.label }}</view>
              <view
                class="op-m-l-base"
                :class="{
                  'describe-value': item.label !== '第三方推荐人',
                  'op-nowrap': item.label !== '第三方推荐人'
                }"
                @click="handleValueClick(getFieldValue(item))"
              >
                {{ getFieldValue(item) }}
              </view>
            </view>
          </view>
          <view class="op-flex">
            <view class="customer-describe-content op-flex">
              <view class="title">归属商场</view>
              <view class="op-m-l-base op-nowrap" @click="handleValueClick(detail.orgName)">
                {{ detail.orgName || '暂无' }}
              </view>
            </view>
            <view class="customer-describe-content op-flex">
              <view class="title">邀约人</view>
              <view v-if="detail.companyInviter" class="op-m-l-base op-nowrap" @click="handleValueClick(detail.companyInviter.inviterName)">
                {{ detail.companyInviter.inviterName || '暂无' }}
              </view>
              <view v-else class="op-m-l-base op-nowrap" @click="handleValueClick(detail.brokerInviter.inviterName)">
                {{ detail.brokerInviter.inviterName || '暂无' }}
              </view>
            </view>
          </view>
          <view v-if="detail.remark" class="op-flex">
            <view class="customer-describe-content full-width op-flex">
              <view class="title">备注</view>
              <view class="op-m-l-base op-flex-1">
                {{ detail.remark }}
              </view>
            </view>
          </view>
          <view v-if="detail.invoiceAttachmentList && detail.invoiceAttachmentList.length" class="op-flex">
            <view class="customer-describe-content full-width op-flex op-flex-items-center">
              <view class="title">语音备注</view>
              <view class="op-m-l-base op-flex-1">
                <sl-recorder ref="Recorder" :multiple="true" v-model="detail.invoiceAttachmentList" :disabled="true"></sl-recorder>
              </view>
            </view>
          </view>
          <view v-if="detail.attachmentList && detail.attachmentList.length" class="op-flex">
            <view class="customer-describe-content full-width">
              <view class="title">附件</view>
              <view class="op-m-y-base">
                <sl-upload v-model="detail.attachmentList" disabled :deletable="false" :width="75" :height="75"></sl-upload>
              </view>
            </view>
          </view>
          <view v-if="detail.crmCustomerId" class="service-no op-flex-y-center op-flex-between op-p-b-base">
            <view class="label">建档服务号</view>
            <view class="service-no-content op-m-l-base op-flex op-flex-1 op-flex-between" @click="handleServiceNoClick">
              <view>
                <text>{{ detail.crmServiceNo }}</text>
              </view>
              <text class="link-text">点击查看</text>
            </view>
          </view>
        </view>
        <view class="op-flex op-flex-end">
          <view class="customer-btn" @click="handleInvalid" v-if="detail.status !== 'invalid' && isShowInvalidBtn">失效</view>
          <view class="customer-btn" @click="handleDelete" v-if="isShowDeleteBtn">删除</view>
        </view>
        <view class="expand-btn op-flex-x-center op-flex-items-baseline" @click="toggleExpand">
          <text class="op-m-r-10">{{ isExpanded ? '收起' : '查看更多' }}</text>
          <u-icon :name="isExpanded ? 'arrow-up' : 'arrow-down'" size="24rpx" color="#999999"></u-icon>
        </view>
      </view>
    </view>
    <u-popup :show="showPopup" mode="center" :round="10" @close="showPopup = false" :safeAreaInsetBottom="false">
      <view class="popup-content">
        <view class="popup-title">温馨提示</view>
        <view class="popup-tips">当前功能用于测试的中介数据删除，删除数据将无法查询</view>
        <view class="tips-red popup-tips">请谨慎操作！！！</view>
        <view>
          <u-form :model="params" :labelStyle="{ fontSize: '28rpx' }" labelPosition="top">
            <u-form-item label="删除说明" required labelWidth="200rpx">
              <u-textarea v-model="params.remark" placeholder="请输入内容" height="100"></u-textarea>
            </u-form-item>
          </u-form>
        </view>
        <view class="footer-button">
          <view class="button-item" @click="showPopup = false">取消</view>
          <view class="button-item primary-btn" @click="handleSave">确认</view>
        </view>
      </view>
    </u-popup>
  </view>
</template>
<script>
import { formatDate } from '@/utils/tools'
import { makePhoneCall } from '@/utils/uniapi'
import { Alert, Confirm } from '@/utils/dialog'
import { mapActions } from 'vuex'

export default {
  props: {
    detail: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      isShowOperateLog: false,
      isExpanded: false,
      dicObj: {
        ROOT_MTDS_home_attr: [],
        ROOT_MTDS_purchase_attr: []
      },
      showPopup: false,
      params: {
        remark: ''
      },
      isShowDeleteBtn: false,
      isShowInvalidBtn: false
    }
  },
  computed: {
    fieldsShowList() {
      if (this.detail.fieldsShow) {
        return JSON.parse(this.detail.fieldsShow).filter((item) => {
          return item.value !== 'invoiceAttachmentList' && item.value !== 'remark'
        })
      } else {
        return []
      }
    }
  },

  created() {
    this.getDict()
    this.getPermission()
  },

  methods: {
    ...mapActions(['selectDictMapByCon']),
    formatDate: formatDate,
    handlePhoneCall(mobile) {
      makePhoneCall(mobile)
    },
    handleOperateToggle() {
      this.isShowOperateLog = !this.isShowOperateLog
    },
    toggleExpand() {
      this.isExpanded = !this.isExpanded
    },
    handleServiceNoClick() {
      this.$jumpTo({
        name: 'customer-info',
        params: {
          customerId: this.detail.crmCustomerId,
          serviceId: this.detail.crmServiceId,
          serviceType: 'self'
        }
      })
    },
    handleValueClick(value) {
      if (!value || value === '暂无') {
        return
      }
      Alert(value)
    },

    // 获取字典数据
    async getDict() {
      const dictTypeList = Object.keys(this.dicObj)
      const resData = await this.selectDictMapByCon({
        dictTypeList,
        restart: true // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
      })
      dictTypeList.forEach((item) => {
        this.dicObj[item] = resData[item]
      })
    },
    getPickDictLabel(dictKey, value) {
      const dictList = this.dicObj[dictKey]
      const targetItem = dictList.find((item) => item.value === value)
      return targetItem ? targetItem.label : '暂无'
    },
    getFieldValue(item) {
      if (!item.value) {
        return '暂无'
      }

      if (item.label.includes('时间')) {
        return this.formatDate(this.detail[item.value], 'yyyy-MM-dd HH:mm:ss') || '暂无'
      }

      if (item.type === 'pick') {
        return this.getPickDictLabel(item.dicKey, this.detail[item.value])
      }

      const value = this.detail[item.value] || '暂无'
      return item.unit && value !== '暂无' ? value + item.unit : value
    },
    handleDelete() {
      this.showPopup = true
    },
    handleSave() {
      if (!this.params.remark) {
        return this.$Toast('请填写删除说明')
      }
      Confirm({
        content: `您确定要删除吗？`,
        confirmText: '确认删除',
        confirm: async () => {
          const reqParams = {
            id: this.detail.id,
            remark: this.params.remark
          }
          const { status, message } = await this.$http('broker/deleteCustomer', reqParams)
          if (!status) {
            message && this.$Toast(message)
            return
          }
          this.$Toast('删除成功')
          this.showPopup = false
          this.params.remark = ''
          this.$emit('refresh', 'delete')
          uni.$emit('refreshBringOrder', new Date().getTime())
        }
      })
    },
    handleInvalid() {
      Confirm({
        content: `您确定失效该客户吗？`,
        confirmText: '确认失效',
        confirm: async () => {
          const { status, message } = await this.$http('broker/invalidCustomer', { id: this.detail.id })
          if (!status) {
            message && this.$Toast(message)
            return
          }
          this.$Toast('失效成功')
          this.$emit('refresh', 'invalid')
          uni.$emit('refreshBringOrder', new Date().getTime())
        }
      })
    },
    // 获取权限
    async getPermission() {
      const menuList = ['permission_broker_delete_detail', 'permission_broker_invalid_detail']
      const { status, data, message } = await this.$http('common/ucMenuListPost', {
        menuPermissionList: menuList,
        userId: this.userInfo?.userId
      })
      if (!status) {
        this.$Toast(message)
        return
      }
      if (data.length > 0) {
        this.isShowDeleteBtn = data.find((item) => item.permission === 'permission_broker_delete_detail')
        this.isShowInvalidBtn = data.find((item) => item.permission === 'permission_broker_invalid_detail')
      }
    }
  }
}
</script>
<style lang="scss" scoped>
:root {
  --color-primary: #4378ff;
}
.info-card-panel {
  position: relative;
  .info-card {
    background: #ffffff;
    border-radius: 16rpx;
    padding: 32rpx 24rpx;
    .customer-info {
      .customer-name {
        font-size: 36rpx;
        font-weight: 600;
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
          max-width: 270rpx;
        }
      }
      .customer-phone {
        padding-left: 24rpx;
        z-index: 1;
        .customer-phone-icon {
          width: 30rpx;
          height: 30rpx;
          background-color: #06c285;
          border-radius: 30rpx;
          transform: rotateY(180deg);
          margin-right: 12rpx;
        }
        .customer-phone-text {
          font-size: 28rpx;
          font-weight: 600;
          color: #333333;
        }
      }
      .customer-status {
        padding-left: 24rpx;
        font-weight: 400;
        font-size: 28rpx;
        color: #4367ff;
        letter-spacing: 0;
        text-align: center;
      }
    }
    .customer-address {
      .customer-address-text {
        font-weight: 400;
        font-size: 24rpx;
        color: #666666;
      }
    }
    .customer-describe {
      .customer-describe-content {
        width: calc(100% / 2);
        font-weight: 400;
        font-size: 24rpx;
        color: #666666;
        margin-bottom: 12rpx;
        .title {
          text-wrap: nowrap;
          white-space: nowrap;
        }
      }
      .full-width {
        width: 100% !important;
      }
      .expand-btn {
        padding: 16rpx 0;
        margin-top: 24rpx;
        font-size: 24rpx;
        color: #999999;
        text-align: center;
        border-top: 2rpx solid #f5f5f5;
      }
    }
    .service-no {
      font-size: 24rpx;
      .service-no-content {
        padding: 8rpx 16rpx;
        border-radius: 8rpx;
        border: 2rpx solid #f5f5f5;
      }
      .label {
        color: #4367ff;
        margin-right: 20rpx;
      }
      .link-text {
        font-size: 24rpx;
        color: #999999;
        margin-right: 8rpx;
      }
    }
  }
  .customer-btn {
    font-size: 28rpx;
    color: #ff4343;
    margin-left: 20rpx;
  }
}
.popup-content {
  padding: 50rpx;
  width: 550rpx;
  .popup-title {
    font-weight: 500;
    font-size: 36rpx;
    color: #333333;
    text-align: center;
    margin-bottom: 36rpx;
  }
  .popup-tips {
    font-weight: 400;
    font-size: 28rpx;
    color: #333333;
    margin-bottom: 20rpx;
  }
  .tips-red {
    color: #ff0000;
  }
  .footer-button {
    display: flex;
    width: 100%;
    box-sizing: border-box;
    justify-content: space-between;
    margin-top: 20rpx;
    .button-item {
      height: 100rpx;
      line-height: 100rpx;
      text-align: center;
      border-radius: 8rpx;
      box-sizing: border-box;
      background: #efefef;
      width: 339rpx;
      font-weight: 400;
      font-size: 36rpx;
      color: #333333;
    }
    .primary-btn {
      background: var(--color-primary);
      color: #fff;
      margin-left: 20rpx;
    }
  }
}
</style>
