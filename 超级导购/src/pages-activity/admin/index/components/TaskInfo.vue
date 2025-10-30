<template>
  <div v-if="list.length" class="module-wrap">
    <div v-for="(item, index) in list" :key="index">
      <template v-if="isSuperAdmin && item.task.taskType === 'ORG'">
        <ContentCard :title="item.task.name" linkText="查看详情" :countDown="item.task.countDown" @clickLink="toDetailPage(item)">
          <div class="task-card op-flex" :class="{ 'task-card-multi': item.taskStatisticsList.length > 2 }" slot="body">
            <div v-for="(task, tIndex) in item.taskStatisticsList" :key="tIndex" class="op-flex-1 task-card-item">
              <div class="task-card-title">整体完成商场数</div>
              <div class="task-card-num">
                <span class="op-m-r-lg">{{ task.finishNumber }}/{{ task.amount }}</span>
                <u-icon name="play-right-fill" color="#C38B52" size="28rpx"></u-icon>
              </div>
              <span class="task-card-tag">{{ task.marketClassifyName }}</span>
              <img class="target-icon" :src="imgList[0]" />
            </div>
          </div>
        </ContentCard>
        <u-gap v-if="index !== list.length - 1" height="30"></u-gap>
      </template>

      <template v-if="isSuperAdmin && item.task.taskType === 'PERSONAL'">
        <ContentCard :title="item.task.name" linkText="查看详情" :countDown="item.task.countDown" @clickLink="toDetailPage(item)">
          <div slot="body">
            <div class="task-card">
              <div v-for="(task, tIndex) in item.taskStatisticsList" :key="tIndex" class="task-card-item task-card-bigger">
                <div class="task-card-num">
                  <span class="op-m-r-lg">{{ task.finishNumber }}/{{ task.amount }}</span>
                  <u-icon name="play-right-fill" color="#C38B52" size="28rpx"></u-icon>
                </div>
                <div class="task-card-title">整体完成人数</div>
                <img class="target-icon" :src="imgList[0]" />
              </div>
            </div>
          </div>
        </ContentCard>
        <u-gap v-if="index !== list.length - 1" height="30"></u-gap>
      </template>

      <template v-if="!isSuperAdmin && item.task.taskType === 'ORG'">
        <ContentCard
          v-if="!isSuperAdmin"
          :title="item.task.name"
          subTitle="商场任务"
          linkText="查看详情"
          :countDown="item.task.countDown"
          @clickLink="toDetailPage(item)"
        >
          <div slot="body">
            <div v-for="(market, mIndex) in item.taskerList" :key="mIndex" class="progress-card op-flex">
              <div class="label">{{ market.marketName }}</div>
              <div class="progress-box op-flex-1">
                <u-row gutter="16">
                  <u-col v-for="(task, tIndex) in market.taskStatistics" :key="tIndex" span="4">
                    <div class="progress-item">
                      <u-circle-progress active-color="#FEBE3E" width="150" :percent="task.percent">
                        <view class="progress-content">
                          <div class="progress-percentage">
                            <span class="num">{{ task.percent }}</span>
                            %
                          </div>
                          <div class="progress-info">{{ task.finishNumber }}/{{ task.targetNumber }}</div>
                        </view>
                      </u-circle-progress>
                      <div class="progress-name">{{ getTargetTypeName(task.targetType) }}完成</div>
                    </div>
                  </u-col>
                </u-row>
              </div>
            </div>
          </div>
        </ContentCard>
        <u-gap v-if="index !== list.length - 1" height="30"></u-gap>
      </template>

      <template v-if="!isSuperAdmin && item.task.taskType === 'PERSONAL'">
        <ContentCard :title="item.task.name" linkText="查看详情" :countDown="item.task.countDown" @clickLink="toDetailPage(item)">
          <div
            v-if="item.taskerList && item.taskerList.length && item.taskerList[0].taskStatistics"
            class="line-progress-box op-flex"
            slot="body"
          >
            <div v-for="(task, tIndex) in item.taskerList[0].taskStatistics" :key="tIndex" class="line-progress-item op-flex-1 op-flex">
              <span class="line-progress-label">{{ getTargetTypeName(task.targetType) }}</span>
              <div class="op-flex-1 line-progress">
                <u-line-progress active-color="#FEBE3E" :percent="task.percent" :show-percent="false" height="30"></u-line-progress>
                <span class="num">{{ task.finishNumber }}/{{ task.targetNumber }}</span>
              </div>
            </div>
          </div>
        </ContentCard>
      </template>
    </div>
  </div>
</template>

<script>
import ContentCard from './ContentCard'
import { handlePath } from '@/utils/tools'
import { mapGetters } from 'vuex'
import { targetTypeList } from '@/pages-activity/static/index'

export default {
  components: {
    ContentCard
  },
  data() {
    return {
      imgList: [handlePath('oppeinAI/32lovehome/promotionTools/brand/kpi/task-icon-1.png', 200, true)],
      list: []
    }
  },
  computed: {
    ...mapGetters(['activityUser', 'activityInfo']),
    isSuperAdmin() {
      return this.activityUser.dataAuthorityRole === 'SUPER_MANAGER'
    }
  },
  methods: {
    async initData() {
      this.list = []
      const { status, data, message } = await this.$http('activity/kpi/getKpiTaskByAccountId', {
        activityId: this.activityInfo.id,
        userAccountId: this.activityUser.userActivityAccount.id
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      const now = new Date().getTime()
      data.forEach((item) => {
        item.task.countDown = (new Date(item.task.endTime).getTime() - now) / 1000
      })
      this.list = data
      if (!this.isSuperAdmin) {
        this.list.forEach((item) => {
          item.taskerList &&
            item.taskerList.forEach((market) => {
              market.taskStatistics &&
                market.taskStatistics.forEach((task) => {
                  task.percent = Math.ceil((task.finishNumber / task.targetNumber) * 100)
                  task.percent = task.percent > 100 ? 100 : task.percent
                })
            })
        })
      }
    },
    toDetailPage(item) {
      this.$jumpTo({
        name: 'activity-kpi-detail',
        params: {
          id: item.task.id
        }
      })
    },
    getTargetTypeName(type) {
      const res = targetTypeList.find((item) => item.value === type)
      return res ? res.label : ''
    }
  }
}
</script>

<style lang="scss" scoped>
.module-wrap {
  margin-bottom: 30rpx;
}
.task-card {
  margin: 38rpx -8rpx 0;
  .task-card-item {
    position: relative;
    margin: 0 8rpx;
    padding: 19rpx 0 19rpx 29rpx;
    background: #fff5df;
    border-radius: 17rpx;
    .task-card-title {
      position: relative;
      z-index: 10;
      margin-bottom: 9rpx;
      font-size: 28rpx;
      color: #b4844e;
    }
    .task-card-num {
      position: relative;
      z-index: 10;
      margin-bottom: 24rpx;
      display: flex;
      font-size: 44rpx;
      font-family: Arial;
      font-weight: bold;
      color: #c38b52;
    }
    .task-card-tag {
      position: relative;
      z-index: 10;
      padding: 4rpx 13rpx;
      color: #fff5df;
      font-size: 24rpx;
      background: #c38b52;
      border-radius: 4px;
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
  .task-card-bigger {
    padding: 34rpx 43rpx;
    .task-card-title {
      font-size: 32rpx;
    }
  }
}
.task-card-multi {
  margin-bottom: -16rpx;
  flex-wrap: wrap;
  .task-card-item {
    margin-bottom: 16rpx;
    max-width: calc(50% - 16rpx);
    flex-basis: 50%;
  }
}
.progress-card {
  padding-top: 40rpx;
  .label {
    padding: 33rpx 5rpx;
    font-size: 22rpx;
    color: #ffffff;
    writing-mode: vertical-lr;
    border-top-right-radius: 16rpx;
    border-bottom-right-radius: 16rpx;
    background: linear-gradient(90deg, #ec4a44, #faa33f);
  }
  .progress-item {
    text-align: center;
    .progress-content {
      width: 106rpx;
      height: 106rpx;
      display: flex;
      flex-direction: column;
      justify-content: center;
      text-align: center;
      border-radius: 50%;
      background: #e2e2e2;
      .progress-percentage {
        font-size: 17rpx;
        color: #828181;
        .num {
          font-size: 33rpx;
        }
      }
      .progress-info {
        font-size: 17rpx;
        color: #131313;
      }
    }
    .progress-name {
      margin-top: 20rpx;
      font-size: 25rpx;
      color: #6a6a6a;
      text-align: center;
    }
  }
}
.line-progress-box {
  margin-top: 40rpx;
  .line-progress-item {
    margin: 0 14rpx;
  }
  .line-progress-label {
    margin-right: 7rpx;
    font-size: 25rpx;
    color: #6a6a6a;
  }
  .line-progress {
    position: relative;
    .num {
      position: absolute;
      top: 0;
      left: 20rpx;
      font-size: 24rpx;
      color: #fff;
    }
  }
}
</style>
