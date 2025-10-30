<template>
  <view>
    <sl-navbar searchType="DESIGN_CASE"></sl-navbar>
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
              {{ item.name }}
            </view>
          </view>
        </view>
      </u-scroll-list>
    </div>
    <!-- <view class="select-count">
      <u-tag :text="`已选 ${selectedList.length}`" size="mini" />
    </view> -->
    <view id="caseScrollList">
      <view v-show="tabChecked === 0">
        <LocalCase
          :loading="loading"
          ref="localCaseRef"
          :headHeight="scrollHeight"
          :changeSort="changeSort"
          @scrolltolower="reachBottom"
          :marketClassify="marketClassify"
          :selectedList="selectedList"
          @select="onSelect"
          @onFetched="localCaseFetched"
        ></LocalCase>
      </view>
      <view v-show="tabChecked === 1">
        <GroupCase
          :loading="loading"
          ref="groupCaseRef"
          :headHeight="scrollHeight"
          :changeSort="changeSort"
          @scrolltolower="reachBottom"
          :marketClassify="marketClassify"
          :selectedList="selectedList"
          @select="onSelect"
        ></GroupCase>
      </view>
    </view>
    <view v-if="query.isView" class="op-add-local-case" @click="onBack">返回</view>
    <view v-else class="op-add-local-case" @click="onConfirmSelect">保存案例并返回</view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import LocalCase from './localCase'
import GroupCase from './groupCase'
export default {
  components: { LocalCase, GroupCase },
  data() {
    return {
      query: {},
      scrollHeight: 0,
      dataList: [],
      tabList: [
        {
          name: '本地案例',
          val: 0
        },
        {
          name: '精品案例',
          val: 1
        }
      ],
      tabChecked: 0,
      selectedList: []
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    tabListClick(item) {
      this.tabChecked = item.val
      if (this.tabChecked === 0) {
        this.$refs.localCaseRef.init(this.query)
      } else {
        this.$refs.groupCaseRef.init(this.query)
      }
    },
    async getScrollHeight() {
      const caseScrollList = await this.$u.getRect('#caseScrollList')
      this.scrollHeight = caseScrollList.top
    },
    getSelected(item) {
      return this.selectedList.find(({ id }) => id === item.id)
    },
    onSelect(item) {
      if (this.query.isView) {
        return
      }
      this.selectedList = this.getSelected(item) ? this.selectedList.filter(({ id }) => id !== item.id) : [...this.selectedList, item]
    },
    onConfirmSelect() {
      uni.$emit('standard-process-select-case', this.selectedList)
      this.$back()
    },
    onBack() {
      this.$back()
    },
    localCaseFetched(data) {
      // 本地案例没数据自动切换到精品案例
      if (this.query.switchToGroupCase && !data.total) {
        this.tabListClick(this.tabList[1])
      }
    }
  },
  async onLoad(query) {
    this.query = this.$deepClone(query)
    this.tabChecked = 0
    this.$nextTick(async () => {
      await this.getScrollHeight()
    })
    console.log(this.query.selectedList)
    if (this.query.selectedList) {
      this.selectedList = JSON.parse(this.query.selectedList)
    }
    this.$refs.localCaseRef.init(this.query)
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

.select-count {
  display: inline-block;
  padding: 16rpx 24rpx 0;
}

.op-add-local-case {
  position: fixed;
  bottom: 100rpx;
  background: rgba($color: $u-type-primary, $alpha: 0.8);
  z-index: 99;
  padding: 0 80rpx;
  border-radius: 100rpx;
  left: 50%;
  transform: translateX(-50%);
  color: #fff;
  font-size: 24rpx;
  line-height: 3em;
}
</style>
