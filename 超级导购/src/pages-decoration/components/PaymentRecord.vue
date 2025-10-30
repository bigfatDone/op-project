<template>
  <!-- 请款信息 -->
  <scroll-view scroll-y class="op-height-100">
    <u-loadmore v-if="loading === 'loading'" :status="loading" loading-text="努力加载中" bgColor="transparent" />
    <view v-else class="op-p-x-lg op-p-y-base">
      <u-empty
        v-if="list.length === 0 && loading === 'success'"
        mode="list"
        text="暂无数据"
        icon="https://mtdsosscdn.oppein.com/empty/list.png"
      ></u-empty>
      <view v-for="(item, index) in list" :key="index" class="record-item op-p-base">
        <view class="cell op-flex-between op-flex-y-center">
          <view class="op-m-r-lg op-nowrap">第{{ toChinesNum(item.times) }}期款</view>
          <view class="content op-flex-1">
            <view>{{ item.amounts }}</view>
          </view>
        </view>
        <view class="cell op-flex-between op-flex-y-center">
          <view class="op-m-r-lg op-nowrap">对接OA财务</view>
          <view class="content op-flex-1">
            <view>{{ item.callOaFinance ? '已对接' : '未对接' }}</view>
          </view>
        </view>
        <view class="cell op-flex-between op-flex-y-center">
          <view class="op-m-r-lg op-nowrap">支付状态</view>
          <view class="content op-flex-1">
            <view>{{ item.payStatus }}</view>
          </view>
        </view>
      </view>
    </view>
  </scroll-view>
</template>
<script>
import { mapActions } from 'vuex'
import { toChinesNum } from '@/utils/tools'
export default {
  data() {
    return {
      loading: 'loading',
      list: []
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    toChinesNum,
    async init({ projectId }) {
      this.loading = 'loading'
      const { status, data } = await this.$http('decoration/getBillByProjectId', {
        projectId
      })
      this.loading = 'success'
      if (!status) {
        return
      }
      this.list = data
    }
  }
}
</script>
<style lang="scss" scoped>
.record-item {
  margin-bottom: 20rpx;
  border: 2rpx solid #ebeef5;
  border-radius: 4rpx;
  .cell {
    padding: 7rpx 0;
    font-size: 26rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #333;
    line-height: 44rpx;
    .content {
      word-break: break-all;
      text-align: right;
    }
  }
}
</style>
