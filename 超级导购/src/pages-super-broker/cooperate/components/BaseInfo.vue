<template>
  <view class="info-card-panel" v-if="detail">
    <view class="info-card op-flex op-flex-column">
      <view class="customer-info op-flex-row">
        <view class="customer-head-picture op-flex-y-center">
          <img class="head-picture-img" :src="handlePath(detail.avatar) || defaultHead" />
        </view>
        <view class="customer-name op-flex op-flex-column op-p-l-lg">
          <view class="op-flex op-flex-row op-flex-y-center op-p-b-base">
            <view class="customer-name-text op-nowrap op-p-r-30" @longpress="$copyText(detail.userName, '客户姓名')">
              {{ detail.userName || '客户姓名' }}
            </view>
            <view class="customer-name-type op-flex-xy-center">{{ companyId ? '企业' : '个人' }}</view>
          </view>
          <view class="customer-phone op-flex op-flex-y-center op-flex-row op-p-b-base" @click.stop="handlePhoneCall(detail.mobile)">
            <view class="customer-phone-icon op-flex-xy-center">
              <u-icon name="phone-fill" color="#FFF" size="10"></u-icon>
            </view>
            <view @longpress="$copyText(detail.mobile, '客户手机号')">
              {{ detail.mobile || '暂无手机号' }}
            </view>
          </view>
          <view v-if="companyId" class="customer-cooperate">
            {{ detail.positionName || '销售总监' }}
          </view>
          <view v-else class="customer-cooperate op-flex op-flex-column">
            <view class="op-flex-row">
              公司名称
              <view class="op-p-l-base">{{ detail.newCompanyName || detail.companyName || '暂无' }}</view>
            </view>
            <view class="op-flex-row">
              <view class="op-flex-row">
                合作时间
                <view class="op-p-l-base">{{ formatDate(detail.cooperationTime, 'yyyy-MM-dd') || '暂无' }}</view>
              </view>
              <view class="op-p-l-30" v-if="detail.diffDays > 0">已合作{{ detail.diffDays }}天</view>
            </view>
          </view>
        </view>
        <view class="op-flex-1 op-flex-column">
          <view class="customer-status op-flex-xy-center" v-if="detail.status">
            <view class="customer-status-text">{{ detail.statusName || '暂无' }}</view>
          </view>
          <view class="customer-reject-reason" v-if="detail.brokerCancelRejectReason" @click="handleViewRejectReason">查看驳回原因</view>
        </view>
        <view class="customer-delete" @click="handleDelete" v-if="isShowDeleteCooperation">删除</view>
      </view>
      <view class="data-statistics-panel op-m-t-lg">
        <view class="data-statistics-content op-flex op-flex-wrap op-p-x-40">
          <view class="data-statistics-item op-flex op-flex-column op-flex-center">
            <view class="item-number op-p-b-sm">{{ brokerCountData.totalReportCustomerCount || 0 }}</view>
            <view class="item-text">累计带单客户</view>
          </view>
          <view class="data-statistics-item op-flex op-flex-column op-flex-center">
            <view class="item-number op-p-b-sm">{{ brokerCountData.signedContractCustomerCount || 0 }}</view>
            <view class="item-text">累计带单成交客户</view>
          </view>
          <view class="data-statistics-item op-flex op-flex-column op-flex-center">
            <view class="item-number op-p-b-sm">¥ {{ thousandSeparation(brokerCountData.totalContractAmount || 0, 2) }}</view>
            <view class="item-text">带单成交金额</view>
          </view>
          <view class="data-statistics-item op-flex op-flex-column op-flex-center">
            <view class="item-number op-p-b-sm">¥ {{ thousandSeparation(brokerCountData.settledTotalAmount || 0, 2) }}</view>
            <view class="item-text">累计佣金</view>
          </view>
        </view>
      </view>
    </view>
    <u-popup :show="showPopup" mode="center" :round="10" @close="showPopup = false" :safeAreaInsetBottom="false">
      <view class="popup-content">
        <view class="popup-title">温馨提示</view>
        <view class="popup-tips">当前功能用于测试的中介数据删除，如果是合作取消，回到列表点【取消合作】</view>
        <view class="popup-tips">删除该合作中介，将同步删除该中介所有已报备客户</view>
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
import { formatDate, handlePath, thousandSeparation } from '@/utils/tools'
import { DEFAULT_HEAD } from '@/utils/_var'
import { Confirm } from '@/utils/dialog'
import { makePhoneCall } from '@/utils/uniapi'

export default {
  props: {
    tagType: {
      type: String,
      default: 'person'
    },
    companyId: {
      type: String,
      default: ''
    },
    brokerCountData: {
      type: Object,
      default: () => {}
    },
    detail: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      defaultHead: DEFAULT_HEAD,
      showPopup: false,
      params: {
        remark: ''
      },
      isShowDeleteCooperation: false
    }
  },
  created() {
    this.getPermission()
  },
  methods: {
    formatDate: formatDate,
    handlePath,
    thousandSeparation,
    handlePhoneCall(mobile) {
      makePhoneCall(mobile)
    },
    // 查看驳回原因
    handleViewRejectReason() {
      Confirm({
        content: `驳回原因：${this.detail.brokerCancelRejectReason || '暂无'}`,
        showCancel: false,
        confirmText: '确认',
        confirm: () => {}
      })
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
            id: this.detail.brokerId,
            remark: this.params.remark
          }
          const { status, message } = await this.$http('broker/deleteBroker', reqParams)
          if (!status) {
            message && this.$Toast(message)
            return
          }
          this.$Toast('删除成功')
          this.showPopup = false
          this.params.remark = ''
          this.$emit('refresh')
          uni.$emit('refreshBroker', { tabType: 'cooperate' })
        }
      })
    },
    // 获取权限
    async getPermission() {
      const menuList = ['permission_broker_delete_cooperation']
      const { status, data, message } = await this.$http('common/ucMenuListPost', {
        menuPermissionList: menuList,
        userId: this.userInfo?.userId
      })
      if (!status) {
        this.$Toast(message)
        return
      }
      if (data.length > 0) {
        this.isShowDeleteCooperation = data.find((item) => item.permission === 'permission_broker_delete_cooperation')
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
    border-radius: 0 0 24rpx 24rpx;
    padding: 24rpx 24rpx 30rpx 24rpx;
    .customer-info {
      position: relative;
      .customer-head-picture {
        padding-left: 12rpx;
        .head-picture-img {
          width: 130rpx;
          height: 130rpx;
          border-radius: 70rpx;
        }
      }
      .customer-name {
        .customer-name-text {
          font-weight: 500;
          font-size: 40rpx;
          color: #2b2d33;
          line-height: 56rpx;
        }
        .customer-name-type {
          width: 104rpx;
          height: 50rpx;
          line-height: 50rpx;
          background: #58dcd7;
          border: 1rpx solid #ffffff;
          border-radius: 30rpx;
          font-weight: 400;
          font-size: 28rpx;
          color: #ffffff;
          text-align: right;
          line-height: 37rpx;
        }
      }
      .customer-phone {
        z-index: 1;
        font-weight: 400;
        font-size: 28rpx;
        color: #333333;
        line-height: 37rpx;
        .customer-phone-icon {
          width: 30rpx;
          height: 30rpx;
          background-color: #39ce89;
          border-radius: 30rpx;
          transform: rotateY(180deg);
          margin-right: 12rpx;
        }
        .customer-phone-text {
        }
      }
      .customer-cooperate {
        font-weight: 400;
        font-size: 22rpx;
        color: #333333;
        line-height: 37rpx;
        .customer-cooperate-month {
          padding-left: 36rpx;
        }
      }
      .customer-status {
        position: absolute;
        right: -22px;
        height: 54rpx;
        background: #d6eaff;
        border-radius: 30rpx;
        padding: 0 35rpx;
        .customer-status-text {
          font-weight: 400;
          font-size: 28rpx;
          color: #4378ff;
          line-height: 37rpx;
        }
      }
      .customer-delete {
        position: absolute;
        right: 0;
        bottom: 0;
        font-size: 28rpx;
        color: #ff4343;
      }
    }
    .customer-reject-reason {
      position: absolute;
      height: 54rpx;
      top: 32px;
      right: -5px;
      font-weight: 400;
      font-size: 24rpx;
      color: #4378ff;
      line-height: 37rpx;
    }
    .data-statistics-panel {
      .data-statistics-content {
        height: auto;
        padding-bottom: 24rpx;
        border-radius: 24rpx;
        background: #4378ff;
        background-image: url('https://opyx-mtds-pro.oss-cn-shenzhen.aliyuncs.com/SPIAMP001/images/mine/card-bg.jpeg');
        background-repeat: no-repeat;
        background-size: 100% 100%;
        .data-statistics-item {
          width: 50%;
          padding: 24rpx 0 0 0;
          color: #ffffff;
          .item-number {
            font-weight: 600;
            font-size: 36rpx;
            text-align: center;
            font-family: PingFangSC-Semibold;
          }
          .item-text {
            font-weight: 400;
            font-size: 24rpx;
            text-align: center;
            font-family: PingFangSC-Regular;
          }
        }
      }
    }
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
