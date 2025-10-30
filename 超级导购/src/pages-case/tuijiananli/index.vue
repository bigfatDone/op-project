<template>
  <view class="op-height-100vh op-flex-column">
    <sl-navbar searchType="DESIGN_CASE"></sl-navbar>
    <div id="page-tab" class="page-tab op-flex-y-center op-flex-around op-bg-fff">
      <div
        class="page-tab-item"
        :class="{ active: item.val === currentPage }"
        @click="pageListChange(item)"
        v-for="item in pageList"
        :key="item.val"
      >
        {{ item.name }}
      </div>
    </div>

    <view class="page-content op-flex-1 op-flex-shrink" v-show="currentPage === 0">
      <GroupCase ref="GroupCase" @currentBrandChange="currentBrandChange" :navBoxHeight="chargingMaskTop"></GroupCase>
    </view>
    <view class="page-content op-flex-1 op-flex-shrink" v-show="currentPage === 1">
      <GuileituijianCase ref="GuileituijianCase"></GuileituijianCase>
    </view>
    <FindpageSharePopup :shareData="shareData" v-if="currentPage === 0"></FindpageSharePopup>
    <sl-b-charging-mask :top="chargingMaskTop"></sl-b-charging-mask>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import GroupCase from '../group-case/index.vue'
import GuileituijianCase from '../guileituijian-case/index.vue'
import FindpageSharePopup from '@/root-components/findpage-share-popup'
export default {
  components: { GroupCase, GuileituijianCase, FindpageSharePopup },
  data() {
    return {
      query: {},
      dataList: [],
      currentPage: 0,
      pageList: [
        { name: '精品案例', val: 0 },
        { name: '定制柜类', val: 1 }
      ],
      currentBrand: '',
      chargingMaskTop: 0
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    shareData() {
      return {
        fromFindpageToModule: 'group-case',
        isOboli: this.currentBrand === 'brand_oboli' ? 'yes' : '',
        isOboni: this.currentBrand === 'brand_oboni' ? 'yes' : ''
      }
    }
  },
  methods: {
    currentBrandChange(e) {
      this.currentBrand = e
    },
    pageListChange(e) {
      // console.log('pageListChange', e)
      this.currentPage = e.val
      if (this.currentPage === 0) {
        this.$refs.GroupCase.init(this.query)
      } else {
        this.$refs.GuileituijianCase.init(this.query)
      }
    },
    // 初始化滚动组件高度
    initChargingMask(retryTimes = 0) {
      //想要获取高度的元素名（class/id）
      const titleH = uni.createSelectorQuery().in(this).select('#page-tab')
      if (!titleH) {
        // 如没有找到元素，0.2秒后重试，最多重试3次
        if (retryTimes >= 3) {
          return
        }
        setTimeout(() => {
          this.initChargingMask(retryTimes + 1)
        }, 200)
        return
      }
      titleH
        .boundingClientRect((data) => {
          console.log('titleH', data)
          this.chargingMaskTop = data?.bottom || 0
          // this.scrollListHeight = this.systemInfo.windowHeight - top - this.bottom - this.headerHeight + 'px'
          //计算高度：元素高度=窗口高度-元素距离顶部的距离（data.top）
        })
        .exec()
    }
  },
  onReady() {},
  async onLoad(query) {
    this.query = {
      ...this.$deepClone(query),
      isComponent: true
    }
    this.initChargingMask()
    this.$nextTick(() => {
      if (this.query.currentPage !== undefined) {
        this.currentPage = Number(this.query.currentPage)
      }
      if (this.currentPage === 0) {
        this.$refs.GroupCase && this.$refs.GroupCase.init(this.query)
      } else {
        this.$refs.GuileituijianCase && this.$refs.GuileituijianCase.init(this.query)
      }
    })
  }
}
</script>

<style lang="scss" scoped>
.page-content {
  height: 0;
}
.page-tab {
  position: relative;
  z-index: 1100;
}
.page-tab-item {
  position: relative;
  line-height: 84rpx;
  font-family: PingFangSC-Medium;
  font-weight: 500;
  font-size: 30rpx;
  color: #4e4e4e;
  &.active {
    color: #4378ff;
    &::after {
      content: '';
      position: absolute;
      left: 50%;
      bottom: 8rpx;
      transform: translateX(-50%);
      width: 40rpx;
      height: 6rpx;
      background: #4378ff;
      border-radius: 4rpx;
    }
  }
}
.local-case-tabs {
  width: 100%;
  border-radius: 40px;
  .local-case-tabs-item {
    width: 50%;
    height: 64rpx;
    line-height: 64rpx;
    background: rgba(215, 222, 255, 0.5);
    font-size: 28rpx;
    font-weight: 400;
    color: #333;
    text-align: center;
    &.active {
      background: rgba(67, 120, 255, 0.8);
      font-weight: 500;
      color: #fff;
    }
    &.tabs0 {
      border-radius: 40px 0px 0px 40px;
    }
    &.tabs1 {
      border-radius: 0px 40px 40px 0px;
    }
  }
}
</style>
