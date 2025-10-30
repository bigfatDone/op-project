<template>
  <scroll-view scroll-y @scrolltolower="reachBottom">
    <view class="bring-order-page op-flex-column op-m-t-lg">
      <template v-if="dataList.length">
        <view class="cooperate-content op-flex-column op-m-b-lg" v-for="(item, index) in dataList" :key="index" @click="jumpInfo(item)">
          <view class="cooperate-data">
            <view class="op-flex op-flex-between">
              <view class="customer-name op-nowrap op-flex op-flex-y-center" @longpress="$copyText(item.customerName, '客户姓名')">
                <view>{{ item.name || '暂无' }}</view>
              </view>

              <view class="customer-status op-flex-y-center" v-if="item.settleStatus">
                <view>{{ item.statusName }}</view>
              </view>
            </view>
            <view class="customer-phone op-flex op-flex-y-center op-p-t-20" @click.stop="handlePhoneCall(item.tel)">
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
                    showTel(tel, item)
                  }
                "
              ></sl-crm-tel-decrypt>
            </view>
            <view class="cooperate-describe op-flex op-flex-column op-p-t-20">
              <view class="op-flex op-flex-between">
                <view class="cooperate-describe-content op-flex op-flex-row">
                  <view class="title">报备时间</view>
                  <view class="op-m-l-sm">{{ formatDate(item.reportDt, 'yyyy-MM-dd HH:mm:ss') }}</view>
                </view>
                <view v-if="query.companyId" class="cooperate-describe-content op-flex op-flex-row">
                  <view class="title">报备人</view>
                  <view class="op-m-l-sm">{{ item.brokerName }}</view>
                  <view v-if="item.brokerTel">({{ item.brokerTel }})</view>
                </view>
              </view>
              <view class="cooperate-describe-content op-flex op-flex-row">
                <view class="title">已结算佣金</view>
                <view class="op-m-l-sm op-flex-row">
                  <view v-if="item.settledCommissionAmount">¥</view>
                  {{ item.settledCommissionAmount || '暂无' }}
                </view>
              </view>
              <view v-if="query.companyId" class="cooperate-describe-content op-flex op-flex-row">
                <view class="title">归属组织</view>
                <view class="op-m-l-sm op-flex-row">
                  {{ item.brokerDepartmentParentName || '暂无' }}
                </view>
              </view>
            </view>
          </view>
        </view>
      </template>
      <u-empty v-else mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
    </view>
  </scroll-view>
</template>
<script>
import { formatDate } from '@/utils/tools'
import { customerStatusMap } from '@/pages-super-broker/static/index'
import { makePhoneCall } from '@/utils/uniapi'
export default {
  data() {
    return {
      loading: false,
      loadingStatus: 'loading',
      total: 0,
      query: {},
      dataList: []
    }
  },
  methods: {
    formatDate: formatDate,
    handlePhoneCall(mobile) {
      makePhoneCall(mobile)
    },
    showTel(tel, item) {
      item.tel = tel
    },
    jumpInfo(item) {
      this.$jumpTo({
        name: 'broker-customer-Info',
        params: {
          bringOrderId: item.id,
          brokerId: item.brokerId
        }
      })
    },
    reachBottom() {
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    async getDataList(pageNo = 1) {
      if (this.loading) {
        return
      }
      const params = {
        brokerId: this.query?.brokerId || '',
        companyId: this.query?.companyId || '',
        belongCompany: this.query?.belongCompany,
        status: this.query?.status || '',
        pageNo: pageNo,
        pageSize: 100
      }
      try {
        this.$showLoading()
        this.loading = true
        this.loadingStatus = 'loading'
        const { status, data, message } = await this.$http('broker/getBringOrerPage', params)
        this.loading = false
        if (!status) {
          this.$Toast(message || '带单列表获取失败')
          return
        }
        const list = data.records || []
        this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
        this.total = data?.total || 0
      } catch (error) {
        this.loading = false
        console.error('带单列表获取', error)
      } finally {
        this.$hideLoading()
      }
    },
    initStart(query) {
      this.query = query
      this.getDataList()
    }
  }
}
</script>
<style lang="scss" scoped>
.bring-order-page {
  border-radius: 16rpx;
  display: flex;
  .cooperate-content {
    background: #fff;
    padding: 24rpx;
    border-radius: 16rpx;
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
        font-family: PingFangSC-Semibold;
        letter-spacing: 0;
        font-size: 36rpx;
        font-weight: 600;
        max-width: 400rpx;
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
      }
      .customer-phone {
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
          font-family: PingFangSC-Semibold;
          letter-spacing: 0;
        }
      }
      .cooperate-describe {
        .cooperate-describe-content {
          font-family: PingFangSC-Regular;
          letter-spacing: 0;
          font-weight: 400;
          font-size: 24rpx;
          color: #666666;
          margin-bottom: 12rpx;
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
</style>
