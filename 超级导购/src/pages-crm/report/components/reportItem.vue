<template>
  <view v-if="item" class="op-potential-item">
    <text v-if="item.newCustomer" class="op-right-top-new">NEW</text>
    <view @click="jumpReportInfo(item)" class="header op-p-l-base op-p-r-base" :class="{ 'op-p-b-lg': !showMenu }">
      <view class="customer-head op-flex-y-center op-flex-between" v-if="showMenu">
        <view>
          <text class="active-title">创建时间：</text>
          <text class="active-text">{{ formatDate(item.createDt, 'yyyy-MM-dd HH:mm') }}</text>
        </view>
        <view class="op-m-r-20 active-store">
          <view class="title">{{ item.reportStatusText }}</view>
        </view>
      </view>
      <u-line color="#EAEAEA" v-if="showMenu" />
      <view class="customer-info op-flex-y-center op-flex-between">
        <view class="customer-data">
          <view class="op-flex op-flex-between">
            <view class="op-flex-y-center customer-name">
              <view class="customer-name-content op-nowrap" @longpress="$copyText(item.customerName, '客户姓名')">
                {{ item.customerName }}
              </view>
            </view>

            <view class="customer-phone op-flex op-flex-y-center" @click.stop="makePhoneCall(item)">
              <view class="customer-phone-icon op-flex-xy-center">
                <u-icon name="phone-fill" color="#FFF" size="10"></u-icon>
              </view>
              <view class="customer-phone-text" @longpress="$copyText(item.customerTel, '客户姓名')" :class="{ 'op-p-r-20': !showMenu }">
                {{ item.customerTel || '暂无手机号' }}
              </view>
            </view>
          </view>
          <view class="op-m-t-20 op-flex-y-center op-flex-between">
            <view @longpress="$copyText(`${item.customerRegionText || ''}`, '客户地址')">
              <sl-icon
                :label="item.customerRegionText ? `${item.customerRegionText || ''}` : '客户暂未填写地址'"
                labelPos="right"
                labelSize="26rpx"
                labelColor="#666"
                space="6"
                name="weizhi"
                color="#CCCCCC"
                size="16"
              ></sl-icon>
            </view>
          </view>
          <view class="op-m-t-20 op-flex op-flex-content-between">
            <view class="customer-remark op-flex-1" @longpress="$copyText(item.creator, '创建人')">
              <u-text :text="`创建人：${item.creator || '暂无'}`" align="right" color="#666" :size="12"></u-text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="customer-button op-flex-xy-center" v-if="showMenu && !(item.deleted && item.deleted === '1')">
      <view class="customer-button-item" v-if="item.reportStatus === 'report_not'" @tap.stop="reportOrAudit(item)">报备</view>
      <view class="customer-button-item" @tap.stop="handlerFollowUp(item)">跟进</view>
      <view
        class="customer-button-item"
        v-if="(item.reportStatus !== 'report_success' && item.reportStatus !== 'report_invalid') || isDirectSales"
        @tap.stop="handlerEdit(item)"
      >
        编辑
      </view>
      <view
        class="customer-button-item"
        v-if="params.searchType === 'reportAuditing' && item.reportStatus === 'report_auditing' && userInfo.id === item.reportAuditorId"
        @tap.stop="reportOrAudit(item)"
      >
        审核
      </view>
      <view
        class="customer-button-item"
        v-if="item.openid"
        @tap.stop="handlerChangePotential(item)"
        :style="{ fontSize: calculateFontSize('变更潜客关系') }"
      >
        变更潜客关系
      </view>
      <view class="customer-button-item" v-if="item.reportStatus == 'report_not'" @tap.stop="handlerDelete(item)" style="color: #ccc">
        删除
      </view>
    </view>
    <!-- 报备/审核 选择-->
    <u-action-sheet
      :actions="reportTypeList"
      :show="showReportType"
      :closeOnClickOverlay="true"
      :safeAreaInsetBottom="true"
      :closeOnClickAction="true"
      @select="reportTypeConfirmClick"
      cancelText="取消"
      @close="showReportType = false"
    ></u-action-sheet>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import { formatDate } from '@/utils/tools'
import { ShowInfo, Confirm } from '@/utils/dialog'
import { makePhoneCallInServiceNo } from '@/store/crm/Report.class.js'
export default {
  props: {
    // 当前客户信息
    item: {
      type: Object,
      default: null
    },
    // 是否展示按钮
    showMenu: {
      type: Boolean,
      default: true
    },
    index: {
      type: Number,
      default: 0
    },
    // 客户列表请求参数
    params: {
      type: Object,
      default: () => {
        return {}
      }
    },
    onEmployees: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      footerMenuList: null,
      showReportType: false,
      reportTypeList: [{ name: '报备给导购（建档）' }, { name: '报备给审核人（不建档）' }],
      operateType: 0,
      currentCustomerData: null
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo']),
    // 登录用户所属营销线
    belongMarketClassifyList() {
      const belongMarketClassifyList = this?.userInfo?.belongMarketClassifyList || []
      return belongMarketClassifyList.reduce((prev, next) => {
        if (next?.belongMarketClassify && !prev.includes(next.belongMarketClassify)) {
          prev.push(next.belongMarketClassify)
        }
        return prev
      }, [])
    },
    isDirectSales() {
      return (
        Array.isArray(this.belongMarketClassifyList) &&
        (this.belongMarketClassifyList.includes('OP-DG0') || this.belongMarketClassifyList.includes('OP-GF1'))
      )
    }
  },
  watch: {},
  mounted() {},
  methods: {
    ...mapActions(['getListMenuByAccount']),
    formatDate: formatDate,
    async jumpReportInfo(item) {
      const handleJump = () => {
        this.$jumpTo({
          name: 'reportInfo',
          params: {
            reportId: item.id
          }
        })
      }
      if (this.showMenu) {
        if (item.newCustomer) {
          const params = {
            businessType: 'crm_report_customer',
            businessId: item.id
          }
          await this.$http('customer/reportReadSave', params)
        }
        if (item.sourceChannel === '108') {
          uni.requestSubscribeMessage({
            tmplIds: [weixin.wxTmplIds.serviceNo],
            complete: (res) => {
              if (res) {
                handleJump()
              }
            }
          })
        } else {
          handleJump()
        }
      }
    },
    // 跟进
    async handlerFollowUp(item) {
      this.$jumpTo({ name: 'addFollow', params: { serviceId: item.id } })
    },
    // 报备/审核
    async reportTypeConfirmClick(item) {
      if (item.name === '报备给导购（建档）') {
        this.operateType = 1
      } else {
        this.operateType = 0
      }
      uni.setStorageSync('operateType', this.operateType)
      const params = {
        positionType: '',
        callBack: 'CHOOSE_MEMBER_CALLBACK',
        title: '选择人员',
        multiple: ''
      }
      this.$jumpTo({ name: 'choose-member', params })
    },

    async handlerDelete(item) {
      Confirm({
        title: '温馨提示',
        content: '确定删除当前报备数据吗?',
        confirm: async () => {
          this.deleteReport(item)
        }
      })
    },
    async reportOrAudit(item) {
      if (!item.customerTel) {
        this.$Toast('电话号码不能为空')
      }
      uni.setStorageSync('currentCustomerData', item)
      this.showReportType = true
    },
    async deleteReport(item) {
      const { status, message } = await this.$http('customer/deleteReport', {
        id: item.id
      })
      if (!status) {
        this.$Toast(message || '删除报备失败')
      } else {
        this.$Toast('删除报备成功')
        uni.$emit('refreshReport')
      }
    },
    // 编辑
    handlerEdit(item) {
      this.$jumpTo({
        name: 'saveReport',
        params: {
          reportId: item.id
        }
      })
    },

    // 根据字数计算字体大小
    calculateFontSize(str) {
      let fontSize = '26rpx'
      if (str && str.length > 5) {
        fontSize = '24rpx'
      }
      return fontSize
    },
    // 打电话
    async makePhoneCall(item) {
      makePhoneCallInServiceNo(item)
    }
  }
}
</script>
<style lang="scss" scoped>
.op-potential-item {
  .wechat-color {
    color: #37b967;
  }
  .wxwork-color {
    color: #4477bc;
  }
  .other-color {
    color: #ff8846;
  }
  border-radius: 12rpx;
  overflow: hidden;
  position: relative;
  .customer-head {
    padding: 21rpx 0;
    .active-title {
      font-size: 24rpx;
      color: #666;
      font-weight: 400;
    }
    .active-text {
      font-size: 24rpx;
      color: #666;
      font-weight: 500;
    }
    .active-store {
      display: flex;
      .title {
        font-size: 24rpx;
        font-weight: 400;
        color: #333;
        margin-right: 8rpx;
      }
      .num {
        font-size: 32rpx;
        font-weight: 600;
        color: #333;
        display: inline-block;
        line-height: 1;
      }
    }
  }
  .customer-info {
    padding: 24rpx 0;
    .customer-data {
      flex: 1;
      .customer-name {
        position: relative;
        .tag {
          border: 1px solid #4367ff;
          font-size: 24rpx;
          padding: 0 6rpx;
          border-radius: 30rpx;
          margin: 0 6rpx;
          white-space: nowrap;
          // top: 8rpx;
          // position: absolute;
          // right: -140rpx;
        }
      }
      .customer-name-content {
        font-size: 38rpx;
        font-weight: 600;
        max-width: 310rpx;
        // padding-right: 30rpx;
        color: #333;
        line-height: 1.5;
        position: relative;
        z-index: 1;
        &::after {
          content: '';
          position: absolute;
          height: 22rpx;
          background: linear-gradient(90deg, #d0ddff 0%, #ffffff 100%);
          border-radius: 11px;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: -1;
        }
      }
      .customer-expand {
        font-size: 24rpx;
        font-weight: 400;
        margin-left: 10rpx;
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
          color: #333;
        }
      }
      .customer-source {
        white-space: nowrap;
        font-size: 22rpx;
        font-weight: 400;
        padding: 2rpx 12rpx;
        border-radius: 18rpx;
        color: #7183b4;
        border: 1rpx solid #7183b4;
        margin-left: 20rpx;
      }
      .customer-remark {
        font-size: 24rpx;
        font-weight: 400;
        color: #666;
      }
    }
  }

  .customer-button {
    height: 64rpx;
    color: #4367ff;
    font-size: 26rpx;
    font-weight: 400;
    padding: 20rpx;
    justify-content: flex-start;
    .customer-button-item {
      width: calc(100% / 4 - 16rpx);
      text-align: center;
      line-height: 64rpx;
      border: 1rpx solid #e5f0fd;
      background-color: #f6faff;
      border-radius: 999rpx;
      white-space: nowrap;
      margin-left: 5px;
      margin-right: 5px;
    }
    .disabled {
      color: #ccc;
    }
  }
}

.customer-button {
  height: 64rpx;
  color: #4367ff;
  font-size: 26rpx;
  font-weight: 400;
  padding: 20rpx 24rpx 24rpx;
  .customer-button-item {
    width: calc(100% / 3 - 16rpx);
    text-align: center;
    line-height: 64rpx;
    border: 1rpx solid #e5f0fd;
    background-color: #f6faff;
    border-radius: 999rpx;
  }
  .disabled {
    color: #ccc;
  }
}
</style>
