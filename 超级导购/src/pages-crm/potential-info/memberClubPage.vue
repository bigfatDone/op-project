<template>
  <view class="member-club-page" :style="{ backgroundImage: `url(${assets.topBg})` }">
    <sl-navbar :showSearchBtn="false" :transparentBg="true" type="dark" :fixed="true"></sl-navbar>
    <swiper class="swiper" :circular="false" :current="currentSwiper" :indicator-dots="false" :autoplay="false">
      <swiper-item v-for="(item, index) in memberLevels" :key="item.id">
        <view class="top-box">
          <view class="vip-card" :style="{ backgroundImage: `url(${item.vipBg})` }">
            <view class="vip-card__top">
              <img :src="assets.avatar" class="avatar" mode="widthFix" v-if="memberLevel === index + 1" />
              <img
                v-if="isReferral && tuijianguanImgShow && assets.avatar"
                class="user-head__tuijianguan"
                :src="tuijianguan"
                @error="tuijianguanImgError"
              />
              <img :src="item.vip" class="vip" mode="widthFix" />
              <img :src="item.ruleBtn" @click="toMemberClubRulePage" class="rule" mode="widthFix" />
            </view>
            <view class="vip-card__name" v-if="memberLevel === index + 1">
              <view :style="getNameDescSty">
                {{ memberInfo.name || '' }}
              </view>
              <view class="vip-card__desc" :style="{ color: index === 2 ? '#cdbcb4' : '#333333' }">{{ nextLevelText(index + 1) }}</view>
            </view>
            <view class="vip-card__desc" v-else :style="{ color: index === 2 ? '#cdbcb4' : '#333333' }">
              {{ nextLevelText(index + 1) }}
            </view>

            <view class="bottom-wrapper">
              <view class="vip-card__bottom">
                <view class="op-flex op-flex-items-baseline">
                  <view :class="['label', index + 1 === 3 ? 'color_white' : 'color_black']">积分</view>
                  <view class="point">{{ isMember ? userIntegral.score : 0 }}</view>
                </view>
              </view>
              <view :class="['vip-card__growth', index + 1 === 3 ? 'color_white' : 'color_black']">
                <view class="op-flex-xy-center growth">
                  成长值：
                  <view class="point" style="font-size: 30rpx">{{ memberInfo.memberLevelValue || 0 }}</view>
                  点
                </view>
              </view>
            </view>
          </view>
          <view class="vip-equity" :style="{ backgroundImage: `url(${assets.equityBg})` }">
            <view class="vip-equity__box">
              <view class="vip-equity__item" v-for="equity in item.list" :key="equity.id">
                <view class="icon">
                  <img :src="equity.icon" mode="aspectFill" />
                  <img :src="disableIcon" mode="aspectFill" v-if="equity.disabled" />
                </view>
                <view class="title">{{ equity.label }}</view>
              </view>
            </view>
          </view>
        </view>
      </swiper-item>
    </swiper>
  </view>
</template>

<script>
import { handlePathV2 } from '@/utils/tools'

export default {
  name: 'MemberClubPage',
  components: {},
  data() {
    return {
      currentSwiper: 0,
      tuijianguanImgShow: true,
      isReferral: false,

      memberInfo: {},
      userIntegral: {}
    }
  },
  computed: {
    basePath() {
      return '/miniprogram/userCenter/member-v2/integralClub/memberClubPage'
    },
    memberLevels() {
      let arr = null
      arr = [1, 2, 3, 4].map((_index) => {
        return {
          id: parseInt(Math.random() * 1000000 + ''),
          vipBg: this.assets[`vip${_index}Bg`],
          ruleBtn: this.assets[`vip${_index}RuleBtn`],
          vip: this.assets[`vip${_index}`],
          list: this.getEquities(_index)
        }
      })
      return arr
    },
    isMember() {
      return !!this.memberInfo.memberLevel
    },
    assets() {
      const fullPath = (path) => this.handlePath(`${this.basePath}/${path}`)
      return {
        avatar: fullPath('avatar.png'),
        iconBg: fullPath('iconBg.png'),
        tabBg: fullPath('tabBg.png'),
        topBg: fullPath('topBg.png'),
        equityBg: fullPath(`equityBg.png?t=${this.dateValue}`),
        vip1: fullPath('vip1.png'),
        vip1Bg: fullPath('vip1Bg.png'),
        vip1RuleBtn: fullPath('vip1RuleBtn.png'),
        vip2: fullPath('vip2.png'),
        vip2Bg: fullPath('vip2Bg.png'),
        vip2RuleBtn: fullPath('vip2RuleBtn.png'),
        vip3: fullPath('vip3.png'),
        vip3Bg: fullPath('vip3Bg.png'),
        vip3RuleBtn: fullPath('vip3RuleBtn.png'),
        vip4: fullPath('vip4.png'),
        vip4Bg: fullPath('vip4Bg.png'),
        vip4RuleBtn: fullPath('vip4RuleBtn.png')
      }
    },
    memberLevel() {
      return this.memberInfo.memberLevel ? parseInt(this.memberInfo.memberLevel) : 0
    },
    tuijianguan() {
      return this.handlePath('/miniprogram/userCenter/member-v2/home/tuijianguan.png')
    },
    getNameDescSty() {
      const colorMap = {
        1: '#333333',
        2: '#a46f2b',
        3: '#cdbcb4',
        4: '#ffffff'
      }
      return `color: ${colorMap[this.memberLevel]}`
    },
    disableIcon() {
      return this.handlePath(`${this.basePath}/icon/new/lock.png`)
    }
  },
  onLoad(query) {
    this.memberInfo = query
    this.currentSwiper = this.memberLevel - 1
    this.getReferralExists(query.customerId)
    this.getUserPoints(query.customerId)
  },
  methods: {
    handlePath(path) {
      return handlePathV2({ path })
    },
    async getUserPoints(customerId, appCode = 'GRZX') {
      const { status, data } = await this.$http('customer/getUserPoints', {
        appCode,
        userBizType: 'CUSTOMER',
        userBizId: customerId || ''
      })
      if (!status) {
        return
      }
      this.userIntegral = data
    },
    nextLevelText(current) {
      if (this.memberLevel > current) {
        return '您已超越该等级'
      } else if (current === 1) {
        return '下一个等级：筑梦家'
      } else if (current === 2) {
        return '下一个等级：星耀家'
      } else if (current === 3) {
        return '下一个等级：美满家'
      }
      return ''
    },
    toMemberClubRulePage() {
      this.$jumpTo({
        name: 'member-club-rule'
      })
    },
    getEquities(memberLevel) {
      const fullPath = (path) => this.handlePath(`${this.basePath}/icon/new/${path}.png`)
      const keys = [
        'cash',
        'customer',
        'discount',
        'benefits',
        'exchange',
        'lottery',
        'convert',
        'design',
        'seckill',
        'rewards',
        'birthday',
        'newyear'
      ]
      const equityLabel = {
        cash: '加赠特权',
        customer: '企微客服',
        discount: '会员折扣',
        benefits: '晒家有礼',
        exchange: '推荐福利',
        lottery: '积分抽奖',
        convert: '积分换购',
        design: '设计特权',
        seckill: '限量秒杀',
        rewards: '积分兑换',
        birthday: '生日礼物',
        newyear: '新春礼物'
      }
      const getList = () => {
        const startIndex = memberLevel === 1 ? 7 : memberLevel === 2 ? 8 : memberLevel === 3 ? 10 : keys.length
        return keys.map((_k, index) => {
          const icon = fullPath(_k)
          const disabled = index >= startIndex
          return {
            id: new Date().getTime() + parseInt(Math.random() * 1000000 + '') + '_' + memberLevel,
            icon,
            disabled,
            label: equityLabel[_k],
            value: _k
          }
        })
      }
      return getList()
    },
    async getReferralExists(customerId) {
      const { status, data } = await this.$http('user/getReferralExists', {
        advocateId: customerId
      })
      if (!status) {
        return
      }
      this.isReferral = data
    },
    // 推荐官头像边框
    tuijianguanImgError() {
      this.tuijianguanImgShow = false
    }
  }
}
</script>

<style lang="scss" scoped>
/deep/ {
  // 按钮默认样式去除
  button::after {
    border-width: 0;
  }
  .u-back-top {
    background-color: rgba(0, 0, 0, 0.15) !important;
  }
}
.color_white {
  color: #ffffff;
}
.color_black {
  color: #000000;
}
.member-club-page {
  background-size: 100%;
  background-repeat: no-repeat;
  min-height: 100vh;
  background-color: #e3e3e3;
  padding-bottom: 100rpx;
  .swiper,
  .top-box {
    height: 1560rpx;
  }
  .top-box {
    width: 750rpx;
    background-size: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-top: 30rpx;
    position: relative;
    .vip-card {
      position: absolute;
      top: 0;
      background-size: 100%;
      background-repeat: no-repeat;
      width: 652rpx;
      height: 325rpx;
      z-index: 99999;
      &__top {
        display: flex;
        flex-direction: row;
        align-items: flex-start;
        width: 100%;
        position: relative;
        .avatar {
          padding: 20rpx 0 0 40rpx;
          height: 120rpx;
          width: 120rpx;
        }
        .vip {
          padding: 32rpx 100rpx 0 0;
          width: 226rpx;
        }
        .rule {
          width: 146rpx;
          position: absolute;
          top: 26rpx;
          right: 21rpx;
        }
      }
      &__name {
        font-size: 30rpx;
        font-weight: bold;
        color: #e7703b;
        padding: 0rpx 20rpx 0rpx 50rpx;
        display: flex;
        align-items: center;
      }
      &__desc {
        font-size: 20rpx;
        font-weight: 400;
        color: #282828;
        padding-left: 37rpx;
      }
      &__bottom {
        display: flex;
        justify-content: flex-end;
        padding: 0 24rpx 0 40rpx;
        height: 60rpx;
        .referral {
          width: 100rpx;
          height: 36rpx;
          background: #49d2b4;
          border-radius: 18rpx;
          font-size: 24rpx;
          font-weight: 400;
          color: #ffffff;
          line-height: 36rpx;
          text-align: center;
          transform: translateY(-8rpx);
        }
        .label {
          line-height: 60rpx;
          font-size: 26rpx;
          font-weight: 400;
        }
      }
      .point {
        font-size: 48rpx;
        font-weight: bold;
        color: #c54f1e;
        padding-left: 6rpx;
        text-shadow: 0 4rpx 5rpx rgba(42, 41, 41, 0.15);
        background: linear-gradient(-17deg, #ff9000 0%, #ff6600 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
      &__growth {
        padding: 0 24rpx 0 40rpx;
        display: flex;
        justify-content: space-between;
        font-size: 20rpx;
        margin-top: 20rpx;
        .ubtn {
          img {
            width: 150rpx;
            height: 40rpx;
          }
        }
      }
    }
    .vip-equity {
      position: absolute;
      top: 300rpx;
      background-size: 100%;
      background-repeat: no-repeat;
      width: 720rpx;
      height: 1206rpx;
      padding: 180rpx 60rpx 0;
      box-sizing: border-box;
      &__box {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-start;
        align-content: center;
        width: 600rpx;
        row-gap: 50rpx;
      }
      &__item {
        height: 198rpx;
        width: 200rpx;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        position: relative;
        .icon {
          width: 126rpx;
          height: 126rpx;
          position: relative;
          img {
            width: 126rpx;
            height: 126rpx;
            position: absolute;
            top: 0;
            left: 0;
          }
        }
        .title {
          margin-top: 18rpx;
          font-size: 21rpx;
          height: 20rpx;
          width: 100%;
          text-align: center;
          font-weight: bold;
        }
        .over-mask {
          position: absolute;
          top: 35rpx;
          height: 150rpx;
          width: 150rpx;
          text-align: center;
          background-color: rgba(255, 255, 255, 0.65);
          border-radius: 50%;
          z-index: 999;
          display: flex;
          align-items: center;
          justify-content: center;
        }
      }
    }
    .bottom-wrapper {
      position: absolute;
      width: 100%;
      bottom: 20rpx;
      left: 0;
    }
  }

  .tab-box {
    width: 100%;
    background-color: #ffffff;
    height: 100rpx;
    padding: 20rpx 0 0rpx;
    border-bottom: solid 2rpx #ee781e;
  }
  .group-title {
    height: 60rpx;
    box-sizing: border-box;
    font-size: 20rpx !important;
    font-weight: 400;
    color: #56575b;
    display: flex;
    padding: 10rpx 24rpx;
    background-color: #ededed;
    justify-content: flex-end;
    align-items: center;
    span {
      padding-left: 10rpx;
    }
  }

  .tab-content {
    width: 702rpx;
    margin: 30rpx 24rpx;
    box-sizing: border-box;
    background-color: #ffffff;
    border-radius: 12rpx;
  }
  .integral-task {
    background-color: #f5f5f5;
    padding: 30rpx 0 0;
    &__list {
      margin-top: 15rpx;
      background-color: #ffffff;
      border-top-left-radius: 20rpx;
      border-top-right-radius: 20rpx;
      padding: 30rpx 24rpx 0;
    }
  }
}
::v-deep .u-tabs__wrapper__nav__line {
  display: none;
}
::v-deep .u-cell__value {
  font-size: 48rpx;
  font-weight: bold;
  color: #444444;
  line-height: 106px;
  background: linear-gradient(-17deg, #ffc363 0%, #ee781e 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.user-head__tuijianguan {
  position: absolute;
  width: 148rpx;
  height: 148rpx;
  border-radius: 999rpx;
  top: 4rpx;
  left: 34rpx;
  z-index: 9;
}
</style>
