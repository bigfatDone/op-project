<template>
  <div class="main" v-if="detail">
    <div class="out-mask"></div>
    <div class="content">
      <div class="o-hot">HOT</div>
      <div class="o-type">{{ officeTypesMap[detail.type] }}</div>
      <div class="o-content">
        <div class="o-title">{{ detail.title }}</div>
        <div class="o-article">
          <p v-for="(content, index) in detail.content" :key="index">{{ content }}</p>
        </div>
        <div class="o-image" v-if="detail.picture.length">
          <image v-for="(item, index) in detail.picture" :key="index" :src="handlePath(item.name)" mode="widthFix"></image>
        </div>
        <div class="o-image" v-if="detail.video.length">
          <video v-for="(item, index) in detail.video" :key="index" class="video" :src="handlePath(item.name)"></video>
        </div>
        <div class="o-file" v-if="detail.filePath.length">
          <a @click="loadFile(item)" href="javascript:void(0)" v-for="(item, index) in detail.filePath" :key="index">
            {{ item.name }}
            <span class="copy" @click="copy(item)">复制链接</span>
          </a>
        </div>
      </div>
      <div class="o-footer">
        <div class="o-btn" @click="close">知道了</div>
      </div>
    </div>
  </div>
</template>
<script>
import { mapGetters } from 'vuex'
import { handlePath } from '@/utils/tools'

export default {
  props: {
    detail: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      officeTypesMap: {
        0: '新功能上线',
        1: '重要通知',
        2: '战报来袭'
      }
    }
  },
  computed: {
    ...mapGetters(['activityUser', 'activityInfo'])
  },
  methods: {
    handlePath,
    loadFile() {},
    async close() {
      const params = {
        noticeIds: [this.detail.id],
        type: 1,
        userId: this.activityUser.id
      }
      await this.$http('activity/insertNoticeLog', params)
      this.$emit('closeNotice')
    },
    copy(item) {
      this.$copyText(handlePath(item.url))
    }
  }
}
</script>
<style lang="scss" scoped>
.main {
  height: 100vh;
  width: 100vw;
  .out-mask {
    z-index: 999;
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    background-color: rgba(0, 0, 0, 0.6);
  }
  .content {
    display: flex;
    flex-direction: column;
    width: 90vw;
    position: fixed;
    max-height: 70vh;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background-color: #c00000;
    border-radius: 20rpx;
    color: #ffffff;
    padding: 10rpx;
    z-index: 9999;
    .o-type {
      font-size: 38rpx;
      font-weight: bold;
      margin: 20rpx;
    }
    .o-hot {
      font-size: 40rpx;
      padding: 10rpx 20rpx;
      background-color: #c00000;
      position: absolute;
      right: -20rpx;
      top: -40rpx;
      border-radius: 20rpx;
    }
    .o-content {
      padding: 20rpx;
      background: #fff;
      color: #000000;
      flex: 1;
      overflow-y: scroll;
      .o-title {
        font-size: 30rpx;
        font-weight: bold;
        text-align: center;
        margin: 10rpx 30rpx;
      }
      .o-article {
        margin: 10rpx 20rpx;
        text-indent: 2em;
        line-height: 1.5em;
        p {
          word-break: break-all;
          white-space: break-spaces;
          margin: 10rpx 0;
        }
      }
    }
    .o-footer {
      display: flex;
      justify-content: center;
      margin-top: 10rpx;
      .o-btn {
        border-radius: 40rpx;
        padding: 10rpx 30rpx;
        background: #ffffff;
        font-size: 38rpx;
        color: #c00000;
      }
    }
  }
  .o-image {
    image,
    video {
      width: 100%;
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
}
</style>
