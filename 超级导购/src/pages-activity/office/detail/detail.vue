<template>
  <div class="main" v-if="details">
    <div class="content-wrapper">
      <div class="o-title">{{ details.title }}</div>
      <div class="o-time" v-if="details.publishDt">{{ details.publishDt | date('yyyy年mm月dd日') }}</div>
      <div class="o-content">
        <p v-for="(content, index) in details.content" :key="index">{{ content }}</p>
      </div>
      <div class="o-image" v-if="details.picture.length">
        <image v-for="(item, index) in details.picture" :key="index" :src="handlePath(item.name)" mode="widthFix"></image>
      </div>
      <div class="o-image" v-if="details.video.length">
        <video v-for="(item, index) in details.video" :key="index" class="video" :src="handlePath(item.name)"></video>
      </div>
      <div class="o-file" v-if="details.filePath.length">
        <a href="javascript:void(0)" v-for="(item, index) in details.filePath" :key="index">
          {{ item.name }}
          <span class="copy" @click="copy(item)">复制链接</span>
        </a>
      </div>
    </div>
  </div>
</template>
<script>
import { handlePath } from '@/utils/tools'

export default {
  name: 'Article',
  data() {
    return {
      noticeId: '',
      details: null
    }
  },
  methods: {
    handlePath,
    async getDetail() {
      const { status, data, message } = await this.$http('activity/getNotice', {
        noticeId: this.noticeId
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }

      this.details = data
      this.details.content = this.details.content.split('\n')
      this.details.video = JSON.parse(this.details.video)
      this.details.picture = JSON.parse(this.details.picture)
      this.details.filePath = JSON.parse(this.details.filePath)
    },
    copy(item) {
      this.$copyText(handlePath(item.url))
    }
  },
  onLoad(query) {
    this.noticeId = query.id
    this.getDetail()
  }
}
</script>
<style lang="scss" scoped>
.main {
  padding: 40rpx 30rpx;
}
.o-title {
  font-size: 36rpx;
  font-weight: bold;
  text-align: center;
}
.o-time {
  text-align: right;
  margin: 20rpx 40rpx;
  font-size: 24rpx;
  color: #8a919f;
}
.o-image {
  image,
  video {
    width: 100%;
  }
}
.o-content {
  text-indent: 2em;
  line-height: 1.5em;
  p {
    margin: 10rpx 0;
  }
}
.o-file {
  margin-left: 10rpx;
  a {
    color: #f5aa5d;
    font-size: 26rpx;
  }
  .copy {
    color: red;
    font-size: 24rpx;
    margin-left: 10rpx;
  }
}
</style>
