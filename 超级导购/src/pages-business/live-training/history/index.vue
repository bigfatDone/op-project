<template>
  <view class="pages-business__live-training-history">
    <sl-scroll-page :list="dataList" :total="total" @reachBottom="reachBottom" :loading="loading" ref="opScrollList" style="width: 650rpx">
      <view v-if="dataList.length" slot="content" class="scroll-list__content">
        <view v-for="(item, index) in dataList" :key="index" class="list-item op-m-b-lg op-p-lg op-flex-y-center">
          <view>
            <sl-image-custom
              :isPreview="true"
              :src="handlePath(item.picture, 1024)"
              radius="8rpx"
              width="200rpx"
              height="200rpx"
            ></sl-image-custom>
          </view>
          <view class="op-flex-1">
            <view class="op-p-l-lg op-flex-column op-flex-between">
              <view class="list-item-title">{{ item.title }}</view>
              <view class="list-item-time">
                直播时间: {{ formatDate(item.startPeriod, 'yyyy-MM-dd HH:mm') }} - {{ formatDate(item.endPeriod, 'HH:mm') }}
              </view>
              <view class="list-item-footer op-flex-y-center op-flex-between">
                <view :class="item.liveStatus" class="list-item-status">{{ getLiveStatusName(item.liveStatus) }}</view>
                <view class="op-flex-y-center">
                  <view class="list-item-btn" :class="item.liveStatus" v-if="item.liveStatus === 'living'" @click="handleLive(item)">
                    进入直播
                  </view>
                  <view
                    class="list-item-btn"
                    :class="[item.liveStatus, item.appointment ? 'reserved' : '']"
                    v-else-if="item.liveStatus === 'notStart'"
                    @click="handleAppointment(item)"
                  >
                    {{ item.appointment ? '已预约' : '预约直播' }}
                  </view>
                  <view
                    class="list-item-btn"
                    :class="item.videoFileList.length ? 'living' : 'finished'"
                    v-else-if="item.liveStatus === 'finished'"
                    @click="handleHistory(item)"
                  >
                    直播回放
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </sl-scroll-page>
  </view>
</template>

<script>
import { formatDate, handlePath } from '@/utils/tools'
import { Alert } from '@/utils/dialog'
import env from '@/utils/env'
import weixin from '@/libs/weixin.js'
const tmplIds = [weixin.wxTmplIds.liveTraining, weixin.wxTmplIds.serviceNo, weixin.wxTmplIds.case]
const categoryIds = {
  SIT: '1646430751120687105',
  UAT: '1646430751120687105',
  VER: '1646430751120687105',
  PRO: '1645232704818339841'
}
export default {
  data() {
    return {
      loading: '',
      params: {
        categoryId: categoryIds[env.nodeEnvType],
        getSubCategory: false,
        liveStatus: '',
        pageNo: 1,
        pageSize: 10
      },
      total: 0, // 总条数
      dataList: []
    }
  },
  methods: {
    formatDate,
    handlePath,
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    // 重置参数
    resetParams() {
      this.params = {
        categoryId: categoryIds[env.nodeEnvType],
        getSubCategory: false,
        liveStatus: 'living',
        pageNo: 1,
        pageSize: 10
      }
    },
    getLiveStatusName(status) {
      const statusConfig = {
        living: '直播中',
        finished: '已结束',
        notStart: '未开始'
      }
      return statusConfig?.[status] || ''
    },
    // 获取列表数据
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      pageNo === 1 && (this.dataList = [])
      this.loading = 'loading'
      this.params.pageNo = pageNo
      try {
        const { status, data, message } = await this.$http('business/findLiveListByCategoryId', this.params)
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '直播列表获取失败')
          return
        }
        const list = data?.records || []
        this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
        this.total = data.total
      } catch (error) {
        console.error('获取直播列表数据', error)
      }
    },
    // 进入直播
    async handleLive(item) {
      console.log('handleLive', item)
      this.$jumpTo({
        name: 'live-training-room',
        params: {
          detailId: item.id
        }
      })
    },
    // 预约直播
    async handleAppointment(item) {
      if (env.nodeEnvType !== 'UAT' && item.appointment) {
        return
      }
      const { status, data, message } = await this.$http('business/liveAppointment', {
        cmsInfoId: item.id,
        // appointment:预约cancelAppointment:取消预约
        liveAppointmentType: 'appointment'
      })
      if (!status || !data) {
        this.$Toast(message || '预约失败, 请稍候重试')
        return
      }
      uni.requestSubscribeMessage({ tmplIds })
      this.$Toast('预约成功')
      this.getDataList()
    },
    // 查看直播回放
    async handleHistory(item) {
      this.$storage.removeItem('LIVE_NOTIFY-HISTORY-PLAYBACK')
      const videoFileList = item?.videoFileList || []
      if (!videoFileList.length) {
        Alert('当前直播暂未设置回放，请在直播后第二天观看回放。')
        return
      }
      this.$storage.setItem('LIVE_NOTIFY-HISTORY-PLAYBACK', videoFileList)
      this.$jumpTo({ name: 'live-training-history-playback' })
    }
  },
  onLoad(query) {
    query?.title &&
      uni.setNavigationBarTitle({
        title: query.title
      })
    this.getDataList()
  },
  onUnload() {}
}
</script>

<style lang="scss" scoped>
.pages-business__live-training-history {
  .scroll-list__content {
    overflow: auto;
    padding: 24rpx 24rpx 0;
    .list-item {
      background-color: #fff;
      border-radius: 15rpx;
      padding: 24rpx;
      &:last-child {
        margin-bottom: 0;
      }
      .list-item-title {
        font-size: 34rpx;
        color: #333;
        font-weight: 600;
      }
      .list-item-time {
        font-size: 24rpx;
        color: #666;
        padding-top: 12rpx;
      }
      .list-item-footer {
        padding-top: 12rpx;
      }
      .list-item-status {
        text-align: right;
        padding-right: 28rpx;
        color: #4378ff;
        font-size: 22rpx;
        &.living {
          color: #4378ff;
        }
        &.finished {
          color: #b3b3b3;
        }
        &.notStart {
          color: #e6af65;
        }
      }
      .list-item-btn {
        width: 176rpx;
        line-height: 64rpx;
        border-radius: 999rpx;
        font-size: 28rpx;
        font-weight: 400;
        text-align: center;
        color: #fff;
        background-color: #4378ff;
        &.living {
          background-color: #4378ff;
        }
        &.finished {
          background-color: #b3b3b3;
        }
        &.notStart {
          background-color: #e6af65;
        }
        &.reserved {
          background-color: #19be6b;
        }
      }
    }
  }
}
</style>
