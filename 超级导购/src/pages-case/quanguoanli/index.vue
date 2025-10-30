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
    <div v-show="currentPage === 1" class="op-bg-fff op-p-x-lg op-p-t-base">
      <view class="local-case-tabs op-flex-y-center">
        <view
          class="local-case-tabs-item"
          v-for="(item, index) in tabList"
          :key="index"
          :class="{ active: item.val === tabChecked, tabs0: item.val === 0, tabs1: item.val === 1 }"
          @click="tabListClick(item)"
        >
          <view class="op-flex op-flex-center">
            <sl-icon
              :name="item.icon"
              size="24rpx"
              label-size="24rpx"
              color="#666"
              :customStyle="{ color: item.val === tabChecked ? '#fff' : '#666' }"
              style="display: flex; margin-right: 10rpx"
            ></sl-icon>
            {{ item.name }}
          </view>
        </view>
      </view>
    </div>

    <view class="page-content op-flex-1 op-flex-shrink" v-show="currentPage === 0">
      <NationalCase ref="nationalCaseRef"></NationalCase>
    </view>
    <view class="page-content op-flex-1 op-flex-shrink" v-show="currentPage === 1 && tabChecked === 0">
      <FindFloor ref="findFloorRef"></FindFloor>
    </view>
    <view class="page-content op-flex-1 op-flex-shrink" v-show="currentPage === 1 && tabChecked === 1">
      <LocalCase ref="localCaseRef"></LocalCase>
    </view>
    <sl-b-charging-mask :top="chargingMaskTop"></sl-b-charging-mask>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import NationalCase from '../national-case/index.vue'
import LocalCase from '../local-case/find-case/index.vue'
import FindFloor from '../local-case/find-floor/index.vue'
export default {
  components: { NationalCase, LocalCase, FindFloor },
  data() {
    return {
      query: {},
      dataList: [],
      currentPage: 0,
      pageList: [
        { name: '全国案例', val: 0 },
        { name: '本地案例', val: 1 }
      ],
      tabList: [
        { icon: 'loupan', name: '按楼盘显示', val: 0 },
        { icon: 'anli', name: '按案例显示', val: 1 }
      ],
      tabChecked: 0,
      chargingMaskTop: 0
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    pageListChange(e) {
      // console.log('pageListChange', e)
      this.currentPage = e.val
      if (this.currentPage === 0) {
        this.$refs.nationalCaseRef.init(this.query)
      } else if (this.tabChecked === 0) {
        this.$refs.findFloorRef.init(this.query)
      } else {
        this.$refs.localCaseRef.init(this.query)
      }
    },
    tabListClick(item) {
      this.tabChecked = item.val
      if (this.tabChecked === 0) {
        this.$refs.findFloorRef.init(this.query)
      } else {
        this.$refs.localCaseRef.init(this.query)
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
  async onLoad(query) {
    this.query = {
      ...this.$deepClone(query),
      isComponent: true
    }
    this.tabChecked = 0
    this.initChargingMask()

    this.$nextTick(() => {
      if (query.currentPage !== undefined) {
        this.currentPage = Number(query.currentPage)
      }
      if (query.tabChecked !== undefined) {
        this.tabChecked = Number(query.tabChecked)
      }
      if (this.currentPage === 0) {
        this.$refs.nationalCaseRef && this.$refs.nationalCaseRef.init(this.query)
      } else if (this.tabChecked === 0) {
        this.$refs.findFloorRef && this.$refs.findFloorRef.init(this.query)
      } else {
        this.$refs.localCaseRef && this.$refs.localCaseRef.init(this.query)
      }
    })
  }
}
</script>

<style lang="scss" scoped>
.page-content {
  height: 0;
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
