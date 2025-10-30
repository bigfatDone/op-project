<template>
  <scroll-view scroll-y class="op-height-100" :style="{ height: swiperHeight }">
    <view class="bring-order-page op-flex-column">
      <template>
        <view class="cooperate-content op-flex-column op-m-b-lg">
          <view class="content-list">
            <view class="op-flex-row">
              <sl-image-custom
                :setBgColor="false"
                width="120rpx"
                height="120rpx"
                mode="aspectFill"
                isPreview
                :src="getSuffixImage(ossKey)"
              ></sl-image-custom>
              <view class="op-flex-1 op-flex-column op-flex-between op-p-l-sm">
                <view class="title op-p-b-sm">{{ name }}</view>
                <view class="op-flex op-flex-end">
                  <view class="btn copy op-flex op-flex-y-center op-flex-center" @click="copyLink(ossKey)">复制链接</view>
                </view>
              </view>
            </view>
          </view>
        </view>
      </template>
    </view>
  </scroll-view>
</template>
<script>
import { formatDate, isImage, handlePathV2 } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import env from '@/utils/env'
import { copyText } from '@/utils/uniapi'
import { mapGetters } from 'vuex'
const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/attachment-format/`
export default {
  data() {
    return {
      dataList: [],
      id: '',
      url: '',
      name: '',
      ossKey: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    userId() {
      return this?.userInfo?.id
    }
  },
  methods: {
    formatDate: formatDate,
    isImage,
    handlePath(path) {
      return handlePathV2({ path, process: 720 })
    },
    async copyLink(copyLink) {
      copyText(this.url + '/' + copyLink, '', false, '复制成功，请粘贴到浏览器打开下载，或转发到PC端打开')
    },
    getSuffixImage(ossKey) {
      if (!ossKey) {
        return ''
      }
      const ossKeyArr = ossKey.split('.')
      const suffix = ossKeyArr[ossKeyArr.length - 1]
      const SUFFIX = suffix.toUpperCase()
      let path = ''
      path = imageOssPath + SUFFIX + '.png'
      return this.handlePath(path || DEFAULT_NO_DATA_IMAGE)
    }
  },
  onLoad(query) {
    this.id = query?.id
    this.name = query?.name
    this.ossKey = query?.ossKey
    this.url = query?.url
  }
}
</script>
<style lang="scss" scoped>
.bring-order-page {
  border-radius: 16rpx;
  display: flex;
  .cooperate-content {
    padding: 24rpx;

    .content-list {
      padding: 24rpx;
      background: #fff;
      border-radius: 8rpx;
    }
    .title {
      font-size: 30rpx;
      font-weight: 400;
      white-space: normal;
      word-break: break-word;
    }
    .btn {
      width: 150rpx;
      text-align: center;
      height: 58rpx;
      line-height: 58rpx;
      font-size: 28rpx;
      border-radius: 10rpx;
      font-weight: 400;
      color: #fff;
    }
    .copy {
      background: #4378ff;
    }
  }
}
</style>
