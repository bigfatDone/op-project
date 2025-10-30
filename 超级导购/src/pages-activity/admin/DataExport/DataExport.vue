<template>
  <div class="wrap">
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <div v-for="(item, index) in list" :key="index">
      <div class="title">
        {{ item.item }}
        <span class="remark">{{ item.description }}</span>
      </div>
      <div class="section">
        <div
          v-for="(child, cIndex) in item.reportBaseInfoList"
          :key="cIndex"
          class="checkbox-line op-flex op-flex-items-center"
          @click="reportItemClick(child)"
        >
          <sl-choose-icon v-model="child.checked" activeColor="#f58e18"></sl-choose-icon>
          <span>{{ child.name }}</span>
          <span class="checkbox-remark">{{ child.description }}</span>
        </div>
      </div>
    </div>

    <div class="bottom-box">
      <div class="op-flex op-flex-between">
        <div class="op-flex-xy-center" @click="handleSelectAll">
          <sl-choose-icon v-model="selectAll" activeColor="#f58e18"></sl-choose-icon>
          全选
        </div>
        <div class="select-num">已选择{{ selectedList.length }}个文件</div>
      </div>
      <div class="btn" @click="handleClick">分享</div>
    </div>

    <u-popup
      :show="showPopup"
      mode="center"
      round="45rpx"
      :zoom="false"
      :safeAreaInsetBottom="false"
      :customStyle="{ width: '610rpx', height: '753rpx' }"
    >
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
          <div class="download-title">
            {{ deadlineText }}
            报表明细如下，请10分钟后重新点击链接下载：
          </div>
          <div v-for="(item, index) in exportList" :key="index" class="download-item">
            {{ index + 1 }}.《{{ item.reportType }}》{{ item.url }}
          </div>
        </scroll-view>

        <div class="download-btn" @click="copy">复制链接文案</div>
      </div>
    </u-popup>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import env from '@/utils/env'
export default {
  data() {
    return {
      deadlineText: '为保证客户信息安全，文件下载链接有效期为1天，超时将自动回收，请及时下载保存！',
      list: [],
      selectAll: false,
      showPopup: false,
      shareTime: '',
      exportList: []
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'activityUser', 'activityInfo']),
    selectedList() {
      return Array.prototype.concat
        .apply(
          [],
          this.list.map((x) => x.reportBaseInfoList)
        )
        .filter((x) => x.checked)
    }
  },
  methods: {
    async getData() {
      const { status, data, message } = await this.$http(
        'activity/getExcelList',
        {
          userAccountId: this.activityUser.userActivityAccount.id,
          activityId: this.activityInfo.id
        },
        {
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

      this.list = data.map((x) => ({
        ...x,
        reportBaseInfoList: x.reportBaseInfoList.map((y) => ({
          ...y,
          checked: false
        }))
      }))
    },
    reportItemClick(item) {
      console.log('child.checked = !child.checked', item)
      item.checked = !item.checked
    },
    handleSelectAll() {
      const value = !this.selectAll
      this.selectAll = value
      this.list.forEach((item) => {
        item.reportBaseInfoList.forEach((form) => {
          form.checked = value
        })
      })
    },
    copy() {
      let str = `活动：${this.activityInfo.name}\n分享时间：${this.shareTime}\n分享人：${this.activityUser.user.name}\n\n${this.deadlineText}报表明细如下，请10分钟后重新点击链接下载:\n`
      this.exportList.forEach((item, index) => {
        str = `${str}${index + 1}.《${item.reportType}》 ${item.url}\n`
      })
      this.$copyText(str)
      this.showPopup = false
    },
    async handleClick() {
      if (!this.selectedList.length) {
        return this.$Toast('请选择报表')
      }
      this.shareTime = uni.$u.timeFormat(new Date(), 'yyyy-mm-dd hh:MM')
      const { status, data, message } = await this.$http(
        'activity/getReportExcelList',
        {
          reportTypes: this.selectedList.map((item) => item.code),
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
        this.$set(item, 'url', `${env.aiUrl}/promotionTools/#/pages/common/DownloadFile?fileId=${item.id}`)
      })
      this.showPopup = true
    }
  },
  onLoad() {
    this.getData()
  }
}
</script>

<style lang="scss" scoped>
.wrap {
  padding: 0 24rpx 230rpx;
  min-height: 100vh;
  background: #f7f7f7;
  .title {
    padding: 16rpx 0;
    font-size: 34rpx;
    color: #333333;
    .remark {
      margin-left: 16rpx;
      font-size: 28rpx;
      color: #999999;
    }
  }
  .section {
    margin-bottom: 20rpx;
    padding: 0 24rpx;
    background: #ffffff;
    border-radius: 12rpx;
    .checkbox-line {
      padding: 24rpx 0;
      .checkbox-remark {
        margin-left: 36rpx;
        font-size: 24rpx;
        color: #999999;
      }
    }
    .checkbox-line:not(:last-child) {
      border-bottom: 2rpx solid #dfdfdf;
    }
  }
  .bottom-box {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 24rpx 48rpx;
    background: #fff;
    box-shadow: 0rpx -11rpx 4rpx 0rpx rgba(237, 237, 237, 0.5);
    .select-num {
      font-size: 24rpx;
      color: #999999;
    }
    .btn {
      margin-top: 22rpx;
      height: 99rpx;
      line-height: 99rpx;
      background: #f58e18;
      border-radius: 8px;
      font-size: 36rpx;
      color: #ffffff;
      text-align: center;
    }
  }

  .popup-wrap {
    padding: 0 36rpx;
    height: 100%;
    max-height: 80vh;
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
      height: 100rpx;
      line-height: 100rpx;
      text-align: center;
      font-size: 32rpx;
      color: #ffffff;
      background: #f58e18;
      border-radius: 12rpx;
    }
  }
}
</style>
