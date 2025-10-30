<template>
  <div class="popup-wrap">
    <div class="title op-flex-xy-center">
      <div class="title-line op-flex-1"></div>
      <div class="title-text">分享链接</div>
      <div class="title-line op-flex-1"></div>
    </div>
    <scroll-view scroll-y="true" class="content">
      <div class="line">
        <span class="line-label">活动：</span>
        {{ activityInfo.name }}
      </div>
      <div class="line">
        <span class="line-label">分享时间：</span>
        {{ shareTime }}
      </div>
      <div class="line">
        <span class="line-label">分享人：</span>
        {{ activityUser.user.name }}
      </div>
      <div class="download-title">报表明细如下，请10分钟后重新点击链接下载：</div>
      <div v-for="(item, index) in exportList" :key="index" class="download-item">
        {{ index + 1 }}.《{{ item.fileName }}》{{ item.url }}
      </div>
    </scroll-view>

    <div class="download-btn" @click="copy">复制链接文案</div>
  </div>
</template>
<script>
import { mapGetters } from 'vuex'
import env from '@/utils/env'
export default {
  name: 'DataExportUrlList',
  components: {},
  props: {
    reportTypes: {
      type: Array,
      default() {
        return ['0']
      }
    }
  },
  data() {
    return {
      exportList: [],
      shareTime: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'activityUser', 'activityInfo'])
  },
  created() {
    this.getData()
  },

  methods: {
    async getData() {
      this.shareTime = uni.$u.timeFormat(new Date(), 'yyyy-mm-dd hh:MM')
      const { status, data, message } = await this.$http(
        'activity/getReportExcelList',
        {
          reportTypes: this.reportTypes,
          userAccountId: this.activityUser.userActivityAccount.id
        },
        {
          loading: true,
          headers: {
            ActivityId: this.activityInfo.id,
            UserId: this.userInfo.id,
            'Sr-AppUserId': this.activityUser.appUser.id
          }
        }
      )
      if (!status) {
        message && this.$Toast(message)
        return
      }

      this.exportList = data.filter((item) => item)
      this.exportList.forEach((item) => {
        this.$set(item, 'url', `${env.aiUrl}/promotionTools/#/pages/common/DownloadFile?file=${item.ossKey}`)
      })
    },
    copy() {
      let str = `活动：${this.activityInfo.name}\n分享时间：${this.shareTime}\n分享人：${this.activityUser.user.name}\n\n报表明细如下，请10分钟后重新点击链接下载:\n`
      this.exportList.forEach((item, index) => {
        str = `${str}${index + 1}.《${item.fileName}》 ${item.url}\n`
      })
      this.$copyText(str)
      this.$emit('closePopup')
    }
  }
}
</script>
<style scoped lang="scss">
.popup-wrap {
  padding: 0 36rpx;
  height: 100%;
  max-height: 50vh;
  display: flex;
  flex-direction: column;
  overflow-y: hidden;
  .title {
    margin-top: 60rpx;
    margin-bottom: 55rpx;
    &-line {
      height: 2rpx;
      background: #d8d8d8;
      border-radius: 4rpx;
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
    flex: 1;
    overflow-y: scroll;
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
      word-break: break-all;
    }
  }
  .download-btn {
    margin-top: 50rpx;
    margin-bottom: 50rpx;
    width: 100%;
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
