<template>
  <!-- 装修进度 -->
  <scroll-view scroll-y class="op-height-100">
    <view class="op-p-x-lg op-p-y-base">
      <u-empty
        v-if="processList.length === 0 && loading === 'success'"
        mode="list"
        text="暂无数据"
        icon="https://mtdsosscdn.oppein.com/empty/list.png"
      ></u-empty>
      <u-steps :current="currentIndex" direction="column" activeColor="#67C23A">
        <u-steps-item v-for="(item, index) in processList" :key="index">
          <view slot="desc" class="process-step" @click="getRecord(item, index)">
            <view :class="{ active: item.click }">{{ item.name }}</view>
            <view class="step-date">预计完成 {{ formatDate(item.planFinishDt, 'yyyy-MM-dd') }}</view>
            <view v-if="item.finishDt" class="step-date">实际完成 {{ formatDate(item.finishDt, 'yyyy-MM-dd') }}</view>

            <view v-if="showRecordIndex === index" class="record-wrap">
              <view v-for="(record, rIndex) in recordList" :key="rIndex" class="record-item">
                <view class="op-m-b-sm">
                  {{ formatDate(record.createTime, 'yyyy-MM-dd HH:mm:ss') }}
                </view>
                <view class="op-m-b-sm">{{ record.creator }}: {{ record.content }}</view>
                <view class="op-flex op-flex-wrap">
                  <view
                    v-for="(img, imgIndex) in record.attachmentList"
                    :key="imgIndex"
                    class="op-p-b-base"
                    :class="{ 'width-50': getMediaType(img.ossKey) === 'image', 'op-width-100': getMediaType(img.ossKey) === 'video' }"
                  >
                    <image
                      v-if="getMediaType(img.ossKey) === 'image'"
                      :src="img.ossKey"
                      style="width: 98%; max-height: 100px"
                      @click="onPreviewImageNew(img.ossKey, record.attachmentList)"
                    />
                    <video v-if="getMediaType(img.ossKey) === 'video'" :src="img.ossKey" class="op-width-100" />
                  </view>
                </view>
              </view>
              <view v-if="!recordList.length" class="empty-text">暂无数据</view>
            </view>
          </view>
        </u-steps-item>
      </u-steps>
    </view>
  </scroll-view>
</template>

<script>
import { formatDate } from '@/utils/tools'
import { IMAGE_SUFFIX, VIDEO_SUFFIX } from '@/utils/_var'

export default {
  name: 'DecorProcess',
  data() {
    return {
      processList: [],
      recordList: [],
      currentIndex: 0,
      showRecordIndex: 0,
      loading: ''
    }
  },
  created() {},
  methods: {
    formatDate,
    async getRecord(item, index) {
      this.processList.forEach((processItem) => {
        processItem.click = false
      })
      item.click = true
      const { status, data } = await this.$http('decoration/decorationTaskBroadcast', {
        cloudCubicTaskId: item.id
      })
      this.recordList = status ? data : []
      this.showRecordIndex = index
    },
    onPreviewImageNew(current, list) {
      const tmplist = list.map((item) => item.ossKey)
      uni.previewImage({
        current: current,
        urls: tmplist
      })
    },
    getMediaType(url) {
      const suffix = url.split('.').pop().toUpperCase()
      if (IMAGE_SUFFIX.includes(suffix)) {
        return 'image'
      } else if (VIDEO_SUFFIX.includes(suffix)) {
        return 'video'
      } else {
        return 'file'
      }
    },
    async init({ serviceId }) {
      this.loading = 'loading'
      const { status, data } = await this.$http('decoration/decorationTask', {
        serviceId
      })
      this.loading = 'success'
      if (!status) {
        return
      }
      this.processList = data
      this.currentIndex = this.processList.length - 1
      this.processList.find((item, index) => {
        if (item.statusDesc !== '已完工') {
          this.currentIndex = index > 0 ? index - 1 : index
          return true
        }
      })
      this.showRecordIndex = this.currentIndex
      if (this.processList.length) {
        this.getRecord(this.processList[this.showRecordIndex], this.showRecordIndex)
      }
    }
  }
}
</script>

<style lang="scss">
.process-step {
  .active {
    font-size: 32rpx;
    color: #ff8b15;
  }
  .step-date {
    margin-top: 10rpx;
    color: #6f6f6f;
    font-size: 24rpx;
  }
}
.record-wrap {
  margin-top: 10rpx;
  padding: 20rpx;
  flex: 1;
  border: 2rpx solid #ebeef5;
  border-radius: 4px;
  color: #6f6f6f;
  .record-item:not(:last-child) {
    margin-bottom: 10rpx;
    padding-bottom: 10rpx;
    border-bottom: 2rpx solid #ebeef5;
  }
  .width-50 {
    width: 50%;
  }
}
.empty-text {
  padding: 20rpx 0;
  text-align: center;
  color: #909399;
}
</style>
