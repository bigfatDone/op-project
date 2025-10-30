<template>
  <scroll-view id="scrollContent" class="scroll-content" scroll-y :style="{ height: swiperHeight }" @scrolltolower="reachBottom">
    <view class="bring-order-page op-flex-column op-m-t-lg">
      <view class="settlement-panel op-flex op-flex-column op-p-x-lg op-p-t-30">
        <view class="settlement-tags op-flex op-flex-row">
          <view
            v-for="(item, index) in settlementStatusList"
            :key="index"
            class="settlement-tags-item op-m-r-base"
            :class="{ active: currentIndex === index }"
            @click="handSelectTag(index)"
          >
            {{ item.name }}
          </view>
        </view>
        <view class="settlement-content op-flex op-flex-column op-p-t-20">
          <template v-if="settlementList.length">
            <view v-for="(sItem, sIndex) in settlementList" :key="sIndex">
              <view class="settlement-content-cell op-flex op-flex-column" @click="handleSettlementToggle(sIndex)">
                <view class="op-flex op-flex-row op-flex-between op-flex-y-center cell-p-b-12">
                  <view
                    class="customer-name op-nowrap op-flex op-flex-y-center flex-1"
                    @longpress="$copyText(sItem.customerName, '客户姓名')"
                  >
                    <view>{{ sItem.customerName || '客户姓名' }}</view>
                  </view>
                  <view class="op-flex op-flex-row op-flex-y-center">
                    <view class="cell-price op-p-r-lg" v-if="sItem.totalAmount">¥ {{ sItem.totalAmount }}</view>
                    <u-icon :name="sItem.isShow ? 'arrow-up' : 'arrow-down'" color="#444444" size="24rpx"></u-icon>
                  </view>
                </view>
                <view class="customer-phone op-flex op-flex-y-center cell-p-b-12" @click.stop="handlePhoneCall(sItem.customerTel)">
                  <view class="customer-phone-icon op-flex-xy-center">
                    <u-icon name="phone-fill" color="#FFF" size="10"></u-icon>
                  </view>
                  <view class="customer-phone-text op-p-r-10" @longpress="$copyText(sItem.customerTel, '客户手机号')">
                    {{ sItem.customerTel || '暂无手机号' }}
                  </view>
                  <sl-crm-tel-decrypt
                    :tel="sItem.customerTel"
                    :customerId="sItem.customerId"
                    type="broker"
                    @telDecrypt="
                      (tel) => {
                        showTel(tel, sIndex)
                      }
                    "
                  ></sl-crm-tel-decrypt>
                </view>
                <view class="op-flex op-flex-row op-flex-between op-flex-y-center">
                  <view class="cell-settled-date op-flex op-flex-row cell-p-b-12" v-if="currentIndex !== 0">
                    <view>发起时间：</view>
                    <view class="op-p-l-sm">{{ formatDate(sItem.createTime, 'yyyy/MM/dd HH:mm:ss') }}</view>
                  </view>
                  <view class="cell-status" v-if="currentIndex !== 2">
                    {{ currentIndex == 0 ? '待发起结算申请' : currentIndex === 1 ? '待商场确认' : '线下结算' }}
                  </view>
                </view>
                <view class="op-flex op-flex-row op-flex-between op-flex-y-center" v-if="currentIndex === 2">
                  <view class="cell-settled-date op-flex op-flex-row">
                    <view>结算时间：</view>
                    <view class="op-p-l-sm">{{ formatDate(sItem.settleDt, 'yyyy/MM/dd HH:mm:ss') }}</view>
                  </view>
                  <view class="cell-status">
                    {{ currentIndex == 0 ? '待发起结算申请' : currentIndex === 1 ? '待商场确认' : '线下结算' }}
                  </view>
                </view>
              </view>
              <view class="op-p-t-base" v-if="sItem.isShow">
                <template v-if="sItem.list.length > 0">
                  <view
                    class="settlement-content-cell op-flex op-flex-column cell-p-b-12"
                    v-for="(cItem, cIndex) in sItem.list"
                    :key="cIndex"
                  >
                    <view class="op-flex op-flex-row op-flex-between op-flex-y-center">
                      <view class="op-flex-1 op-flex">
                        <view class="cell-status">{{ cItem.settleNodeName }}</view>
                        <view v-if="cItem.crmOrderInfoList && cItem.crmOrderInfoList.length > 0" class="op-flex-1">
                          (
                          <text v-for="(order, index) in cItem.crmOrderInfoList" :key="index">
                            <text :class="['op-brand', `op-${order.brand}`]"></text>
                            <text :class="['op-category', `op-${order.category}`]"></text>
                            {{ index !== cItem.crmOrderInfoList.length - 1 ? '&' : '' }}
                          </text>
                          )
                        </view>
                      </view>
                      <view class="cell-price" v-if="cItem.settleType !== 'gift_reward' && cItem.settleAmount">
                        ¥ {{ cItem.settleAmount }}
                      </view>
                    </view>

                    <view class="cell-contract-amount" v-if="cItem.remark">{{ cItem.remark }}</view>
                    <template v-if="cItem.settleType === 'gift_reward' && cItem.giftAttachmentList && cItem.giftAttachmentList.length > 0">
                      <view class="gift-wrap op-flex op-flex-wrap op-p-y-base" @click.stop="() => {}">
                        <sl-image-custom
                          v-for="(img, imgIndex) in cItem.giftAttachmentList"
                          :key="imgIndex"
                          width="200rpx"
                          height="200rpx"
                          mode="aspectFit"
                          radius="8rpx"
                          :isPreview="true"
                          :src="img.ossKey"
                          :previewImages="cItem.giftAttachmentList"
                        ></sl-image-custom>
                      </view>
                    </template>
                  </view>
                </template>
              </view>
              <u-line color="#F2F2F2" margin="16rpx 0 16rpx 0" v-if="sIndex !== settlementList.length - 1" />
            </view>
          </template>
          <u-empty v-else mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
        </view>
      </view>
    </view>
  </scroll-view>
</template>
<script>
import { mapGetters } from 'vuex'
import { formatDate } from '@/utils/tools'
import { settleNodeMap } from '@/pages-super-broker/static/index'
import { makePhoneCall } from '@/utils/uniapi'
export default {
  props: {
    companyId: {
      type: String,
      default: ''
    },
    swiperHeight: {
      type: String,
      default: '500px'
    }
  },
  data() {
    return {
      loading: false,
      isShow: false,
      currentIndex: 0,
      brokerId: '',
      settlementStatusList: [
        {
          value: 'wait_settle',
          name: '待结算'
        },
        {
          value: 'wait_confirm',
          name: '待确认'
        },
        {
          value: 'confirmed',
          name: '已结算'
        }
      ],
      total: 0,
      settlementList: [],
      params: {
        pageSize: 20,
        pageNo: 1
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    formatDate: formatDate,
    handlePhoneCall(mobile) {
      makePhoneCall(mobile)
    },
    showTel(tel, index) {
      this.settlementList[index].customerTel = tel
    },
    handleSettlementToggle(index) {
      this.settlementList[index].isShow = !this.settlementList[index].isShow
    },
    async handSelectTag(index) {
      this.currentIndex = index
      this.settlementList = []
      if (this.currentIndex === 0) {
        await this.getSettlementList('wait_settle')
      } else {
        await this.getSettlementApplyList(this.currentIndex === 1 ? 'wait_confirm' : 'confirmed')
      }
    },

    // 结算信息 - 待结算
    async getSettlementList(currentStatus, pageNo = 1) {
      this.params.pageNo = pageNo
      const params = this.$deepClone(this.params)
      params.settleStatus = currentStatus
      try {
        this.loading = true
        const { status, data, message } = await this.$http('broker/getCommissionSettlePageByOrg', params)
        this.loading = false
        if (!status) {
          this.$Toast(message || '数据获取失败')
          return
        }
        const list = (data?.records || []).map((item) => {
          return {
            ...item,
            list:
              item?.settleCoList.map((e) => {
                return {
                  ...e,
                  settleNodeName: settleNodeMap[e.settleNode]
                }
              }) || [],
            isShow: false
          }
        })
        this.settlementList = pageNo === 1 ? list : this.settlementList.concat(list)
        this.total = data?.total || 0
      } catch (error) {
        this.loading = false
        console.error('数据获取失败', error)
      }
    },

    // 结算信息 - 待确认/已结算
    async getSettlementApplyList(currentStatus, pageNo = 1) {
      this.params.pageNo = pageNo
      const params = this.$deepClone(this.params)
      params.status = currentStatus
      try {
        this.loading = true
        const { status, data, message } = await this.$http('broker/getBrokerCustomerCommissionSettleApplyPage', params)
        this.loading = false
        if (!status) {
          this.$Toast(message || '数据获取失败')
          return
        }
        const list = (data?.records || []).map((item) => {
          return {
            ...item,
            list:
              item?.customerSettleCoList.map((e) => {
                return {
                  ...e,
                  settleNodeName: settleNodeMap[e.settleNode]
                }
              }) || [],
            isShow: false
          }
        })
        this.settlementList = pageNo === 1 ? list : this.settlementList.concat(list)
        this.total = data?.total || 0
      } catch (error) {
        this.loading = false
        console.error('数据获取失败', error)
      }
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.settlementList.length < this.total) {
        this.getSettlementList('wait_settle', this.params.pageNo + 1)
      }
    },
    async initStart(query) {
      this.params.orgId = this.userInfo?.orgId || ''
      this.params.brokerId = query?.brokerId
      this.params.companyId = query?.companyId
      this.params.belongCompany = query?.belongCompany || false
      const currentIndex = query?.currentIndex || '0'
      if (currentIndex) {
        this.currentIndex = parseInt(currentIndex)
      }
      await this.getSettlementList('wait_settle')
    }
  }
}
</script>
<style lang="scss" scoped>
.bring-order-page {
  background: #fff;
  border-radius: 16rpx;
  .settlement-panel {
    .settlement-tags {
      .settlement-tags-item {
        padding: 0 24rpx;
        text-align: center;
        height: 64rpx;
        line-height: 64rpx;
        font-weight: 400;
        font-size: 28rpx;
        color: #666666;
        background: #ffffff;
        border: 1rpx solid #dddddd;
        border-radius: 8rpx;
        white-space: nowrap;
        &.active {
          height: 64rpx;
          font-weight: 400;
          font-size: 28rpx;
          color: #ffffff;
          background: #4378ff;
          border-radius: 8rpx;
        }
      }
    }
    .settlement-content {
      .settlement-content-cell {
      }
      .cell-p-b-12 {
        padding-bottom: 12rpx;
      }
      .cell-p-t-12 {
        padding-top: 12rpx;
      }
      .customer-name {
        font-size: 36rpx;
        font-weight: 600;
        // max-width: 400rpx;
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
      .cell-status {
        font-family: PingFangSC-Regular;
        margin-right: 24rpx;
        font-weight: 400;
        font-size: 28rpx;
        color: #333333;
        line-height: 48rpx;
      }
      .cell-price {
        font-family: PingFangSC-Semibold;
        margin-left: 24rpx;
        font-weight: 600;
        font-size: 28rpx;
        color: #333333;
        text-align: right;
        line-height: 48rpx;
      }
      .cell-contract-amount {
        font-weight: 400;
        font-size: 24rpx;
        color: #666666;
        line-height: 48rpx;
      }
      .gift-wrap {
        gap: 24rpx;
      }
      .cell-total {
        font-weight: 400;
        font-size: 28rpx;
        color: #333333;
        letter-spacing: 0;
        line-height: 48rpx;
      }
      .cell-user-text {
        font-weight: 400;
        font-size: 24rpx;
        color: #666666;
        letter-spacing: 0;
        line-height: 48rpx;
      }
      .cell-operate-status {
        font-weight: 400;
        font-size: 28rpx;
        color: #4378ff;
        letter-spacing: 0;
        text-align: right;
        line-height: 48rpx;
      }
      .cell-confirm-btn {
        width: 216rpx;
        height: 60rpx;
        line-height: 60rpx;
        background: #4378ff;
        border-radius: 8rpx;
        .cell-confirm-btn-text {
          font-weight: 400;
          font-size: 28rpx;
          color: #ffffff;
          letter-spacing: 0;
          text-align: center;
        }
      }
      .cell-settled-date {
        font-family: PingFangSC-Regular;
        font-weight: 400;
        font-size: 28rpx;
        color: #333333;
        letter-spacing: 0;
        line-height: 48rpx;
      }
    }
  }
}
</style>
