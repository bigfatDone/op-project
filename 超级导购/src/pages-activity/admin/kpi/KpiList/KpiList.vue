<template>
  <div class="main">
    <div class="page-top">
      <u-navbar
        title="KPI"
        :placeholder="true"
        :fixed="false"
        :autoBack="true"
        bgColor="transparent"
        leftIconColor="#ffffff"
        titleStyle="color: #fff"
      ></u-navbar>
      <div class="op-p-x-lg">
        <u-button
          size="medium"
          :hair-line="false"
          :custom-style="{
            background: '#F4AEB1',
            color: '#D62025',
            fontSize: '28rpx',
            border: 0,
            height: '58rpx',
            lineHeight: '58rpx'
          }"
          @click="clickGuide"
        >
          点击查看KPI设置操作指引 >
        </u-button>
      </div>
    </div>
    <div v-if="list.length" class="page-content op-p-x-lg">
      <ContentCard
        v-for="(item, index) in list"
        :key="index"
        :title="item.task.taskType === 'PERSONAL' ? '个人考核' : '商场考核'"
        :linkText="item.task.name"
        :show-link-icon="false"
      >
        <div slot="body">
          <div class="kpi-card">
            <div class="kpi-card-date">
              <u-icon name="clock" color="#D62025" size="30rpx"></u-icon>
              <span class="date">{{ item.task.startTime.split(' ')[0] }}至{{ item.task.endTime.split(' ')[0] }}</span>
              <span class="status">{{ item.task.status }}</span>
            </div>
            <template v-if="item.task.status !== '未开始'">
              <div v-for="(statItem, statIndex) in item.taskStatisticsList" :key="statIndex" class="target" @click="toDetailPage(item)">
                <div class="data-row">
                  <span>{{ statItem.finishNumber }}/{{ statItem.amount }}</span>
                  <span>
                    查看明细
                    <div class="triangle"></div>
                  </span>
                </div>
                <div v-if="item.task.taskType === 'PERSONAL'" class="target-name">
                  <span class="name">整体完成人数</span>
                </div>
                <div v-if="item.task.taskType === 'ORG'" class="target-name">
                  <span class="brand">{{ statItem.marketClassifyName }}</span>
                  <span class="name">整体完成商场数</span>
                </div>
                <img class="target-icon" :src="imgList[1]" />
              </div>
            </template>
            <div class="footer">
              <div @click="toAddPage(item)">
                <img :src="imgList[0]" />
                <span>编辑</span>
              </div>
            </div>
          </div>
        </div>
      </ContentCard>
    </div>
    <div class="add-button" @click="toAddPage()">新增 +</div>

    <u-popup :show="showPreviewVideo" mode="bottom" :safeAreaInsetBottom="false">
      <PreviewVideo v-if="showPreviewVideo" :url="imgList[2]" @close="showPreviewVideo = false"></PreviewVideo>
    </u-popup>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import ContentCard from '@/pages-activity/admin/index/components/ContentCard.vue'
import PreviewVideo from './components/PreviewVideo'

import { handlePath } from '@/utils/tools'

export default {
  components: {
    ContentCard,
    PreviewVideo
  },
  data() {
    return {
      list: [],
      imgList: [
        handlePath('oppeinAI/32lovehome/promotionTools/brand/kpi/edit.png', 750, true),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/kpi/task-icon.png', 750, true),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/kpi/KPI.mp4', null, true)
        // handlePath('oppeinAI/32lovehome/brand/login/qrCode.jpg', 750, true),
      ],
      showPreviewVideo: false
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'activityUser', 'activityInfo'])
  },
  methods: {
    async getList() {
      const { status, data, message } = await this.$http('activity/kpi/getKpiTaskInfoList', {
        activityId: this.activityInfo.id,
        userAccountId: this.activityUser.userActivityAccount.id
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.list = data
    },
    toAddPage(item) {
      this.$jumpTo({
        name: 'activity-kpi-add',
        params: {
          id: item ? item.task.id : ''
        }
      })
    },
    toDetailPage(item) {
      this.$jumpTo({
        name: 'activity-kpi-detail',
        params: {
          id: item.task.id
        }
      })
    },
    clickGuide() {
      this.showPreviewVideo = true
    }
  },
  onShow() {
    this.getList()
  },
  // 下拉刷新
  async onPullDownRefresh() {
    await this.getList()
    uni.stopPullDownRefresh()
  }
}
</script>

<style lang="scss" scoped>
.main {
  position: relative;
  padding-top: 227rpx;
  padding-bottom: 154rpx;
  min-height: 100vh;
  overflow: hidden;
  background: #f2f3f5;
  .page-top {
    position: absolute;
    top: 0;
    width: 100%;
    height: 368rpx;
    background: #ea3e43;
  }
  /deep/.card-wrap {
    padding: 0 !important;
    margin-bottom: 24rpx;
    .card-header {
      padding: 37rpx 30rpx 0 30rpx;
    }
  }
  .page-content {
    margin-top: 48rpx;
    .kpi-card {
      padding: 0 30rpx;
      &-date {
        margin-top: 37rpx;
        margin-bottom: 19rpx;
        padding-left: 23rpx;
        padding-right: 18rpx;
        width: fit-content;
        height: 44rpx;
        display: flex;
        align-items: center;
        background: #f5f6f8;
        border-radius: 5rpx;
        font-size: 26rpx;
        color: #6a6a6a;
      }
      .date {
        font-size: 26rpx;
        color: #6a6a6a;
        margin-left: 8rpx;
      }
      .status {
        display: inline-block;
        width: 75rpx;
        height: 29rpx;
        text-align: center;
        line-height: 29rpx;
        margin-left: 18rpx;
        color: #ffffff;
        font-size: 20rpx;
        background: #f49712;
        border-radius: 4px;
      }
      .footer {
        margin-top: 39rpx;
        display: flex;
        height: 71rpx;
        bottom: 0;
        border-top: 1px solid #f2f3f5;
        > div {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 29rpx;
          img {
            width: 29rpx;
            height: 29rpx;
            margin-right: 18rpx;
          }
        }
      }
    }
    .target {
      position: relative;
      margin-bottom: 15rpx;
      background: #fdeeef;
      border-radius: 16rpx;
      overflow: hidden;
      .target-name {
        position: relative;
        z-index: 1;
        padding-left: 43rpx;
        margin-top: 29rpx;
        padding-bottom: 31rpx;
        display: flex;
        align-items: center;
        .name {
          color: #6a6a6a;
          font-size: 28rpx;
        }
        .brand {
          display: inline-block;
          padding: 3rpx 11rpx;
          background: #ea3e43;
          border-radius: 5rpx;
          color: #ffffff;
          font-size: 19rpx;
          margin-right: 10rpx;
        }
      }
      .data-row {
        padding-top: 34rpx;
        display: flex;
        padding-left: 43rpx;
        padding-right: 112rpx;
        align-items: center;
        justify-content: space-between;
        > span:first-child {
          color: #6a6a6a;
          font-size: 44rpx;
          font-weight: bold;
        }
        > span:last-child {
          display: flex;
          align-items: center;
          color: #ea3e43;
        }
      }
      .target-icon {
        position: absolute;
        bottom: 0;
        right: 0;
        z-index: 0;
        width: 130rpx;
        height: 112rpx;
      }
    }
    .triangle {
      width: 0;
      height: 0;
      border-top: 12rpx solid transparent;
      border-left: 20rpx solid #ea3e43;
      border-bottom: 12rpx solid transparent;
      margin-left: 9rpx;
    }
  }
}
.add-button {
  position: fixed;
  bottom: 30rpx;
  left: 30rpx;
  z-index: 10;
  color: #ffffff;
  border-radius: 16rpx;
  text-align: center;
  line-height: 94rpx;
  font-weight: bold;
  font-size: 39rpx;
  height: 94rpx;
  background: linear-gradient(0deg, #f33353, #ff7955);
  width: 690rpx;
}
</style>
