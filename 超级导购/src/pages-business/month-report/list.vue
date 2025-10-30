<template>
  <div class="month-report-list">
    <sl-navbar :showSearchBtn="false" :transparentBg="true" type="dark" :placeholder="false"></sl-navbar>
    <view v-if="dataList.length">
      <view class="content-bg">
        <sl-image-custom
          width="100%"
          mode="widthFix"
          :showError="false"
          :showLoading="false"
          :lazyLoad="false"
          :src="handlePath(`${imageOssPath}/list-bg.png`, 800)"
        ></sl-image-custom>
      </view>
      <view class="report-list__content">
        <view class="report-list__group" v-for="(groupItem, groupIndex) in dataList" :key="groupItem.year">
          <view class="group-title op-flex-xy-center" :class="{ active: groupIndex === 0 }">{{ groupItem.year }}</view>
          <view class="group-content op-flex op-flex-between op-flex-wrap">
            <view
              v-for="(monthItem, monthIndex) in groupItem.monthReportList"
              :key="monthItem.dateMonth"
              class="group-item"
              :class="{ 'op-m-t-20': monthIndex >= 2 }"
              @click="toMonthDetail(monthItem)"
            >
              <sl-image-custom
                width="100%"
                mode="widthFix"
                radius="8rpx"
                bgColor="transparent"
                :lazyLoad="false"
                :src="handlePath(`${imageOssPath}/${monthItem.month}.png`, 350)"
              ></sl-image-custom>
            </view>
          </view>
        </view>
      </view>
    </view>
    <view class="op-p-y-lg">
      <u-loadmore
        v-if="loading === '' || loading === 'loading' || (loading !== 'loading' && dataList.length)"
        :status="loadStatus || ''"
        loading-text="努力加载中"
        loadmore-text="轻轻上拉"
        nomore-text="我是有底线的"
        bgColor="transparent"
      />
      <slot name="empty" v-else>
        <u-empty mode="list" text="暂无月报数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
      </slot>
      <view style="height: 1rpx" class="safe-padding-bottom"></view>
    </view>
    <sl-b-charging-mask></sl-b-charging-mask>
  </div>
</template>
<script>
import { mapGetters } from 'vuex'
import { handlePath } from '@/utils/tools'
import env from '@/utils/env'

const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/month-report/list`

export default {
  data() {
    return {
      // 默认: loading 成功: success 错误: error
      loading: '',
      params: {
        orgId: '',
        orgNo: '',
        year: '',
        dateMonth: '',
        orderByDesc: true
      },
      total: 0,
      dataList: [],
      imageOssPath
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    loadStatus() {
      let loadStatus = 'loading'
      const statusConfig = {
        loading: 'loading',
        success: 'noData',
        error: 'error'
      }
      loadStatus = statusConfig[this.loading] || 'loading'
      if (this.loading === '') {
        loadStatus = 'loading'
      } else if (this.loading !== 'loading') {
        loadStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
      }
      return loadStatus
    },
    isGroup() {
      return this.userInfo?.orgId === '1'
    }
  },
  methods: {
    handlePath,
    async getDataList() {
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      const { status, data } = await this.$http('business/getListByOrg', this.params)
      if (!status || !data) {
        this.loading = 'error'
        return false
      }
      this.loading = 'success'
      const _data = data || []
      this.total = _data.length
      this.dataList = _data
    },
    // 跳转到详情
    toMonthDetail(monthItem) {
      if (this.isGroup) {
        this.$jumpTo({ name: 'month-report-detail-group', params: { year: monthItem.year, month: monthItem.month } })
      } else {
        this.$jumpTo({
          name: 'month-report-detail',
          params: { year: monthItem.year, month: monthItem.month, orgNo: this?.userInfo?.orgNo }
        })
      }
    }
  },
  async onLoad() {
    this.getDataList()
  }
}
</script>

<style lang="scss" scoped>
.month-report-list {
  .content-bg {
    width: 100%;
    position: absolute;
    z-index: -1;
  }
  .report-list__content {
    padding-top: 254rpx;
  }
  .group-title {
    font-weight: 600;
    font-size: 36rpx;
    color: #333333;
    text-align: center;
    padding: 48rpx 0 22rpx;
    line-height: 50rpx;
    &::after,
    &::before {
      content: '';
      width: 80rpx;
      height: 1rpx;
      background: rgba(0, 0, 0, 0.2);
      border-radius: 6rpx;
    }
    &::after {
      margin-left: 18rpx;
    }
    &::before {
      margin-right: 18rpx;
    }
    &.active {
      color: #ffffff;
      &::after,
      &::before {
        background: rgba(255, 255, 255, 0.2);
      }
    }
  }
  .group-content {
    padding: 0 24rpx;
    .group-item {
      width: calc((100% - 24rpx) / 2);
    }
  }
}
</style>
