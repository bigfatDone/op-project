<template>
  <!-- 浮动图标：快速设计、快速报价 -->
  <div :class="systemInfo.osName === 'ios' ? 'safe-ios' : 'android'">
    <div class="float-icons">
      <div class="icon-panel icon-panel-border op-flex-column op-flex-xy-center" @click="jumpTo('dingbu')" v-if="showTopBtnStatus">
        <div class="small-icon">
          <sl-icon name="dingbu" size="48rpx"></sl-icon>
        </div>
        <div class="op-nowrap small-name">顶部</div>
      </div>
      <div
        class="icon-panel icon-panel-border op-flex-column op-flex-xy-center"
        @click="jumpTo('yanshi')"
        v-if="fromPage != 'chanpin' && fromPage != 'wenzhang'"
      >
        <div class="small-icon">
          <sl-icon name="pc" size="48rpx"></sl-icon>
        </div>
        <div class="op-nowrap small-name">投屏演示</div>
      </div>
      <div
        v-if="designParams && designParams.aiDesignId && fromPage != 'chanpin' && fromPage != 'wenzhang'"
        class="icon-panel icon-panel-border op-flex-column op-flex-xy-center"
        @click="jumpTo('kuaisubuju')"
      >
        <div class="small-icon">
          <sl-icon name="shejijingli-" size="48rpx"></sl-icon>
        </div>
        <div class="op-nowrap small-name">智能设计</div>
      </div>
      <div
        class="icon-panel icon-panel-border op-flex-column op-flex-xy-center"
        @click="jumpTo('kuaisubaojia')"
        v-if="showFastPrice && fromPage != 'chanpin' && fromPage != 'wenzhang'"
      >
        <div class="small-icon">
          <sl-icon name="jisuanqi" size="48rpx"></sl-icon>
        </div>
        <!-- <div class="small-icon iconfont icon-kuaisubaojia"></div> -->
        <div class="op-nowrap small-name">快速报价</div>
      </div>
      <div class="icon-panel icon-panel-border op-flex-column op-flex-xy-center" @click="jumpToFavorite" v-if="fromPage != 'wenzhang'">
        <template v-if="!tianjia">
          <div class="small-icon">
            <sl-icon name="ziyuan34" size="48rpx"></sl-icon>
          </div>
          <div class="op-nowrap small-name">喜欢列表</div>
          <div
            class="bager"
            v-if="favoriteJustAdded.length"
            :class="{ small: favoriteJustAdded.length < 10, normal: favoriteJustAdded.length > 10 && favoriteJustAdded.length < 100 }"
          >
            <div class="bager-text">{{ favoriteJustAdded.length > 99 ? '99+' : favoriteJustAdded.length }}</div>
          </div>
        </template>

        <div v-if="tianjia" class="tianjia icon-panel op-flex op-flex-xy-center">
          <!-- <u-icon name="email-fill" color="#FFFFFF" size="28"></u-icon> -->
          <sl-icon name="yixihuan" size="28rpx" color="red"></sl-icon>
          <span>+1</span>
        </div>
        <!-- <div v-if="yichu" class="yichu icon-panel op-flex-column op-flex-xy-center">
          <u-icon name="email-fill" color="#FFFFFF" size="28"></u-icon>
        </div> -->
      </div>
      <div class="icon-panel icon-panel-no-border op-flex-column op-flex-xy-center">
        <u-loading-icon v-if="loading"></u-loading-icon>
        <view v-else @click="jumpTo('dingyue')">
          <div class="small-icon op-flex-x-center" :class="subscribed ? 'op-color-main' : ''">
            <sl-icon name="dingyue" size="48rpx"></sl-icon>
          </div>
          <div class="op-nowrap small-name" :class="subscribed ? 'op-color-main' : ''">{{ subscribed ? '已订阅' : '订阅' }}</div>
        </view>
      </div>
    </div>
    <!-- 蒙版 -->
    <div class="mask mask-bg" v-if="showMaskStayus">
      <view class="op-p-x-80 op-color-fff mask-content">
        <view class="mask-title">
          <p class="mask-title-small">点击订阅，即可预约“素材上新”通知</p>
          <p class="mask-title-small">第一时间获取最新素材</p>
          <p class="op-p-t-20 op-p-b-60 mask-title-blue">快来订阅吧！</p>
        </view>
        <view class="op-font-base">
          <view>
            <view class="op-flex op-flex-xy-center op-p-b-30">
              <u--image :src="imgConfig.one" width="180px" height="205px"></u--image>
            </view>
          </view>
          <view>
            <view class="op-flex op-flex-xy-center op-p-b-50">
              <u--image :src="imgConfig.two" width="270px" height="210px"></u--image>
            </view>
            <view class="arrows">
              <u--image :src="imgConfig.arrows" width="60px" height="49px"></u--image>
            </view>
          </view>
          <view class="click">
            <u--image :src="imgConfig.click" width="80px" height="73px"></u--image>
          </view>
          <view class="op-flex-x-center op-m-t-50">
            <span @click="closeMask" class="mask-btn">我知道了</span>
          </view>
        </view>
      </view>
    </div>
    <div class="mask" v-if="showPopUp">
      <view class="mask-img op-flex-xy-center" :style="{ top: fromPage === 'chanpin' || fromPage === 'wenzhang' ? '120rpx' : '250rpx' }">
        <u--image :src="imgConfig.mask" width="340px" height="159px"></u--image>
      </view>
    </div>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import { objectToQuery, btnCollector, /* judgeRole, */ objectToStyle } from '@/utils/tools'
import { CUSTOMER_TOKEN } from '@/utils/_var'
import env from '@/utils/env'
import weixin from '@/libs/weixin.js'

export default {
  props: {
    // 智能设计参数
    designParams: {
      type: Object,
      default: () => null
    },
    // 快速报价参数
    quoteParams: {
      type: Object,
      default: () => null
    },
    biType: {
      type: String,
      default: ''
    },
    // 是否显示快速报价
    showFastPrice: {
      type: Boolean,
      default: true
    },
    showTopBtn: {
      type: Boolean,
      default: false
    },
    fromPage: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      show: true,
      tianjia: false,
      yichu: false,
      // 智能设计
      designPermission: false,
      showMaskStayus: false,
      topic: '',
      tmplIds: [],
      subscribed: false, //是否已订阅
      showPopUp: false,
      imgConfig: {
        one: `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/mask/one.png`,
        two: `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/mask/two.png`,
        mask: `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/mask/mask.png`,
        click: `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/mask/click.png`,
        arrows: `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/mask/arrows.png`
      },
      businessType: 'mtds_superguide-article-product-case_new_view',
      businessCode: 'pages-case/case/info/index_view',
      loading: true
    }
  },
  computed: {
    ...mapGetters(['favoriteJustAdded', 'userInfo', 'systemInfo']),
    // 登录用户为集团人员 并且不在营销线下
    isGroupNotMarketingLine() {
      return this?.userInfo?.isGroupNotMarketingLine
    },
    yanshiStyle() {
      return objectToStyle({
        opacity: '1',
        bottom: this.designParams?.aiDesignId ? '450rpx' : '300rpx'
      })
    },
    showTopBtnStatus() {
      return this.showTopBtn
    }
  },
  watch: {
    ['favoriteJustAdded.length'](nv, ov) {
      if (nv === ov + 1) {
        // 添加时
        this.tianjia = true
        setTimeout(() => {
          this.tianjia = false
        }, 600)
      } else if (ov === nv + 1) {
        // 移除时
        this.yichu = true
        setTimeout(() => {
          this.yichu = false
        }, 1000)
      }
    }
  },
  mounted() {
    // 如果存在C端token 则跳过登录验证
    const customerToken = this.$storage.getItem(CUSTOMER_TOKEN)
    if (!customerToken) {
      this.getMaskStatus()
      this.getUcPermission()
    }
  },
  destroyed() {
    if (this.showMaskStayus) {
      this.$http('home/saveOperation', { operateType: 'view', businessType: this.businessType, businessCode: this.businessCode })
    }
  },
  methods: {
    ...mapActions(['getListMenuByAccount']),
    // 关闭蒙版
    closeMask() {
      //记录蒙版是否已阅
      this.$http('home/saveOperation', { operateType: 'view', businessType: this.businessType, businessCode: this.businessCode }).then(
        (res) => {
          const { status } = res
          if (status) {
            this.showMaskStayus = false
            this.$emit('showMask', false)
          }
        }
      )
    },
    biCollectFn() {
      if (this.biType) {
        btnCollector(`sale-tool-${this.biType}-detail-click`)
      }
    },
    jumpToFavorite() {
      this.biCollectFn()
      this.$jumpTo({
        name: 'customer-favorite',
        params: { biType: this.biType }
      })
    },
    // 引导打开设置
    showModal() {
      const that = this
      uni.showModal({
        title: '是否重新授权消息订阅功能',
        success(res) {
          if (res.confirm) {
            uni.openSetting({
              success(res) {
                if (res.subscriptionsSetting) {
                  that.$Toast('开启权限成功')
                }
              },
              fail() {
                that.$Toast('开启权限失败')
              }
            })
          } else if (res.cancel) {
            that.$Toast('拒绝开启订阅权限')
          }
        }
      })
    },
    // 处理订阅
    dealDingyue(falg = true) {
      const that = this
      if (falg) {
        that.showPopUp = true
      }
      uni.requestSubscribeMessage({
        tmplIds: that.tmplIds,
        async success(res) {
          console.log(res)
          const topic = that.topic
          if (res[that.tmplIds] === 'accept') {
            const { status } = await that.$http('case/messageSubscription', { topic })
            if (status) {
              that.$Toast('订阅成功')
              that.subscribed = true
            }
          }
        },
        fail() {
          // that.$Toast('拒绝了')
          that.showPopUp = false
        },
        complete() {
          that.showPopUp = false
        }
      })
    },
    jumpTo(type) {
      switch (type) {
        case 'kuaisubuju': // 智能设计
          this.jumpToDesign()
          break
        case 'kuaisubaojia': // 快速报价
          this.jumpToQuoted()
          break
        case 'yanshi': // 演示
          this.$emit('yanshi')
          break
        case 'dingbu': // 返回顶部
          this.$emit('scrollToTop')
          break
        case 'dingyue': // 订阅
          this.showPopUp = false
          if (this.subscribed) {
            return
          }
          // eslint-disable-next-line no-case-declarations
          const that = this

          uni.getSetting({
            withSubscriptions: true,
            success(alwaysRes) {
              console.log(alwaysRes)
              if (!alwaysRes.subscriptionsSetting.mainSwitch) {
                //后台封禁了//引导用户打开权限
                // that.showModal()
              } else {
                console.log(alwaysRes.subscriptionsSetting.itemSettings)
                //后台未封禁//alwaysRes.subscriptionsSetting.itemSettings != null 是检测订阅消息中是否有始终保持不再通知的选项
                if (alwaysRes.subscriptionsSetting.itemSettings != null && alwaysRes.subscriptionsSetting.itemSettings[that.tmplIds]) {
                  console.log(alwaysRes.subscriptionsSetting.itemSettings[that.tmplIds])
                  if (alwaysRes.subscriptionsSetting.itemSettings[that.tmplIds] === 'accept') {
                    that.dealDingyue(false)
                  } else {
                    // that.showModal()
                  }
                  return
                } else {
                  that.dealDingyue()
                }
              }
            }
          })

          break
        default:
      }
    },
    //获取蒙版是否展示
    async getMaskStatus() {
      if (this.fromPage === 'wenzhang' || this.fromPage === 'chanpin') {
        if (this.fromPage === 'chanpin') {
          this.tmplIds = [weixin.wxTmplIds.product]
          this.topic = 'SAVED_PRODUCT'
        } else {
          this.tmplIds = [weixin.wxTmplIds.article]
          this.topic = 'SAVED_ARTICLE'
        }
      } else {
        this.tmplIds = [weixin.wxTmplIds.case]
        this.topic = 'SAVED_CASE'
      }
      this.loading = true
      this.$http('home/getOperation', { businessType: this.businessType, businessCode: this.businessCode }).then((res) => {
        const { status, data } = res
        this.loading = false
        if (status && !data) {
          this.showMaskStayus = !data
          this.$emit('showMask', !data)
        }
      })
      const { status, data } = await this.$http('case/getMessageSubscription', { topic: this.topic })
      if (status) {
        this.subscribed = data
      }
    },
    // 获取UC配置权限
    async getUcPermission() {
      const designPermission = await this.getListMenuByAccount({
        menuPermission: 'sale-tool-frontend/design',
        treeFlag: false,
        filterRangeFlag: true
      })
      this.designPermission = designPermission && designPermission.length
    },
    // 跳转到智能设计
    async jumpToDesign() {
      this.biCollectFn()
      if (!this.designParams.aiDesignId) {
        // this.$Toast('本案例未支持智能设计')
        return
      }

      // 判断是否存在UC配置权限
      if (!this.isGroupNotMarketingLine && !this.designPermission) {
        this.$Toast('功能正在开发中，敬请期待')
        return
      }

      // 集团人员非营销线下的账号需要判断角色是否存在
      let roleResult = false
      if (this.isGroupNotMarketingLine) {
        // roleResult = judgeRole('SALE-TOOL-GROUP-ZNSJ')
        roleResult = true
      } else {
        roleResult = true
      }
      if (!roleResult) {
        this.$Toast('您暂无权限查看，请OA发送邮件给何运兰申请开通。')
        return
      }

      btnCollector('sale-tool-sidebar-design')

      const designParams = { hideHome: 'yes', caseId: this.designParams.caseId }
      const h5Url = `${env.aiDesignUrl}/#/design/draw-room?${objectToQuery(designParams)}`
      this.$jumpTo({
        name: 'h5',
        params: {
          page: encodeURIComponent(`${h5Url}`),
          title: '智能设计',
          opCollectId: 'sale-tool-page-h5-zhinengsheji'
        }
      })
    },
    // 跳转到快速报价
    async jumpToQuoted() {
      // 集团人员非营销线下的账号需要判断角色是否存在
      let roleResult = false
      if (this.isGroupNotMarketingLine) {
        // roleResult = judgeRole('SALE-TOOL-GROUP-KSBJ')
        roleResult = true
      } else {
        roleResult = true
      }
      if (!roleResult) {
        this.$Toast('您暂无权限查看，请OA发送邮件给何运兰申请开通。')
        return
      }

      this.biCollectFn()
      btnCollector('sale-tool-sidebar-quote')

      this.$jumpTo({
        // name: url,
        name: 'quoted-transition',
        params: this.quoteParams
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.float-icons {
  position: fixed;
  right: $uni-spacing-row-lg;
  z-index: 101;
  padding: 18rpx 4rpx;
  border-radius: 50rpx;
  background: #ffffffe0;
}
.icon-panel {
  // position: absolute;
  min-width: 96rpx;
  min-height: 80rpx;
  // right: 0;
  // bottom: 0;
  border-radius: 100%;
  // background-color: #4378ff;
  color: #333;
  font-size: 24rpx;
  line-height: 26rpx;
  transition: all 0.2s;
  position: relative;
  .small-name {
    transform: scale(0.9);
  }
  .op-p-x-10 {
    width: 70rpx;
  }
  &-border {
    margin-bottom: 16rpx;
    min-height: 96rpx;
    .small-name {
      padding-bottom: 14rpx;
    }
    &::after {
      content: '';
      display: block;
      height: 1rpx;
      width: 70rpx;
      background: #999;
    }
  }
}
.yanshi {
  opacity: 0;
}
.kuaisubuju {
  opacity: 1;
  bottom: 300rpx;
}
.kuaisubaojia {
  opacity: 1;
  bottom: 150rpx;
}
.xihuanliebiao {
  bottom: 150;
}
.small-icon {
  font-size: 48rpx;
  line-height: 48rpx;
  margin-bottom: 5rpx;
  text-align: center;
}

.icon-jichugongneng {
  position: relative;
  bottom: 5rpx;
  font-size: 60rpx;
  line-height: 60rpx;
}
.bager {
  background-color: red;
  position: absolute;
  right: 16rpx;
  top: -6rpx;
  border-radius: 50%;
  font-size: 20rpx;
  color: white;
  line-height: 36rpx;
  width: 36rpx;
  height: 36rpx;
  text-align: center;
  &.small {
    line-height: 20rpx;
    width: 20rpx;
    height: 20rpx;
  }
  &.normal {
    line-height: 24rpx;
    width: 24rpx;
    height: 24rpx;
  }
  &-text {
    transform: scale(0.8);
  }
}

@keyframes tianjia {
  0% {
    opacity: 0;
    right: 150rpx;
  }
  25% {
    opacity: 1;
    right: 150rpx;
  }
  100% {
    opacity: 0;
    right: 0;
  }
}
@keyframes contxtRotate {
  from {
    transform: rotateY(180deg);
    opacity: 1;
  }

  to {
    transform: rotateY(0deg);
    opacity: 1;
  }
}

.tianjia {
  animation: contxtRotate 0.3s ease-in;
  animation-fill-mode: forwards;

  // animation-name: tianjia;
  // animation-duration: 0.8s;
  // animation-fill-mode: backwards;
  // animation-iteration-count: 1;

  right: 0;
  opacity: 0;
  bottom: 14rpx;
  color: red;
}
@keyframes yichu {
  0% {
    opacity: 0;
    right: 0;
  }
  25% {
    opacity: 1;
    right: 150rpx;
  }
  100% {
    opacity: 0;
    right: 150rpx;
  }
}

.yichu {
  animation-name: yichu;
  animation-duration: 0.8s;
  animation-fill-mode: backwards;
  animation-iteration-count: 1;
  right: 0;
  opacity: 0;
  bottom: 0;
}
.safe-ios {
  .float-icons {
    bottom: 200rpx;
  }
  .mask-content {
    bottom: 160rpx;
  }
}
.android {
  .float-icons {
    bottom: 130rpx;
  }
  .mask-content {
    bottom: 100rpx;
  }
}
.mask {
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  height: 100vh;
  z-index: 999;
  &.mask-bg {
    background: #000000b3;
  }
  &-content {
    position: fixed;
    width: calc(100% - 160rpx);
    .click {
      position: absolute;
      right: -20rpx;
      bottom: 10rpx;
    }
    .arrows {
      position: absolute;
      right: 74rpx;
      bottom: 160rpx;
    }

    .setp {
      border-radius: 40rpx;
      border: 1px solid $u-primary;
      padding: 0 16rpx;
      background: #00000066;
      color: white;
    }
  }
  &-title {
    font-weight: 600;
    text-align: center;
    font-style: italic;
    &-small {
      font-size: 26rpx;
    }
    &-blue {
      color: #1bc1f6;
    }
  }
  &-btn {
    border-radius: 50rpx;
    border: 1rpx solid #fff9;
    padding: 7px 120rpx;
    background: #00000066;
    color: white;
  }
  &-img {
    position: fixed;
    width: 100%;
  }
}
</style>
