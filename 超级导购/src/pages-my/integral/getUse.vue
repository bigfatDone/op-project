<template>
  <view class="integral-getuse">
    <view class="integral-getuse-head" @click.stop="$jumpTo('my-info')">
      <view class="left">
        <view><u-image width="120rpx" height="120rpx" :lazyLoad="false" shape="circle" :src="defaultHead"></u-image></view>
        <view class="referral" v-if="isReferral">推荐官</view>
      </view>
      <view class="center">
        <view class="userinfo">
          <view class="userinfo-name">{{ userInfo.name }}</view>
          <view class="userinfo-phone">{{ userInfo.mobile }}</view>
          <view class="userinfo-post op-nowrap">{{ positions }}</view>
        </view>
        <view class="userinfo-position">
          <sl-icon
            :label="orgInfo"
            labelPos="right"
            labelSize="22rpx"
            labelColor="#DDE4FF"
            space="14rpx"
            name="dianpufill"
            color="#fff"
            size="12"
          ></sl-icon>
        </view>
        <view class="integral-container">
          <view class="integral" @click.stop="changeTabs({ index: 0 })">
            <u-image width="30rpx" height="30rpx" :lazyLoad="false" :src="integralIcon"></u-image>
            <text class="text">{{ userScope }}积分</text>
          </view>
          <view class="tips" @click.stop="changeTabs({ index: 1 })">
            <u-icon name="question-circle" color="#b2ffee" size="26rpx"></u-icon>
            <text class="text">获取和兑换</text>
          </view>
        </view>
      </view>
      <view class="right">
        <view class="op-flex op-flex-end"><u-icon name="arrow-right" color="#FFF"></u-icon></view>
        <view class="op-m-t-40" @click.stop="handleImageModal()">
          <sl-icon name="erweima1" color="#FFF" size="32"></sl-icon>
        </view>
      </view>
    </view>
    <view class="integral-getuse-tabs" id="integralTabs">
      <u-tabs
        :current="tabsCurrent"
        :list="tabsList"
        @click="changeTabs"
        lineColor="#4378ff"
        :lineWidth="tabsList[tabsCurrent]['lineWidth']"
        :itemStyle="{ height: '100rpx', width: '50%', fontSize: '34rpx', padding: 0 }"
        :activeStyle="{ fontWeight: 500, color: '#4378ff' }"
      ></u-tabs>
    </view>
    <view class="integral-getuse-content">
      <view class="integral-activity" v-if="!tabsCurrent">
        <view class="integral-activity-advert" v-for="(item, index) in integralAdvertList" :key="index" @click="jumpToAdvert(item)">
          <view><u-image width="100%" height="292rpx" :src="item.picture"></u-image></view>
          <view class="title-box">
            <view class="title">{{ item.title }}</view>
            <view class="small-title">{{ item.subTitle }}</view>
          </view>
        </view>
        <view class="integral-activity-task" v-for="(item, index) in integralTaskList" :key="index">
          <view>
            <view class="icon">
              <sl-icon :name="item.icon" size="60rpx" color="#fff"></sl-icon>
            </view>
          </view>
          <view class="content op-flex-1">
            <view class="content-top">
              <view class="title">{{ item.title }}</view>
              <view class="integral">+{{ item.score }}积分</view>
            </view>
            <view class="content-bottom">
              <view class="title">{{ item.subTitle }}</view>
              <view class="btn-box" @click="jumpToShare">
                <view class="btn">去分享</view>
              </view>
            </view>
          </view>
        </view>
      </view>
      <sl-scroll-list
        ref="scrollList"
        :list="dataList"
        :total="total"
        :loading="loading"
        @reachBottom="reachBottom"
        :bottom="footHeight"
        :maxCount="1000"
        v-else
      >
        <view class="integral-records" slot="content" v-if="dataList.length">
          <view class="integral-records-li" v-for="(item, index) in dataList" :key="index">
            <!-- <view class="icon"><sl-icon name="tuijian" size="60rpx" color="#fff"></sl-icon></view> -->
            <view class="content">
              <view class="title">{{ item.remark }}</view>
              <view class="bottom">
                <view class="time">{{ $u.timeFormat(item.lastUpdateDt, 'yyyy/mm/dd hh:MM:ss') }}</view>
                <view class="integral" :class="{ plus: item.type === 'ACQUIRE', reduce: item.type === 'CONSUME' }">
                  {{ item.type === 'ACQUIRE' ? '+' : item.type === 'CONSUME' ? '-' : '' }}{{ item.score }}积分
                </view>
              </view>
            </view>
          </view>
        </view>
      </sl-scroll-list>
    </view>
    <view style="height: 130rpx" id="footHeight"></view>
    <view class="integral-foot">
      <view class="integral-foot-exchange" @click="jumpToUc">积分兑礼品</view>
    </view>
    <!-- 小程序码弹出窗 -->
    <u-modal :show="imageModalShow" :title="imageModalTitle" @confirm="imageModalShow = false">
      <template #default>
        <sl-image width="240rpx" height="240rpx" radius="8rpx" bg-color="d8d8d8" :src="imageModalUrl"></sl-image>
      </template>
    </u-modal>
  </view>
</template>

<script>
const websiteIds = {
  SIT: 'ae27c6a0aa9144469333ccae22aeb409',
  UAT: 'ae27c6a0aa9144469333ccae22aeb409',
  VER: 'e7dcd29c54994fd8b92c84f08dac20c8',
  PRO: '4e39046d294e49ca80ff77a542c93de5'
}
const arvertIds = {
  SIT: '1661986779291820033',
  UAT: '1661986779291820033',
  VER: '1661986779291820033',
  PRO: '1663923786364076033'
}
import { mapGetters } from 'vuex'
import { handlePath, isJSON, queryToObject } from '@/utils/tools'
import { DEFAULT_HEAD, INTEGRAL_ICON, OP_UC_MP_APPID } from '@/utils/_var'
import env from '@/utils/env'
export default {
  data() {
    return {
      defaultHead: DEFAULT_HEAD,
      integralIcon: INTEGRAL_ICON,
      // 是否推荐官
      isReferral: false,
      // 图片弹窗
      imageModalShow: false,
      // 图片弹窗标题
      imageModalTitle: '',
      // 图片弹窗展示图片
      imageModalUrl: '',
      // 名片信息
      callingCardInfo: null,
      tabsList: [
        { name: '赚积分', lineWidth: '90rpx' },
        { name: '积分记录', lineWidth: '120rpx' }
      ],
      tabsCurrent: 0,
      userScope: 0,
      total: 0,
      params: {
        pointsCategory: 'LUCKY_BEANS',
        userBizType: 'CUSTOMER',
        userId: '',
        pageNo: 1,
        pageSize: 20
      },
      dataList: [],
      loading: '',
      footHeight: 50,
      integralAdvertList: [],
      integralTaskList: []
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    orgInfo() {
      const orgName = this?.userInfo?.orgName
      const departmentName = this?.userInfo?.departmentName
      const isRepeat = !!orgName === departmentName
      return `${orgName || ''}${!isRepeat ? (departmentName ? ' - ' + departmentName : '') : ''}`
    },
    positions() {
      if (this.userInfo?.positionTypeName) {
        return this.userInfo.positionTypeName
      }
      const positions = this.userInfo?.positionList || []
      return positions.length ? positions[0].name : ''
    }
  },
  methods: {
    // 获取名片信息
    async getBizcard() {
      const { status, data } = await this.$http('callingCard/getBizcard', {})
      if (!status) {
        return
      }
      this.callingCardInfo = data || {}
    },
    // 图片弹窗处理
    handleImageModal() {
      const qrcode = this.callingCardInfo?.qrcode
      if (!qrcode) {
        return
      }
      this.imageModalTitle = '二维码'
      this.imageModalUrl = handlePath(qrcode)
      this.imageModalShow = true
    },
    changeTabs({ index }) {
      this.tabsCurrent = index
      if (index) {
        this.$nextTick(() => {
          this.$refs.scrollList.initScroll()
        })
      }
    },
    jumpToAdvert(item) {
      let url = item?.toMpRoute
      let params = { cmsId: item.id }
      if (item?.toMpRoute.indexOf('?') > -1) {
        const urlParams = item.toMpRoute.split('?')
        const paramsObj = queryToObject(urlParams[1])
        url = urlParams[0]
        params = { ...params, ...paramsObj }
      }
      this.$jumpTo({
        url,
        params
      })
    },
    jumpToShare() {
      this.$jumpTo('group-case')
    },
    jumpToUc() {
      uni.navigateToMiniProgram({
        appId: OP_UC_MP_APPID,
        path: 'pages/memberMall',
        extraData: {},
        envVersion: env.envVersion, // develop:开发版/trial:体验版/release:正式版
        // shortLink: '',
        success: () => {
          this.shareShow = false
          this.$emit('confirm')
        },
        fail: () => {},
        complete: () => {}
      })
    },
    async getFootHeight() {
      const footHeight = await this.$u.getRect('#footHeight')
      this.footHeight = footHeight.height
    },
    // cms数据
    async getCmsInfoPage() {
      try {
        // CMS环境配置
        const params = {
          infoType: 'info_article,info_vidio',
          pageNum: 1,
          pageSize: 20,
          searchKeyWords: '',
          categoryId: arvertIds[env.nodeEnvType],
          websiteId: websiteIds[env.nodeEnvType],
          liveStatus: '',
          isAnd: '1',
          sidx: '',
          sord: '',
          status: 1
        }
        const { status, data } = await this.$http('home/getCmsInfoPage', params, { hasToast: false })
        if (!status) {
          return
        }
        data.records &&
          data.records.length &&
          data.records.forEach((item) => {
            if (isJSON(item.extendValue)) {
              const extendValueObj = JSON.parse(item.extendValue)
              if (extendValueObj.keyword === 'advert') {
                this.integralAdvertList.push({
                  id: item.id,
                  title: item.title,
                  subTitle: extendValueObj.subTitle,
                  picture: handlePath(item.picture),
                  toMpRoute: extendValueObj.toMpRoute
                })
              } else {
                this.integralTaskList.push({
                  title: item.title,
                  subTitle: extendValueObj.subTitle,
                  score: extendValueObj.keyword,
                  page: extendValueObj.toMpRoute,
                  icon: extendValueObj.jumpHref,
                  picture: handlePath(item.picture)
                })
              }
            }
          })
        console.log(this.cmsInfo)
      } catch (error) {
        console.error('getCmsInfoPage error', error)
      }
    },
    async getReferralExists() {
      const { status, data } = await this.$http('user/getReferralExists', {
        advocateId: this.userInfo.id
      })
      if (!status) {
        return
      }
      this.isReferral = data
    },
    async getCustomercenter() {
      const { status, data } = await this.$http('user/getCustomercenter', {
        phone: this.userInfo.mobile
      })
      if (!status) {
        return
      }
      if (data) {
        this.params.userId = data.id
        await this.getUserScope()
        await this.getUserScopeRecords()
      }
    },
    async getUserScope() {
      const { status, data } = await this.$http('user/getIntegralUserPoints', {
        pointsCategory: 'LUCKY_BEANS',
        userBizType: 'CUSTOMER',
        userBizId: this.params.userId
      })
      if (!status) {
        return
      }
      this.userScope = data.score
    },
    async getUserScopeRecords(pageNo = 1) {
      pageNo === 1 && (this.dataList = [])
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      const { status, data } = await this.$http('user/pageIntegralCriteriaQuery', this.params)
      if (!status) {
        this.loading = 'error'
        return
      }
      this.loading = 'success'
      this.total = data.total
      if (!data.records.length) {
        this.dataList = []
      } else {
        this.dataList = pageNo === 1 ? data.records : this.dataList.concat(data.records)
      }
    },
    reachBottom() {
      this.getUserScopeRecords(this.params.pageNo + 1)
    }
  },
  async onLoad(query) {
    this.tabsCurrent = query.tab ? +query.tab : 0
    this.getFootHeight()
    if (+query.tab === 1) {
      this.$nextTick(() => {
        this.$refs.scrollList.initScroll()
      })
    }

    await this.getBizcard()
    await this.getCmsInfoPage()
    await this.getReferralExists()
    await this.getCustomercenter()
  }
}
</script>

<style lang="scss" scoped>
.integral-getuse {
  .integral-getuse-head {
    padding: 36rpx 32rpx;
    box-sizing: border-box;
    background: #4378ff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    .left {
      .referral {
        width: 100rpx;
        height: 36rpx;
        margin: 0 auto;
        background: #49d2b4;
        border-radius: 18rpx;
        font-size: 24rpx;
        font-weight: 400;
        color: #ffffff;
        line-height: 36rpx;
        text-align: center;
        transform: translateY(-8rpx);
      }
    }
    .center {
      flex: 1;
      padding-left: 25rpx;
      .userinfo {
        display: flex;
        align-items: center;
        .userinfo-name {
          font-size: 36rpx;
          font-weight: 500;
          color: #ffffff;
        }
        .userinfo-phone {
          margin: 0 12rpx;
          font-size: 24rpx;
          font-weight: 400;
          color: #dde4ff;
        }
        .userinfo-post {
          padding: 6rpx 16rpx;
          background: linear-gradient(180deg, #ffdb6c 0%, #ffb43a 100%);
          border-radius: 0rpx 19rpx 19rpx 19rpx;
          font-size: 24rpx;
          font-weight: 400;
          color: #ffffff;
          max-width: 150rpx;
        }
      }
      .userinfo-position {
        margin-top: 20rpx;
      }
      .integral-container {
        margin-top: 20rpx;
        display: flex;
        align-items: center;
        .integral {
          display: flex;
          align-items: center;
          margin-right: 28rpx;
          .text {
            font-size: 36rpx;
            color: #fff;
            font-weight: 500;
            margin-left: 8rpx;
          }
        }
        .tips {
          display: flex;
          align-items: center;
          .text {
            font-size: 24rpx;
            color: #b2ffee;
            margin-left: 8rpx;
          }
        }
      }
    }
  }
  .integral-getuse-tabs {
    background: #fff;
  }
  .integral-getuse-content {
    box-sizing: border-box;
    .integral-activity {
      padding: 24rpx;
      .integral-activity-advert {
        border-radius: 12rpx;
        background: #fff;
        overflow: hidden;
        margin-bottom: 24rpx;
        .title-box {
          padding: 24rpx;
          .title {
            font-size: 28rpx;
            font-weight: 500;
            color: #333;
          }
          .small-title {
            font-size: 24rpx;
            font-weight: 400;
            color: #999;
            margin-top: 12rpx;
          }
        }
      }
      .integral-activity-task {
        display: flex;
        background: #fff;
        padding: 34rpx 24rpx;
        border-radius: 12rpx;
        overflow: hidden;
        margin-bottom: 24rpx;
        .icon {
          width: 90rpx;
          height: 90rpx;
          box-sizing: border-box;
          background: #4378ff;
          border-radius: 12rpx;
          overflow: hidden;
          padding: 15rpx;
        }
        .content {
          padding-left: 24rpx;
          box-sizing: border-box;
          .content-top {
            display: flex;
            align-items: center;
            justify-content: space-between;
            .title {
              font-size: 28rpx;
              font-weight: 500;
              color: #333333;
            }
            .integral {
              text-align: right;
              width: 160rpx;
              font-size: 30rpx;
              font-weight: 500;
              color: #f19048;
            }
          }
          .content-bottom {
            display: flex;
            justify-content: space-between;
            margin-top: 12rpx;
            .title {
              flex: 1;
              font-size: 22rpx;
              font-weight: 400;
              color: #999999;
            }
            .btn-box {
              width: 160rpx;
              margin-left: 24rpx;
              text-align: right;
              .btn {
                display: inline-block;
                padding: 14rpx 24rpx;
                background: #4378ff;
                border-radius: 30rpx;
                color: #fff;
                font-size: 28rpx;
              }
            }
          }
        }
      }
    }
    .integral-records {
      padding: 24rpx;
      overflow: hidden;
      .integral-records-li {
        display: flex;
        margin-bottom: 24rpx;
        padding: 34rpx 24rpx;
        overflow: hidden;
        background: #fff;
        border-radius: 12rpx;
        .icon {
          width: 90rpx;
          height: 90rpx;
          box-sizing: border-box;
          background: #4378ff;
          border-radius: 12rpx;
          overflow: hidden;
          padding: 15rpx;
        }
        .content {
          flex: 1;
          padding-left: 24rpx;
          .title {
            font-size: 28rpx;
            font-weight: 500;
            color: #333333;
          }
          .bottom {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-top: 20rpx;
            .time {
              font-size: 24rpx;
              font-weight: 400;
              color: #999999;
            }
            .integral {
              font-size: 30rpx;
              font-weight: 500;
            }
            .plus {
              color: #f19048;
            }
            .reduce {
              color: #49d2b4;
            }
          }
        }
      }
    }
  }
  .integral-foot {
    position: fixed;
    bottom: 30rpx;
    left: 0;
    width: 100%;
    height: 100rpx;
    padding: 0 34rpx;
    box-sizing: border-box;
    .integral-foot-exchange {
      height: 100rpx;
      line-height: 100rpx;
      background: #4378ff;
      border-radius: 50rpx;
      text-align: center;
      color: #fff;
      font-size: 34rpx;
      font-weight: 600;
    }
  }
}
</style>
