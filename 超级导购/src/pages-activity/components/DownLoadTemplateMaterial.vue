<template>
  <div class="popup-wrap">
    <div class="title">
      <div class="title-line"></div>
      <div class="title-text">物料下载</div>
      <div class="title-line"></div>
    </div>
    <scroll-view scroll-y="true" class="content">
      <div class="line">
        <span class="line-label">活动模板：</span>
        {{ downLoadInfo.activityTemplateName }}
      </div>
      <div class="download-title">活动物料如下，复制文案下载文件：</div>
      <div class="download-item" v-for="(item, index) in downLoadInfo.activityTemplateMaterial" :key="index">
        {{ index + 1 }}.《{{ item.materialName }}》
        <span>{{ `${imgAddr}${item.materialUrl}` }}</span>
      </div>
    </scroll-view>
    <div class="download-btn" @click="copy">复制链接文案</div>
  </div>
</template>

<script>
export default {
  name: 'DownLoadTemplateMaterial',
  props: {
    downLoadInfo: {
      type: Object,
      default: null
    },
    imgAddr: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      // imgAddr: this.$config.imageServer
    }
  },
  methods: {
    copy() {
      let str = ''
      this.downLoadInfo.activityTemplateMaterial.forEach((item, index) => {
        str = `${str}${index + 1}.《${item.materialName}》 ${this.imgAddr}${item.materialUrl}\n`
      })
      this.$copyText(str)
      this.$emit('close')
    }
  }
}
</script>

<style scoped lang="scss">
.popup-wrap {
  width: 610rpx;
  box-sizing: border-box;
  padding: 0 36rpx;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow-y: hidden;
  .title {
    margin-top: 60rpx;
    margin-bottom: 55rpx;
    display: flex;
    align-items: center;
    &-line {
      height: 2rpx;
      background: #d8d8d8;
      border-radius: 4rpx;
      flex: 1;
    }
    &-text {
      margin: 0 24rpx;
      font-size: 38rpx;
      font-weight: bold;
      color: #333333;
      text-align: center;
    }
  }
  .content {
    overflow-y: scroll;
    max-height: 40vh;
    .line {
      font-size: 30rpx;
      color: #333333;
      &-label {
        font-weight: bold;
      }
    }
    .download-title {
      margin-top: 45rpx;
      margin-bottom: 16rpx;
      font-size: 28rpx;
      font-weight: bold;
      color: #333333;
    }
    .download-item {
      word-break: break-word;
      span {
        color: #558cf9;
      }
    }
  }
  .download-btn {
    margin-top: 50rpx;
    margin-bottom: 50rpx;
    width: 538rpx;
    height: 100rpx;
    line-height: 100rpx;
    text-align: center;
    font-size: 32rpx;
    color: #ffffff;
    background: #f58e18;
    border-radius: 12rpx;
  }
}
</style>
