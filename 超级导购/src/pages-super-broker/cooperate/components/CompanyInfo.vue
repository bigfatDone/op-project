<template>
  <view class="info-card-panel" v-if="companyInfo">
    <view class="info-card op-flex op-flex-column">
      <view class="customer-info op-flex-row">
        <view class="customer-head-picture op-flex-y-center">
          <img class="head-picture-img" :src="defaultLogo" />
        </view>
        <view class="customer-name op-flex op-flex-column op-p-l-lg">
          <view class="op-flex op-flex-row op-flex-y-center op-p-b-base" @click.stop="toBrokerOrg">
            <view class="customer-name-text op-nowrap op-p-r-20" @longpress="$copyText(companyInfo.companyName)">
              {{ companyInfo.companyName || '' }}
            </view>
            <!-- <view>
              <sl-icon labelPos="right" labelSize="40rpx" name="xiangyoujiantou1"></sl-icon>
            </view> -->
          </view>
          <view
            class="customer-phone op-flex op-flex-y-center op-flex-row op-p-b-sm"
            @click.stop="handlePhoneCall(companyInfo.contactPhone)"
          >
            <view>企业负责人：{{ companyInfo.contactName || '-' }}</view>
            <view class="op-flex op-flex-y-center op-m-l-base" @longpress="$copyText(companyInfo.contactPhone, '手机号')">
              <view v-if="companyInfo.contactPhone">({{ companyInfo.contactPhone }})</view>
            </view>
          </view>
          <view class="customer-cooperate op-flex op-flex-y-center">
            <view class="op-m-r-lg">
              合作时间
              <span class="op-m-l-base">{{ formatDate(companyInfo.cooperationTime, 'yyyy-MM-dd') || '暂无' }}</span>
            </view>
            <view class="op-p-l-30" v-if="companyInfo.diffDays > 0">已合作{{ companyInfo.diffDays }}天</view>
          </view>
          <view class="customer-cooperate op-flex op-flex-y-center" v-if="companyInfo.orgInviter">
            <view class="op-m-r-lg">
              邀约人
              <span class="op-m-l-base">{{ companyInfo.orgInviter }}</span>
            </view>
          </view>
        </view>
        <view class="op-flex-1 op-flex-column">
          <view class="customer-status op-flex-xy-center" v-if="companyInfo.status">
            <view class="customer-status-text">{{ companyInfo.statusName || '暂无' }}</view>
          </view>
          <view class="customer-reject-reason op-m-t-base" v-if="companyInfo.brokerCancelRejectReason" @click="handleViewRejectReason">
            查看驳回原因
          </view>
        </view>
      </view>
      <view class="data-statistics-panel op-m-t-lg">
        <view class="data-statistics-content op-flex op-flex-wrap op-p-x-40">
          <view class="data-statistics-item op-flex op-flex-column op-flex-center">
            <view class="item-number op-p-b-sm">{{ companyCountData.totalReportCustomerCount || 0 }}</view>
            <view class="item-text">累计带单</view>
          </view>
          <view class="data-statistics-item op-flex op-flex-column op-flex-center">
            <view class="item-number op-p-b-sm">{{ companyCountData.signedContractCustomerCount || 0 }}</view>
            <view class="item-text">带单成交数</view>
          </view>
          <view class="data-statistics-item op-flex op-flex-column op-flex-center">
            <view class="item-number op-p-b-sm">¥ {{ thousandSeparation(companyCountData.totalContractAmount || 0, 2) }}</view>
            <view class="item-text">带单成交金额</view>
          </view>
          <view class="data-statistics-item op-flex op-flex-column op-flex-center">
            <view class="item-number op-p-b-sm">¥ {{ thousandSeparation(companyCountData.settledTotalAmount || 0, 2) }}</view>
            <view class="item-text">累计佣金</view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>
<script>
import { formatDate, handlePath, thousandSeparation } from '@/utils/tools'
import { DEFAULT_HEAD } from '@/utils/_var'
import { Confirm, Toast } from '@/utils/dialog'
import { makePhoneCall } from '@/utils/uniapi'
import { COMPANY_LOGO } from '@/utils/_var'

export default {
  props: {
    companyInfo: {
      type: Object,
      default: () => {}
    },
    companyCountData: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      defaultLogo: COMPANY_LOGO,
      defaultHead: DEFAULT_HEAD
    }
  },
  methods: {
    formatDate: formatDate,
    handlePath,
    thousandSeparation,
    toBrokerOrg() {
      // TODO:跳转至中介组织结构页面,B端暂无开发
    },
    handlePhoneCall(mobile) {
      if (!mobile) {
        return
      }
      makePhoneCall(mobile)
    },
    // 查看驳回原因
    handleViewRejectReason() {
      Confirm({
        content: `驳回原因：${this.companyInfo.brokerCancelRejectReason || '暂无'}`,
        showCancel: false,
        confirmText: '确认',
        confirm: () => {}
      })
    }
  }
}
</script>
<style lang="scss" scoped>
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
          border-radius: 12rpx;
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
        font-size: 24rpx;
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
      }
      .customer-cooperate {
        font-weight: 400;
        font-size: 20rpx;
        color: #666666;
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
        border-radius: 24rpx;
        padding-bottom: 24rpx;
        background: #4378ff;
        background-image: url('https://opyx-mtds-pro.oss-cn-shenzhen.aliyuncs.com/SPIAMP001/images/mine/card-bg.jpeg');
        background-repeat: no-repeat;
        background-size: 100% 100%;
        .data-statistics-item {
          color: #ffffff;
          width: 50%;
          padding: 24rpx 0 0 0;
          .item-number {
            font-weight: 600;
            font-size: 36rpx;
            text-align: center;
          }
          .item-text {
            font-weight: 400;
            font-size: 24rpx;
            text-align: center;
          }
        }
      }
    }
  }
}
</style>
