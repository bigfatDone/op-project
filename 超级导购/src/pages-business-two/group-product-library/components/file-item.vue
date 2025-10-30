<template>
  <view class="file-box op-p-lg op-m-b-lg" @click="jumpToDetail(item)">
    <view class="op-flex op-flex-y-center">
      <view class="op-m-r-lg">
        <sl-image-custom width="100rpx" height="100rpx" mode="widthFix" :src="handlePath(fileUrl, 800)"></sl-image-custom>
      </view>
      <view class="op-flex-1">
        <view class="title">{{ item.FileName || '' }}</view>
        <view class="tag-box op-flex op-flex-y-center op-flex-wrap">
          <view class="tag" v-for="(tag, index) in item.ProductTypes" :key="index">{{ tag === '集成家居' ? '衣柜' : tag }}</view>
          <view :class="['tag', 'tag-type', getTagMapClass(tag)]" v-for="(tag, index) in item.FileContent" :key="index">
            {{ tag.replace('通知', '') }}
          </view>
        </view>
      </view>
    </view>
    <view class="time">{{ item.CreatedOn.substring(0, 10).replace(/-/g, '/') }}</view>
  </view>
</template>
<script>
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import { handlePath, formatDate, getFileviewPath } from '@/utils/tools'
import env from '@/utils/env'

import { uniRequestPromise } from '@/utils/uniapi'
import { mapGetters } from 'vuex'
export default {
  props: {
    item: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      DEFAULT_NO_DATA_IMAGE,
      fileUrl: `${env.ossUrl}/MTDS/sale-tool-frontend/images/plm/file.png`
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    handlePath,
    formatDate,
    getTagMapClass(tag) {
      const tagMap = {
        上市通知: 'tag-public',
        变更通知: 'tag-change',
        淘汰通知: 'tag-out'
      }
      return tagMap[tag] || 'tag-type'
    },
    async handleFileRead(item) {
      const params = {
        UserName: this.userInfo?.account,
        FileCode: item.FileCode,
        PersonalName: this.userInfo?.name,
        ViewTime: new Date().toISOString()
      }
      await uniRequestPromise({
        url: `${env.plmGateway}/Files//ViewProductFile`,
        method: 'post',
        params
      })
    },
    jumpToDetail(item) {
      const previewUrl = item.FileUrl || ''
      if (!previewUrl) {
        return this.$Toast('暂无文件')
      }
      // 未读文件标记已读
      if (!item.Read) {
        this.handleFileRead(item)
      }
      this.$jumpTo({
        name: 'h5',
        params: {
          page: encodeURIComponent(getFileviewPath({ url: previewUrl }))
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.file-box {
  background: #fff;
  border-radius: 8rpx;
  width: 100%;
  box-sizing: border-box;
  .title {
    font-weight: 400;
    font-size: 28rpx;
    color: #333333;
    margin-bottom: 20rpx;
    word-wrap: break-word;
  }
  .tag-box {
    .tag {
      background: #e9efff;
      border-radius: 6rpx;
      padding: 8rpx 12rpx;
      font-weight: 400;
      font-size: 22rpx;
      color: #5e84e7;
      margin-right: 12rpx;
      margin-bottom: 12rpx;
      &.tag-type {
        background: #eeeeee;
        color: #666666;
      }
      &.tag-public {
        background: #d3fff0;
        color: #11c787;
      }
      &.tag-change {
        background: #fff3e5;
        color: #ed9c3e;
      }
      &.tag-out {
        background: #ffe4e4;
        color: #ff5959;
      }
    }
  }
  .time {
    font-weight: 400;
    font-size: 24rpx;
    color: #666666;
    text-align: right;
  }
}
</style>
