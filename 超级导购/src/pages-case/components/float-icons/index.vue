<template>
  <!-- 浮动图标：快速设计、快速报价 -->
  <div class="float-icons">
    <div class="xihuanliebiao icon-panel op-flex-column op-flex-xy-center" @click="jumpToFavorite">
      <u-icon name="order" color="#FFFFFF" size="20"></u-icon>
      <div class="op-nowrap small-name">喜欢列表</div>
      <div class="bager" v-if="favoriteJustAdded.length">{{ favoriteJustAdded.length > 99 ? '99+' : favoriteJustAdded.length }}</div>

      <div v-if="tianjia" class="tianjia icon-panel op-flex-column op-flex-xy-center">
        <u-icon name="email-fill" color="#FFFFFF" size="28"></u-icon>
      </div>
      <div v-if="yichu" class="yichu icon-panel op-flex-column op-flex-xy-center">
        <u-icon name="email-fill" color="#FFFFFF" size="28"></u-icon>
      </div>
    </div>
    <div class="kuaisubaojia icon-panel op-flex-column op-flex-xy-center" @click="jumpTo('kuaisubaojia')">
      <div class="small-icon iconfont icon-kuaisubaojia"></div>
      <div class="op-nowrap small-name">快速报价</div>
    </div>
    <div v-if="designParams.aiDesignId" class="kuaisubuju icon-panel op-flex-column op-flex-xy-center" @click="jumpTo('kuaisubuju')">
      <div class="small-icon iconfont icon-kuaisubuju"></div>
      <div class="op-nowrap small-name">智能设计</div>
    </div>
    <div class="yanshi icon-panel op-flex-column op-flex-xy-center" @click="jumpTo('yanshi')" :style="yanshiStyle">
      <div class="small-icon iconfont icon-pc"></div>
      <div class="op-nowrap small-name">投屏演示</div>
    </div>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import { objectToQuery, btnCollector, /* judgeRole, */ objectToStyle } from '@/utils/tools'
import env from '@/utils/env'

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
    }
  },
  data() {
    return {
      show: true,
      tianjia: false,
      yichu: false,
      // 智能设计
      designPermission: false
    }
  },
  computed: {
    ...mapGetters(['favoriteJustAdded', 'userInfo']),
    // 登录用户为集团人员 并且不在营销线下
    isGroupNotMarketingLine() {
      return this?.userInfo?.isGroupNotMarketingLine
    },
    yanshiStyle() {
      return objectToStyle({
        opacity: '1',
        bottom: this.designParams?.aiDesignId ? '450rpx' : '300rpx'
      })
    }
  },
  watch: {
    ['favoriteJustAdded.length'](nv, ov) {
      if (nv === ov + 1) {
        // 添加时
        this.tianjia = true
        setTimeout(() => {
          this.tianjia = false
        }, 1000)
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
    this.getUcPermission()
  },
  methods: {
    ...mapActions(['getListMenuByAccount']),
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
        default:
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
  bottom: 260rpx;
}
.icon-panel {
  position: absolute;
  width: 100rpx;
  height: 100rpx;
  right: 0;
  bottom: 0;
  border-radius: 100%;
  background-color: #4378ff;
  color: #ffffff;
  font-size: 20rpx;
  line-height: 22rpx;
  transition: all 0.2s;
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
  font-size: 36rpx;
  line-height: 36rpx;
  margin-bottom: 5rpx;
}
.small-name {
  transform: scale(0.8);
}
.icon-jichugongneng {
  position: relative;
  bottom: 5rpx;
  font-size: 60rpx;
  line-height: 60rpx;
}
.bager {
  height: 24rpx;
  line-height: 24rpx;
  background-color: red;
  position: absolute;
  right: 0;
  top: 0;
  border-radius: 12rpx;
  font-size: 20rpx;
  padding: 4rpx 8rpx;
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

.tianjia {
  animation-name: tianjia;
  animation-duration: 0.8s;
  animation-fill-mode: backwards;
  animation-iteration-count: 1;
  right: 0;
  opacity: 0;
  bottom: 0;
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
</style>
