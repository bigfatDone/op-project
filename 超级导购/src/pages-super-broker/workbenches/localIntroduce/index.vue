<script>
import { handlePath } from '@/utils/tools'
import LabelPanel from '@/pages-super-broker/workbenches/localIntroduce/components/LabelPanel.vue'
import { LOCAL_INTRODUCE_DATA_EVENT, NAVIGATE_BACK } from '@/pages-super-broker/workbenches/localIntroduce/_var'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'

export default {
  name: 'LocalIntroduceIndex',
  components: { LabelPanel },
  data() {
    return {
      currentTabIndex: 0,
      dataList: [],
      loading: 'loadmore',
      params: {
        pageNo: 1,
        pageSize: 10,
        labelQuery: []
      },
      pages: 0,
      selectedLabelSet: new Set()
    }
  },
  onShow() {
    this.fetchData()
  },
  methods: {
    async fetchData() {
      uni.showLoading()
      this.loading = 'loading'
      if (this.params.pageNo === 1) {
        this.dataList = []
      }
      const { status, data } = await this.$http('broker/brokerMarketIntroPage', { ...this.params }).finally(() => uni.hideLoading())
      if (!status) {
        return
      }
      const _records = data.records
      this.pages = data.pages
      _records.forEach((item) => {
        item.coverUrl =
          item.coverAttachmentList && item.coverAttachmentList.length
            ? handlePath(item.coverAttachmentList[0].ossKey)
            : DEFAULT_NO_DATA_IMAGE
        const _labelList = []
        item.labelList.forEach((label) => {
          _labelList.push(
            ...label.labelList.map((_label) => {
              return {
                ..._label,
                typeCode: label.typeCode
              }
            })
          )
        })
        item.labelList = _labelList
      })
      if (this.params.pageNo === 1) {
        this.dataList = _records
      } else {
        this.dataList.push(..._records)
      }
      this.loading = this.dataList.length < data.total ? 'loadmore' : 'nomore'
      this.$nextTick(() => this.$refs.opWaterfallRef?.update())
    },
    navigateToPage() {
      this.$jumpTo({ name: 'broker-business-config-local-introduce-form' })
    },
    onItemClick(item) {
      uni.navigateTo({
        url: `/pages-super-broker/workbenches/localIntroduce/localIntroduceForm`,
        success: ({ eventChannel }) => {
          eventChannel.emit(LOCAL_INTRODUCE_DATA_EVENT, item)
        }
      })
    },
    onLabelChange(_, selectedLabelSimple = {}) {
      this.dataList = []
      this.params.pageNo = 1
      this.fetchData()
    }
  },
  onPullDownRefresh() {
    this.fetchData()
    setTimeout(() => {
      uni.stopPullDownRefresh()
    }, 300)
  },
  onReachBottom(e) {
    if (this.params.pageNo < this.pages) {
      this.params.pageNo++
      this.fetchData()
    }
  }
}
</script>

<template>
  <view class="local-introduce safe-container-bottom">
    <view style="background-color: #ffffff">
      <LabelPanel v-model="params.labelQuery" @change="onLabelChange" />
    </view>
    <view class="local-introduce__content">
      <view class="no-data" v-if="!dataList.length">
        <u-empty mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
      </view>
      <sl-waterfall :list="dataList" ref="opWaterfallRef" v-else>
        <template #left="{ leftList }">
          <view class="item" @click="onItemClick(item)" v-for="(item, leftIndex) in leftList" :key="leftIndex">
            <image style="width: 100%; max-height: 343rpx" mode="widthFix" :src="item.coverUrl"></image>
            <view class="title">{{ item.title }}</view>
            <view class="tags">
              <view class="tag-item" v-for="(label, i) in item.labelList" :key="i">{{ label.labelName }}</view>
            </view>
          </view>
        </template>
        <template #right="{ rightList }">
          <view class="item" @click="onItemClick(item)" v-for="(item, rightIndex) in rightList" :key="rightIndex">
            <image style="width: 100%; max-height: 343rpx" mode="widthFix" :src="item.coverUrl"></image>
            <view class="title">{{ item.title }}</view>
            <view class="tags">
              <view class="tag-item" v-for="(label, i) in item.labelList" :key="i">{{ label.labelName }}</view>
            </view>
          </view>
        </template>
      </sl-waterfall>
      <u-loadmore
        v-if="loading === 'loading' || (loading !== 'loading' && dataList.length)"
        :status="loading"
        loading-text="努力加载中"
        loadmore-text="轻轻上拉"
        nomore-text="我是有底线的"
        bgColor="transparent"
      />
    </view>

    <view class="footer-button u-safe-area-inset-bottom">
      <view class="button-item primary-btn" @click="navigateToPage">上传商场介绍</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
@import './css/common.scss';
.local-introduce {
  background-color: #f1f3f5;
  min-height: 100vh;
  &__content {
    padding: 24rpx;
  }
  .item {
    width: 100%;
    border-radius: 16rpx;
    overflow: hidden;
    background-color: #ffffff;
    display: flex;
    flex-direction: column;
    margin-bottom: 24rpx;
    .title {
      font-weight: 400;
      font-size: 30rpx;
      color: #333333;
      letter-spacing: 0;
      padding: 10rpx 16rpx 0;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: normal;
      line-height: 1.5;
      word-break: break-all;
      max-height: 3em;
    }
    .tags {
      display: flex;
      flex-wrap: wrap;
      gap: 12rpx;
      padding: 10rpx 16rpx;
      .tag-item {
        padding: 0 12rpx;
        height: 42rpx;
        background: #eaf0ff;
        border-radius: 4px;
        font-weight: 400;
        font-size: 24rpx;
        color: var(--color-primary);
        letter-spacing: 0;
        line-height: 42rpx;
      }
    }
  }
  .no-data {
    text-align: center;
    height: 200rpx;
    line-height: 200rpx;
    font-size: 24rpx;
    color: #666666;
  }
}
</style>
