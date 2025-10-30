<template>
  <op-noData v-if="!extendInfo" :title="message" :is-loading="isLoading" />
  <view v-else class="container">
    <view class="article-content">
      <view class="descript">{{ extendInfo.remark }}</view>

      <view class="image-list">
        <image
          :show-menu-by-longpress="true"
          v-for="item in extendInfo.shaijiaImg"
          :key="item.url"
          :src="item.url"
          mode="widthFix"
          lazy-load
          @click="onPreviewImage(item.url)"
        />
      </view>
    </view>
  </view>
</template>
<script>
export default {
  mixins: [],
  data() {
    return {
      target: '',
      article: {},
      extendInfo: null,
      origin: '',
      onlyView: false,
      isLoading: true,
      message: '该文章已被下架！',
      id: ''
    }
  },
  methods: {
    async initDetail() {
      this.isLoading = true
      const { status, data, message } = await this.$http('material/getCmsInfo', {
        api: 'article-detail',
        id: this.id
      })
      this.isLoading = false
      if (!status || !data) {
        this.message = message
        return
      }
      this.$set(this, 'article', data)
      this.article = data
      // 埋点
      // this.$bi_collector.submit({ actionCode: this.$bi_collector.actionCode.BI_PAGE_VIEW })
      const { title } = data || {}
      uni.setNavigationBarTitle({ title })
      this.extendInfo = JSON.parse(data.extendInfo)
      this.extendInfo.approveStatus = this.extendInfo.approveStatus || '0'
    },
    async onPreviewImage(current) {
      uni.previewImage({
        current,
        urls: this.extendInfo.shaijiaImg.map(({ url }) => url)
      })
    }
  },

  async onLoad({ id }) {
    this.id = id
    await this.initDetail()
  }
}
</script>

<style lang="scss">
page {
  background-color: $uni-bg-color-grey;
}
.container {
  padding-bottom: 100rpx;

  &.noFooterOperate {
    padding-bottom: 0;
  }

  .publish-button {
    margin-left: 20rpx;
  }

  .approve-status {
    display: flex;
    align-items: center;
    padding: 20rpx;
    font-size: 24rpx;
    color: #fff;
    > text {
      text-align: center;
    }
    .publish-btn {
      padding: 4rpx 8rpx;
      border-radius: 8rpx;
      background: #f28300;
    }
  }

  .article-content {
    padding: 0 0 20rpx;
  }

  .info {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 40rpx 0;

    .user {
      display: flex;
      align-items: center;

      .avatar {
        width: 60rpx;
        height: 60rpx;
        border-radius: 50%;
        margin-right: 34rpx;
      }

      .name {
        font-size: 28rpx;
      }
    }

    .extra {
      margin-left: 30rpx;
      flex: 1;
      font-size: 28rpx;
      color: #666;
      text-align: right;
    }
  }

  .descript {
    font-size: 44rpx;
    font-weight: 500;
    color: #333333;
    line-height: 62rpx;
    padding: 30rpx;
  }

  .image-list {
    image {
      width: 100%;
      max-height: 100vh;
    }
  }
}
</style>
