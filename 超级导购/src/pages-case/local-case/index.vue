<template>
  <view>
    <!-- <sl-navbar searchType="DESIGN_CASE"></sl-navbar> -->
    <div class="op-bg-fff op-p-x-lg op-p-t-base">
      <u-scroll-list :indicator="false">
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
      </u-scroll-list>
    </div>
    <view id="caseScrollList">
      <view v-show="tabChecked === 0">
        <FindFloor ref="findFloorRef"></FindFloor>
      </view>
      <view v-show="tabChecked === 1">
        <LocalCase ref="localCaseRef"></LocalCase>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import LocalCase from './find-case/index.vue'
import FindFloor from './find-floor/index.vue'
export default {
  components: { LocalCase, FindFloor },
  data() {
    return {
      query: {},
      scrollHeight: 0,
      dataList: [],
      tabList: [
        {
          icon: 'loupan',
          name: '按楼盘显示',
          val: 0
        },
        {
          icon: 'anli',
          name: '按案例显示',
          val: 1
        }
      ],
      tabChecked: 0
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    tabListClick(item) {
      this.tabChecked = item.val
      if (this.tabChecked === 0) {
        this.$refs.findFloorRef.init(this.query)
      } else {
        this.$refs.localCaseRef.init(this.query)
      }
    },
    async getScrollHeight() {
      const caseScrollList = await this.$u.getRect('#caseScrollList')
      this.scrollHeight = caseScrollList.top
    }
  },
  async onLoad(query) {
    this.query = this.$deepClone(query)
    this.tabChecked = 0
    this.$nextTick(async () => {
      await this.getScrollHeight()
    })
    this.$refs.findFloorRef.init(this.query)
  }
}
</script>

<style lang="scss" scoped>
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
