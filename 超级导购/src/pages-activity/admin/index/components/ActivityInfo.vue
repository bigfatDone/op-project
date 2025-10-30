<template>
  <div class="module-wrap">
    <!-- 活动基础信息 -->
    <div class="card">
      <view class="activity-info">
        <view class="left">
          <div class="tag">当前活动</div>
          <image :src="activityInfo ? getBanner(activityInfo.activityCarouselPicture) : ''" mode="aspectFill"></image>
        </view>
        <view class="content">
          <view class="title op-flex">
            <div class="op-flex-1 u-line-1">
              <u-row-notice
                :text="activityInfo.name"
                icon=" "
                color="#ffffff"
                fontSize="33rpx"
                bgColor="transparent"
                :speed="60"
                :customStyle="{ padding: '0' }"
              ></u-row-notice>
            </div>
            <u-button
              shape="circle"
              size="mini"
              :hair-line="false"
              :custom-style="{
                background: 'linear-gradient(180deg, #FEDB44, #FDAE32)',
                color: '#C40E05',
                border: 0,
                width: 'auto',
                'font-size': '24rpx'
              }"
              @click="changeActivity"
            >
              活动切换
            </u-button>
          </view>
          <view class="text-line">
            日期：{{ activityInfo.startTime | date('yyyy.mm.dd') }}-{{ activityInfo.endTime | date('yyyy.mm.dd') }}
          </view>
          <view class="text-line">
            活动经营范围：
            <span class="category" v-for="(item, index) in activityUser.userInfoExt.userBrandList" :key="index">
              {{ item.brandName }}{{ item.categoryName }}
            </span>
          </view>
          <view class="text-line u-font-22 op-flex op-flex-items-end" @click="toWithdraw">
            <span>可提现奖励：￥</span>
            <span class="op-font-32">{{ canCashout || 0 }}元</span>
            <u-icon class="op-m-l-10" name="arrow-right" color="#fff" size="28rpx"></u-icon>
          </view>
        </view>
      </view>
    </div>

    <u-gap height="30rpx" v-if="noticeDeatail"></u-gap>
    <div class="office-content" @click="toOfficeList" v-if="noticeDeatail">
      <div class="office-img">
        <image :src="imgList[1]" mode="aspectFill"></image>
      </div>
      <div class="o-icon">公告</div>
      <div class="o-title">{{ noticeDeatail.title }}</div>
    </div>

    <!-- 活动金额 -->
    <template v-if="showWallet">
      <u-gap height="30rpx"></u-gap>
      <u-row gutter="16rpx">
        <u-col v-if="[4, 5].includes(activityInfo.type)" span="6">
          <ContentCard :customStyle="cardStyle">
            <div class="op-flex wallet-box" slot="body" @click="toCashoutPage">
              <div class="wallet-img op-flex-xy-center">
                <image class="img" :src="imgList[0]" mode="aspectFill"></image>
              </div>
              <div class="op-flex-1">
                <div class="color-red">
                  <span class="u-font-20">￥</span>
                  <span class="u-font-39 font-bold">{{ rechargeDetail.activityIncome }}</span>
                </div>
                <div class="op-flex op-flex-items-center">
                  <div class="wallet-label op-flex-1">活动总收入</div>
                  <div>
                    <u-button
                      v-if="rechargeDetail.canWithdraw"
                      size="mini"
                      :hair-line="false"
                      :custom-style="btnStyle"
                      @click="toCashoutPage"
                    >
                      提现
                    </u-button>
                  </div>
                </div>
              </div>
            </div>
          </ContentCard>
        </u-col>
        <u-col v-if="[0, 2].includes(activityInfo.type)" span="6">
          <ContentCard :customStyle="cardStyle">
            <div class="wallet-box" slot="body" @click="toCashoutPage">
              <div class="op-flex wallet-line">
                <div class="wallet-label op-flex-xy-center">
                  <u-icon name="question-circle" color="#999999" size="26rpx" @click.native.stop="getFullInfo('all')"></u-icon>
                  活动总收入
                </div>
                <div class="op-flex-1 color-black">
                  <span class="u-font-20">￥</span>
                  <span class="u-font-33 font-bold">{{ rechargeDetail.activityIncome || 0 }}</span>
                </div>
              </div>
              <div class="op-flex op-flex-items-center">
                <div class="op-flex-1 op-flex wallet-line">
                  <div class="wallet-label op-flex-xy-center">
                    <u-icon name="question-circle" color="#999999" size="26rpx" @click.native.stop="getFullInfo('my')"></u-icon>
                    我的商场收入
                  </div>
                  <div class="op-flex-1 color-black">
                    <span class="u-font-20">￥</span>
                    <span class="u-font-33 font-bold">{{ rechargeDetail.orgIncome || 0 }}</span>
                  </div>
                </div>
                <div>
                  <u-button
                    v-if="rechargeDetail.canWithdraw"
                    size="mini"
                    :hair-line="false"
                    :custom-style="btnStyle"
                    @click="toCashoutPage"
                  >
                    提现
                  </u-button>
                </div>
              </div>
            </div>
          </ContentCard>
        </u-col>
        <u-col span="6">
          <ContentCard :customStyle="cardStyle">
            <div class="wallet-box" slot="body" @click="toRechargePage">
              <div class="op-flex wallet-line">
                <div class="wallet-label">充值总额</div>
                <div class="op-flex-1 color-black">
                  <span class="u-font-20">￥</span>
                  <span class="u-font-33 font-bold">{{ rechargeDetail.activityRechargeMoney }}</span>
                </div>
              </div>
              <div class="op-flex op-flex-items-center">
                <div class="op-flex-1 op-flex wallet-line">
                  <div class="wallet-label">可用余额</div>
                  <div class="op-flex-1 color-black">
                    <span class="u-font-20">￥</span>
                    <span class="u-font-33 font-bold">{{ rechargeDetail.activityRetainMoney }}</span>
                  </div>
                </div>
                <div>
                  <u-button v-if="canRecharge" size="mini" :hair-line="false" :custom-style="btnStyle">去充值</u-button>
                </div>
              </div>
            </div>
          </ContentCard>
        </u-col>
      </u-row>
    </template>

    <!-- 活动数据 -->
    <u-gap height="30rpx"></u-gap>
    <div @click="jumpToDataDetail">
      <ContentCard title="活动数据" linkText="查看详情">
        <div class="data-box" slot="body">
          <u-row gutter="16rpx">
            <u-col v-for="(item, index) in dataList" :key="index" span="3">
              <div class="data-item" :class="item.color">
                <div class="data-num">{{ item.num }}</div>
                <div class="data-name">{{ item.name }}</div>
              </div>
            </u-col>
          </u-row>
        </div>
      </ContentCard>
    </div>
    <OfficeNotice :detail="popupsNoticeDeatail" v-if="popupsNoticeDeatail" @closeNotice="popupsNoticeDeatail = null"></OfficeNotice>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import ContentCard from './ContentCard'
import OfficeNotice from './Notice'
import { handlePath } from '@/utils/tools'
import { ShowInfo } from '@/utils/dialog'
import { toBrandIndex } from '@/pages-activity/static'

export default {
  components: {
    ContentCard,
    OfficeNotice
  },
  data() {
    return {
      noticeDeatail: null,
      popupsNoticeDeatail: null,
      statistics: [],
      imgList: [
        handlePath('oppeinAI/32lovehome/promotionTools/brand/pay-money-icon.png', 200, true),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/office.png', 200, true)
      ],
      dataList: [
        {
          name: '浏览',
          num: 0,
          color: 'data-item-1'
        },
        {
          name: '报名',
          num: 0,
          color: 'data-item-2'
        },
        {
          name: '下订',
          num: 0,
          color: 'data-item-3'
        },
        {
          name: '售卡',
          num: 0,
          color: 'data-item-4'
        }
      ],
      rechargeDetail: {},
      canCashout: 0,
      isFromLogin: false,
      cardStyle: {
        padding: '30rpx 20rpx 30rpx 20rpx;'
      },
      btnStyle: {
        // padding: '8rpx 10rpx',
        // height: 'unset',
        // lineHeight: 'unset',
        'min-width': '0',
        color: '#EA3F43',
        fontSize: '20rpx',
        borderColor: '#FF6E4E'
      }
    }
  },
  computed: {
    ...mapGetters(['activityUser', 'activityInfo']),
    showWallet() {
      if (['SUPER_MANAGER', 'ORG_MANAGER'].includes(this.activityUser.dataAuthorityRole)) {
        return true
      }
      return false
    },
    canRecharge() {
      // 0: 全国活动、2: 区域活动；ORG_MANAGER：经管 才有充值权限
      if ([0, 2].includes(this.activityInfo.type) && ['ORG_MANAGER'].includes(this.activityUser.dataAuthorityRole)) {
        return true
      }
      // 4: 本地活动、5: 本地联盟；SUPER_MANAGER：超管、ORG_MANAGER：经管 才有充值权限
      if ([4, 5].includes(this.activityInfo.type) && ['SUPER_MANAGER', 'ORG_MANAGER'].includes(this.activityUser.dataAuthorityRole)) {
        return true
      }
      return false
    }
  },
  methods: {
    initData() {
      this.getMoneyInfo()
      this.getRechargeDetail()
      // this.getSimpleActivityInfo()
      this.getStatistics()
      this.getLatestNotice()
      this.getPopupsNotice()
    },
    getFullInfo(type) {
      const tips = {
        all: ['活动总收入', '本场活动中，所有商场的订单收入总和'],
        my: ['我的商场收入', '本场活动中，仅统计当前用户所在的商场的订单收入']
      }
      ShowInfo(tips[type][0], tips[type][1])
    },
    getBanner(banner) {
      banner = banner && banner.length ? `${banner[0].url}` : ''
      banner = handlePath(banner)
      return banner
    },
    jumpToDataDetail() {
      this.$jumpTo({
        name: 'activity-admin-ActivityDataStatistics'
      })
    },
    async getRechargeDetail() {
      if (!this.activityUser?.userActivityAccount?.id) {
        return
      }
      const { status, data, message } = await this.$http('activity/promotion/activityMoneyGetDetails', {
        activityId: this.activityInfo.id,
        userAccountId: this.activityUser.userActivityAccount.id
      })
      if (status) {
        this.rechargeDetail = data
      } else {
        message && this.$Toast(message)
      }
    },
    toRechargePage() {
      if (!this.canRecharge) {
        return
      }
      this.$jumpTo({
        name: 'activity-admin-ActivityRecharge'
      })
    },
    toCashoutPage() {
      if (!this.rechargeDetail.canWithdraw) {
        return
      }
      this.$jumpTo({
        name: 'activity-fund-Income',
        params: {
          userAccountId: this.activityUser.userActivityAccount.id,
          aid: this.activityInfo.id,
          userType: this.activityUser.userType
        }
      })
    },
    // 获取活动简单信息，在activityInfo为空时调用
    // async getSimpleActivityInfo() {
    //   if (this.activityInfo) {
    //     return
    //   }
    //   const { status, data, message } = await this.$http('activity/getSimpleActivityInfo', {
    //     activityId: this.activityInfo.id
    //   })
    //   if (status) {
    //     // this.activityInfo = data
    //     this.$store.commit('setActivityInfo', data)
    //   } else {
    //     message && this.$Toast(message)
    //   }
    // },
    async getStatistics() {
      const { status, data, message } = await this.$http('activity/getUserAction', {
        activityId: this.activityInfo.id
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.statistics = data
      const activityData = this.statistics.find((item) => item.moduleName === '活动基础数据')
      if (activityData) {
        const browse = activityData.userActionDataStatisticsVOS.find((item) => item.userActionType === 'ACT_BROWSE')
        const signUp = activityData.userActionDataStatisticsVOS.find((item) => item.userActionType === 'ACT_SIGNUP')
        const sellCard = activityData.userActionDataStatisticsVOS.find((item) => item.userActionType === 'ACT_BUY_ACTIVITY_CARD')
        this.dataList[0].num = browse ? browse.totalNumber : 0
        this.dataList[1].num = signUp ? signUp.totalNumber : 0
        this.dataList[3].num = sellCard ? sellCard.totalNumber : 0
      }
      // 直播下订
      const liveData = this.statistics.find((item) => item.moduleName === '直播数据')
      if (liveData) {
        const liveOrder = liveData.userActionDataStatisticsVOS.find((item) => item.userActionType === 'ACT_LIVE_PAYMENT')
        this.dataList[2].num = liveOrder ? liveOrder.totalNumber : 0
      } else {
        this.dataList[2].num = 0
      }
    },
    toWithdraw() {
      this.$jumpTo({
        name: 'activity-fund-WithdrawDeposit',
        params: {
          aid: this.activityInfo.id
        }
      })
    },
    // 获取提现信息
    async getMoneyInfo() {
      if (!this.activityUser?.userActivityAccount?.id) {
        return
      }
      const { status, data } = await this.$http('activity/money/getUserMoneyInfoByUserAccountId', {
        userAccountId: this.activityUser.userActivityAccount.id
      })
      if (status) {
        this.canCashout = data.canWithdrawalMoney
      }
    },

    toOfficeList() {
      this.$jumpTo({ name: 'activity-office-index' })
    },
    async getLatestNotice() {
      const { status, data } = await this.$http('activity/getMyNoticeList', {
        publishChannel: '1',
        status: 1,
        readStatus: '',
        userId: this.activityUser.id
      })
      if (status) {
        this.noticeDeatail = data.records[0]
      }
    },

    async getPopupsNotice() {
      const { status, data } = await this.$http('activity/getMyNoticeList', {
        status: 1,
        publishChannel: '1',
        readStatus: '',
        popups: 1,
        userId: this.activityUser.id
      })
      if (!status) {
        return
      }
      if (data.records.length) {
        if (data.records[0].readStatus === 0) {
          this.popupsNoticeDeatail = data.records[0]
          this.popupsNoticeDeatail.content = this.popupsNoticeDeatail.content.split('\n')
          this.popupsNoticeDeatail.video = JSON.parse(this.popupsNoticeDeatail.video)
          this.popupsNoticeDeatail.picture = JSON.parse(this.popupsNoticeDeatail.picture)
          this.popupsNoticeDeatail.filePath = JSON.parse(this.popupsNoticeDeatail.filePath)
          this.$promotionTools.setNoticeMask(true)
        }
      }
    },
    changeActivity() {
      const pages = getCurrentPages().reverse()
      if (pages.length > 1 && pages[1]?.route === 'pages-activity/home/index') {
        uni.navigateBack()
      } else {
        toBrandIndex('redirectTo')
        // this.$jumpTo({
        //   name: 'activity-list',
        //   type: 'redirectTo'
        // })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.card {
  border-radius: 16rpx;
  overflow: hidden;
}

.module-wrap {
  margin-bottom: 30rpx;
}

.income-tips {
  width: 80vw;
  padding: 80rpx 40rpx 40rpx 40rpx;
}

.office-content {
  display: flex;
  padding: 12rpx 12rpx 12rpx 20rpx;
  background: #fff;
  border-radius: 20rpx;
  align-items: center;

  .office-img {
    height: 44rpx;
    width: 44rpx;

    image {
      width: 100%;
      height: 100%;
    }
  }

  .o-icon {
    width: 100rpx;
    text-align: center;
    background-color: red;
    color: #ffffff;
    border-radius: 6rpx;
    margin-right: 10rpx;
  }

  .o-title {
    color: #f19048;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.activity-info {
  padding: 20rpx 26rpx 20rpx 23rpx;
  display: flex;
  color: #fff;
  background: linear-gradient(84deg, #ea3e43 0%, #ff6f4e 100%);

  .left {
    position: relative;
    margin-right: 20rpx;

    image {
      width: 200rpx;
      height: 200rpx;
      background: #fff;
      border-radius: 5rpx;
    }

    .tag {
      position: absolute;
      top: 0;
      left: 6rpx;
      padding: 4rpx 8rpx;
      color: #3c3c3c;
      font-size: 12rpx;
      background: #fedb44;
      border-bottom-left-radius: 6rpx;
      border-bottom-right-radius: 6rpx;
    }
  }

  .content {
    flex: 1;
    overflow: hidden;

    .title {
      width: 100%;
      font-size: 33rpx;
      line-height: 50rpx;
      font-weight: bold;
      margin-bottom: 8rpx;
      align-items: center;
    }

    .text-line {
      margin-bottom: 4rpx;
      font-size: 21rpx;
    }

    .category {
      margin: 0 6rpx 4rpx 0;
      padding: 4rpx 8rpx;
      display: inline-block;
      border-radius: 6rpx;
      color: #d73927;
      background: rgba($color: #fff, $alpha: 0.45);
    }
  }
}

.wallet-box {
  height: 90rpx;

  .wallet-img {
    margin-right: 17rpx;
    width: 79rpx;
    height: 79rpx;
    line-height: 70rpx;
    text-align: center;
    border-radius: 5px;
    background: #fcf7dd;

    .img {
      width: 47rpx;
      height: 39rpx;
      vertical-align: middle;
    }
  }

  .wallet-label {
    margin-right: 8rpx;
    min-width: 4em;
    line-height: 27rpx;
    font-size: 19rpx;
    color: #6a6a6a;
  }

  .wallet-line {
    margin-right: 4rpx;
    align-items: baseline;
  }
}

.data-box {
  padding: 35rpx 15rpx 0;

  .data-item {
    width: 100%;
    height: 133rpx;
    text-align: center;
    border-radius: 17rpx;
    display: flex;
    flex-flow: column;
    justify-content: center;
    align-items: center;

    .data-num {
      font-size: 42rpx;
      font-weight: bold;
    }

    .data-name {
      font-size: 25rpx;
    }
  }

  .data-item-1 {
    background: #f4fbfd;

    .data-num {
      color: #6e777a;
    }
  }

  .data-item-2 {
    background: #fefaf2;

    .data-num {
      color: #c38b52;
    }
  }

  .data-item-3 {
    background: #f2f6fe;

    .data-num {
      color: #62666e;
    }
  }

  .data-item-4 {
    background: #fdf4f5;

    .data-num {
      color: #ea3e43;
    }
  }
}

.color-red {
  color: #ea3e43;
}

.color-black {
  color: #1f1f1f;
}

.font-bold {
  font-weight: bold;
}

.u-font-20 {
  font-size: 20rpx;
}

.u-font-33 {
  font-size: 33rpx;
}
</style>
