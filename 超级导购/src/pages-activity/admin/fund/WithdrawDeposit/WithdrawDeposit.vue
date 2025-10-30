<template>
  <div class="wrap">
    <div class="info">
      <div class="info_top">
        <sl-image-custom
          class="info_top-bg"
          :src="handlePath('oppeinAI/32lovehome/promotionTools/withdraw/withdraw-bg.png')"
          width="750rpx"
          height="223rpx"
        ></sl-image-custom>
        <div class="info_top-name op-flex u-col-top">
          <div class="op-flex-1 op-flex u-col-center">
            <sl-image-custom
              class="activity-icon"
              :src="handlePath('oppeinAI/32lovehome/promotionTools/withdraw/activity-icon.png')"
              width="33rpx"
              height="33rpx"
              bgColor="transparent"
            ></sl-image-custom>
            {{ activityInfo.name || '' }}
          </div>
          <div class="withdraw-btn" :class="{ 'disabled-withdraw': !isCanCashout }" @click="showTip">提现</div>
        </div>
        <div class="info_top-price">
          <div class="total-price">{{ detail.canWithdrawalMoney }}</div>
          <div class="withdraw-text">可提现（元）</div>
        </div>
      </div>
      <div class="info_bottom">
        <div class="info_bottom-item">
          <div class="price">{{ detail.frozenMoney }}</div>
          <div class="text">提现中（元）</div>
        </div>
        <div class="info_bottom-item">
          <div class="price">{{ detail.extractMoney }}</div>
          <div class="text">已提现（元）</div>
        </div>
      </div>
    </div>
    <div class="tip-line">
      {{ isBrandAccount ? '' : '温馨提示：活动结束7天后奖励金失效，不可提现' }}
      <div v-if="isShowStandard && isBrandAccount" class="">
        ￥{{ detail.canWithdrawalMoney }}未达到标准，达标后可提取
        <u-icon class="cash-tips" name="question-circle" size="42" @click="cashTips"></u-icon>
      </div>
    </div>
    <div class="log-wrap">
      <div class="tabs-wrap">
        <u-tabs
          :list="tabList"
          :current="current"
          :activeStyle="{
            fontSize: '32rpx',
            color: '#333333',
            background: 'linear-gradient(0deg, #F04453 0%, #FCB659 100%)',
            '-webkit-background-clip': 'text',
            '-webkit-text-fill-color': 'transparent'
          }"
          lineWidth="126rpx"
          lineHeight="6rpx"
          lineColor="linear-gradient(90deg, #F04453, #FCB659)"
          @change="tabChange"
        ></u-tabs>
      </div>
      <OpList :list="dataList" :total="total" :loading="loading">
        <template slot="content">
          <div v-if="current === 0" class="record">
            <div v-for="(item, index) in dataList" :key="index" class="record_item">
              <div class="record_item-title">
                <div class="title-text">{{ item.flowTypeName | typeName }}收益</div>
                <div class="price">
                  <span class="price-text">+{{ item.benefitMoney === undefined ? '' : item.benefitMoney }}</span>
                  元
                </div>
              </div>
              <div class="content-line">到账时间：{{ item.createDt }}</div>
              <div class="content-line">
                {{ `${item.flowTypeName}人：${item.originUserName || '游客'} ` }}
                <CallPhoneNumber font-size="24rpx" color="#F49712" :phone="item.originUserMobile"></CallPhoneNumber>
              </div>
              <div v-if="item.invalidTime" class="content-line">失效时间：{{ item.invalidTime }}</div>
              <div v-if="item.benefitType !== 0 && isBrandAccount" class="content-line">
                报名品牌品类：{{ item.brandName }}-{{ item.categoryName }}
              </div>
            </div>
          </div>
          <div v-else-if="current === 1" class="record">
            <div v-for="(item, index) in dataList" :key="index" class="record_item">
              <div class="record_item-title">
                <div
                  class="title-text"
                  :class="{
                    'title-red': item.applyStatus === 2,
                    'title-orange': [4, 5].includes(item.applyStatus),
                    'title-green': item.applyStatus === 0
                  }"
                >
                  {{ item.applyStatusName }}
                </div>
                <div class="price">
                  <span class="price-text">
                    {{ `${item.applyStatus === 2 ? '+' : '-'}${item.applyMoney === undefined ? '' : item.applyMoney}` }}
                  </span>
                  元
                </div>
              </div>
              <div v-if="[4, 5].includes(item.applyStatus)" class="content-line">失效时间：{{ item.lastUpdateDt }}</div>
              <div v-if="![4, 5].includes(item.applyStatus)" class="content-line">发起时间：{{ item.createDt }}</div>
              <div v-if="item.applyStatus === 1" class="content-line">到账时间：{{ item.arrivalTime }}</div>
              <div v-if="item.desc" class="content-line">
                {{ `${[4, 5].includes(item.applyStatus) ? '失效原因：' : ''}${item.desc}` }}
              </div>
            </div>
          </div>
        </template>
      </OpList>
    </div>

    <u-modal
      :show="showWithdrawTip"
      title="温馨提示"
      confirm-text="继续提现"
      confirm-color="#F49712"
      :showCancelButton="true"
      :closeOnClickOverlay="true"
      @close="showWithdrawTip = false"
      @cancel="showWithdrawTip = false"
      @confirm="toCashout"
    >
      <div v-if="isBrandAccount" class="tip-content">
        应腾讯资金支付要求防洗黑钱行为管控，现需要系统提现功能做以下调整
        <br />
        1、单人单次提现金额不超过500元，可提现多次
        <br />
        2、每人每天提现不能超过2万元
        <br />
        3、提现金额不能低于0.3元
        <br />
        4、提现时间每天8：00-22：00
        <br />
        若账号资金过多，可次日继续提现！
      </div>
      <div v-else class="tip-content">
        应腾讯资金支付要求防洗黑钱行为管控，现需要系统提现功能做以下调整
        <br />
        1、单人单次提现金额不超过500元，可提现多次
        <br />
        2、每人每天提现不能超过2万元
        <br />
        3、提现金额不能低于0.3元
        <br />
        4、提现时间每天8：00-22：00
        <br />
        5、活动结束7天后奖励金失效，不可提现
        <br />
        若帐号资金过多，可次日继续提现！
        <br />
        <!-- 因腾讯业务监控，到账时间会有延迟，预计24小时以后才可到账，请耐心等待 -->
      </div>
    </u-modal>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import { handlePath } from '@/utils/tools'
import { Alert } from '@/utils/dialog'
import CallPhoneNumber from '@/pages-activity/components/CallPhoneNumber.vue'
import OpList from '../../../components/OpList.vue'
import { getActivityAndUserInfo } from '@/pages-activity/static/index'
export default {
  components: {
    CallPhoneNumber,
    OpList
  },
  filters: {
    typeName(value) {
      if (value === '购卡') {
        return '售卡'
      }
      return value
    }
  },
  data() {
    return {
      tabList: [
        { name: '奖励明细' },
        { name: '提现记录' }
        // { name: '支付记录' },
      ],
      current: 0, // tabs
      pageNo: 0,
      showWithdrawTip: false,
      detail: {},
      activityId: '',
      isToCashout: false,
      loading: '',
      dataList: [],
      total: 0
    }
  },
  computed: {
    ...mapGetters(['activityUser', 'activityInfo']),
    isBrandAccount() {
      return this.activityUser.userType === 'BUSINESS_USER'
    },
    isCanCashout() {
      if (this.detail && this.activityInfo) {
        // b端账号
        if (this.isBrandAccount) {
          if (!this.detail.canWithdrawalMoney) {
            return false
          }
          if (this.detail.canWithdrawalMoney < this.activityInfo.cashOutThreshold) {
            return false
          }
        } else if (!this.detail.canWithdrawalMoney) {
          // c端账号
          return false
        }
      }
      return true
    },
    isShowStandard() {
      if (this.detail.canWithdrawalMoney === 0) {
        return false
      }
      if (this.detail.canWithdrawalMoney < this.activityInfo.cashOutThreshold) {
        return true
      }
      return false
    }
  },
  methods: {
    handlePath,
    // 获取提现信息
    async getMoneyInfo() {
      const { status, data, message } = await this.$http('activity/money/getUserMoneyInfoByUserAccountId', {
        userAccountId: this.activityUser.userActivityAccount.id
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.detail = data
    },
    showTip() {
      if (!this.isCanCashout) {
        return
      }
      this.showWithdrawTip = true
    },
    toCashout() {
      this.showWithdrawTip = false
      this.isToCashout = true
      this.$jumpTo({
        name: 'activity-fund-Cashout',
        params: {
          userAccountId: this.activityUser.userActivityAccount.id,
          aid: this.activityId,
          userType: this.activityUser.userType
        }
      })
    },
    tabChange({ index }) {
      this.current = index
      this.getDataList(1)
    },
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      this.pageNo = pageNo
      if (pageNo === 1) {
        this.dataList = []
      }
      let data
      if (this.current === 0) {
        data = await this.userBenefitDetail()
      }
      if (this.current === 1) {
        data = await this.getTkTradeWithdrawalRecord()
      }
      if (!data) {
        return
      }
      this.dataList = pageNo === 1 ? data.records : this.dataList.concat(data.records)
      this.total = data.total
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
    },
    // 收益明细
    async userBenefitDetail() {
      const { status, data, message } = await this.$http('activity/promotion/userBenefitDetail', {
        userAccountId: this.activityUser.userActivityAccount.id,
        pageNo: this.pageNo,
        pageSize: 10
      })
      if (!status) {
        message && this.$Toast(message)
        return null
      }
      return data
    },
    // 提现记录
    async getTkTradeWithdrawalRecord() {
      const { status, data, message } = await this.$http('activity/promotion/getTkTradeWithdrawalRecordPageList', {
        userAccountId: this.activityUser.userActivityAccount.id,
        pageNo: this.pageNo,
        pageSize: 10
      })
      if (!status) {
        message && this.$Toast(message)
        return null
      }
      return data
    },
    // b端提现提示
    cashTips() {
      Alert(`本场活动的最低提现金额为${this.activityInfo.cashOutThreshold}元，当前活动总奖励金额不足，请继续加油`)
    }
  },
  // 下拉刷新
  async onPullDownRefresh() {
    await this.getDataList()
    uni.stopPullDownRefresh()
  },
  // 上推加载
  async onReachBottom() {
    if (this.loading === 'nomore') {
      return
    }
    this.getDataList(this.pageNo + 1)
  },
  async onLoad(query) {
    this.activityId = query.aid
    // 重新获取体现数据确保准确
    await getActivityAndUserInfo(this.activityId)
    this.getMoneyInfo()
    this.getDataList()
  },
  onShow() {
    if (this.isToCashout) {
      this.getMoneyInfo()
    }
  }
}
</script>

<style lang="scss" scoped>
.wrap {
  padding: 24rpx;
  min-height: 100vh;
  background: #f2f3f5;
  .info {
    width: 100%;
    height: 356rpx;
    color: #fff;
    border-radius: 16rpx;
    overflow: hidden;
    background: #ea3e43;
    &_top {
      position: relative;
      box-sizing: border-box;
      padding: 22rpx 17rpx 0 32rpx;
      height: 223rpx;
      background: #ea3e43;
      &-bg {
        position: absolute;
        top: 0;
        left: 0;
        z-index: 0;
      }
      &-name {
        position: relative;
        z-index: 1;
        height: 60rpx;
        font-size: 28rpx;
        .activity-icon {
          margin-right: 11rpx;
        }
        .withdraw-btn {
          width: 140rpx;
          height: 60rpx;
          line-height: 60rpx;
          background: linear-gradient(0deg, #fed7bd, #ffffff);
          border-radius: 30rpx;
          font-size: 32rpx;
          color: #ea3e43;
          text-align: center;
        }
        .disabled-withdraw {
          color: #fff;
          background: #ccc;
        }
      }
      &-price {
        position: relative;
        z-index: 1;
        text-align: center;
        .total-price {
          font-size: 70rpx;
          font-weight: 600;
        }
        .withdraw-text {
          font-size: 28rpx;
          color: #ffe9d4;
        }
      }
    }
    &_bottom {
      padding-top: 24rpx;
      height: 133rpx;
      display: flex;
      background: linear-gradient(90deg, #f04453, #fcb659);
      &-item {
        flex: 1;
        align-items: center;
        text-align: center;
        .price {
          font-size: 40rpx;
        }
        .text {
          font-size: 25rpx;
          color: #ffe9d4;
        }
      }
    }
  }
  .tip-line {
    margin-top: 12rpx;
    margin-bottom: 14rpx;
    line-height: 53rpx;
    background: linear-gradient(90deg, #f2f3f5, #fff1dd, #f2f3f5);
    font-size: 26rpx;
    color: #f49712;
    text-align: center;
  }
  .cash-tips {
    margin-left: 20rpx;
  }
  .log-wrap {
    padding: 20rpx 0;
    background: #fff;
    border-radius: 16rpx;
    overflow: hidden;
    .tabs-wrap {
      padding: 0 14rpx;
    }
    .record {
      padding: 15rpx 40rpx;
      &_item {
        padding: 30rpx 0;
        &-title {
          display: flex;
          justify-content: space-between;
          font-size: 30rpx;
          color: #333333;
        }
        .title-text,
        .price-text {
          font-weight: bold;
        }
        .price {
          color: #ea3e43;
        }
        .title-orange {
          color: #f49712;
        }
        .title-red {
          color: #ea3e43;
        }
        .title-green {
          color: #00c25f;
        }
        .price-text {
          margin-right: 4rpx;
          font-size: 36rpx;
        }
        .content-line {
          font-size: 24rpx;
          color: #6a6a6a;
        }
      }
      &_item:not(:last-child) {
        border-bottom: 2rpx solid #d2d2d2;
      }
    }
  }
  .tip-content {
    padding: 26rpx 30rpx;
    font-size: 28rpx;
    color: #333;
  }
}
</style>
