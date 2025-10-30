<template>
  <div class="main">
    <div class="page-top">
      <u-navbar
        title="商场KPI"
        :placeholder="true"
        :fixed="false"
        :autoBack="true"
        bgColor="transparent"
        leftIconColor="#ffffff"
        titleStyle="color: #fff"
      ></u-navbar>
    </div>
    <div class="page-content op-p-x-lg">
      <div v-if="form" class="card">
        <div class="header">
          <div class="title">{{ form.name }}</div>
          <div class="change" @click="showTotalList = true">切换</div>
        </div>
        <div class="date op-flex">
          <u-icon class="clock" name="clock" color="#D62025" size="30rpx"></u-icon>
          {{ form.startTime.split(' ')[0] }}至{{ form.endTime.split(' ')[0] }}
        </div>
        <div v-for="(item, index) in classfiyList" :key="index" class="item">
          <div class="item-title">
            <div class="brand">
              {{ isPersonal ? '总体进度' : item.marketClassifyName }}
            </div>
            <div class="label">整体完成{{ isPersonal ? '人数' : '商场数' }}</div>
            <div class="num">{{ item.finishNumber }}/{{ item.amount }}</div>
          </div>
          <div class="progress-list">
            <div v-for="(task, tIndex) in item.targetVOList" :key="tIndex">
              <span>{{ getTargetTypeName(task.targetType) }}</span>
              <Progress
                width="244rpx"
                height="31rpx"
                :sum="task.amount"
                :cur="task.finishNumber"
                background="linear-gradient(90deg, #EC4A44, #FAA33F)"
                blockBackground="#ccc"
                radius="16rpx"
              ></Progress>
            </div>
          </div>
          <div class="button-block">
            <div class="show-button op-flex-xy-center" @click="toggleList(item)">
              <img class="triangle" :src="item.isShow ? imgList[0] : imgList[1]" />
              <span>{{ item.isShow ? '收起' : '展开' }}排行榜</span>
            </div>
          </div>
          <div v-show="item.isShow" class="ranking">
            <div class="search-bar">
              <u-icon name="search" color="#ffffff" size="34rpx"></u-icon>
              <input
                :placeholder="isPersonal ? '请输入员工姓名' : '请输入商场组织编码'"
                placeholder-style="color: #ffffff"
                @change="search($event, item)"
              />
              <div v-if="isOrg" class="org-button" @click="showMarketLevelFun(item)">
                {{ item.searchMarketLevel ? `${item.searchMarketLevel}商场` : '全部市场等级商场' }}
                <u-icon name="arrow-down" color="#6A6A6A" size="28rpx"></u-icon>
              </div>
            </div>
            <div class="tab-bar">
              <div :class="{ active: item.tabStatus === 'finishedList' }" @click="chooseTab(item, 'finishedList')">
                已完成（{{
                  item.loading
                    ? ''
                    : item.currentShowFinishedNum !== undefined
                    ? item.currentShowFinishedNum
                    : item.taskerListObj.finishedList.length
                }}）
              </div>
              <div :class="{ active: item.tabStatus === 'unFinishedList' }" @click="chooseTab(item, 'unFinishedList')">
                未完成（{{
                  item.loading
                    ? ''
                    : item.currentShowUnFinishedNum !== undefined
                    ? item.currentShowUnFinishedNum
                    : item.taskerListObj.unFinishedList.length
                }}）
              </div>
            </div>
            <u-loadmore v-if="item.loading" status="loading" loading-text="努力加载中" bgColor="transparent" />
            <template v-else>
              <div v-for="(market, mIndex) in item.pageList" :key="mIndex" class="ranking-item">
                <div>
                  <div v-if="market.finishTime" class="finish-time-block">
                    <div class="finish-time">
                      <span>完成时间</span>
                      {{ market.finishTime }}
                    </div>
                  </div>
                  <div class="org-info">
                    <div v-if="isOrg && item.tabStatus === 'finishedList' && mIndex < 3" class="no">
                      <span>{{ mIndex + 1 }}</span>
                    </div>
                    <div v-if="isOrg" class="info">
                      <div class="orgName">{{ market.orgName }}（{{ market.orgNo }}）</div>
                      <div class="row">
                        <span>{{ market.marketLevel }}商场</span>
                        <div class="show-data-button op-flex-xy-center" :class="{ orange: !market.isShow }" @click="toggleItem(market)">
                          <img class="triangle" :src="market.isShow ? imgList[0] : imgList[1]" />
                          {{ market.isShow ? '收起' : '展开' }}
                        </div>
                      </div>
                    </div>

                    <div v-if="isPersonal" class="no">
                      <img v-if="market.avatar" :src="market.avatar" alt="" />
                    </div>
                    <div v-if="isPersonal" class="info">
                      <div class="orgName">
                        {{ market.name }}
                      </div>
                      <div class="row">
                        <span>{{ market.orgName }}（{{ market.orgNo }}）</span>
                      </div>
                      <div class="row">
                        <span></span>
                        <div class="show-data-button op-flex-xy-center" :class="{ orange: !market.isShow }" @click="toggleItem(market)">
                          <img class="triangle" :src="market.isShow ? imgList[0] : imgList[1]" />
                          {{ market.isShow ? '收起' : '展开' }}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <template v-if="market.isShow">
                  <div class="ranking-data-list">
                    <div v-for="(task, tIndex) in market.taskStatistics" :key="tIndex">
                      <span class="data-label">{{ getTargetTypeName(task.targetType) }}</span>
                      {{ task.finishNumber }}/{{ task.targetNumber }}
                    </div>
                  </div>
                </template>
              </div>
              <div v-if="item.pageList.length" class="page-info">
                第{{ item.page + 1 }}页，共{{ Math.ceil(item.currentList.length / pageSize) }}页
              </div>
              <div v-if="item.pageList.length" class="btn-box">
                <u-button class="btn" size="medium" @click="changePage(item, item.page - 1)">上一页</u-button>
                <u-button class="btn" size="medium" @click="changePage(item, item.page + 1)">下一页</u-button>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>
    <u-picker
      :show="showTotalList"
      :columns="[totalList]"
      :defaultIndex="[taskIndex]"
      keyName="label"
      @confirm="changeTask"
      :closeOnClickOverlay="true"
      @close="showTotalList = false"
      @cancel="showTotalList = false"
    ></u-picker>
    <u-picker
      :show="showMarketLevel"
      :columns="[marketLevel]"
      keyName="label"
      @confirm="changeMarketLevel"
      :closeOnClickOverlay="true"
      @close="showMarketLevel = false"
      @cancel="showMarketLevel = false"
    ></u-picker>
    <DragBall
      v-if="isShowDataExport"
      :x="dragBallX"
      :y="300"
      height="120rpx"
      width="100rpx"
      :radius="false"
      imgMode="aspectFit"
      :image="imgList[2]"
      @click="toDataExport"
    ></DragBall>
    <u-popup
      :show="showPopup"
      mode="center"
      round="45rpx"
      :zoom="false"
      :safeAreaInsetBottom="false"
      :customStyle="{ width: '610rpx', height: '753rpx' }"
    >
      <DataExportUrlList v-if="showPopup" @closePopup="showPopup = false"></DataExportUrlList>
    </u-popup>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import Progress from './components/Progress'
import DragBall from '../../../components/DragBall'
import DataExportUrlList from './components/dataExportUrlList'

import { handlePath } from '@/utils/tools'
import { getToolPermission, targetTypeList, marketList } from '@/pages-activity/static/index'

export default {
  name: 'ViewOrgKpi',
  components: {
    Progress,
    DragBall,
    DataExportUrlList
  },
  data() {
    return {
      targetTypeList,
      marketList,
      imgList: [
        handlePath('oppeinAI/32lovehome/promotionTools/brand/kpi/up.png', 60, true),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/kpi/down.png', 60, true),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/customer/data-export.png', 60, true)
      ],
      totalList: [],
      taskIndex: 0,
      showTotalList: false,
      form: null,
      classfiyList: [],
      kpiTaskId: '',
      showMarketLevel: false,
      marketLevel: [],
      pageSize: 20,
      dragBallX: 300,
      showPopup: false
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'activityUser', 'activityInfo']),
    isSuperAdmin() {
      return this.activityUser.dataAuthorityRole === 'SUPER_MANAGER'
    },
    isPersonal() {
      if (!this.form) {
        return false
      }
      return this.form.taskType === 'PERSONAL'
    },
    isOrg() {
      if (!this.form) {
        return false
      }
      return this.form.taskType === 'ORG'
    },
    isShowDataExport() {
      return getToolPermission(this.activityInfo, this.activityUser, 'exportData')
    },
    isLocal() {
      return [4, 5].includes(this.activityInfo.type)
    }
  },
  created() {
    wx.getSystemInfo({
      success: (res) => {
        if (res.windowWidth < 375) {
          this.dragBallX = 250
        }
      }
    })
  },
  onLoad(query) {
    this.kpiTaskId = query.id
    this.getDetail()
    this.getTotalList()
    this.getMarketList()
  },
  methods: {
    async getTotalList() {
      const url = this.isSuperAdmin ? 'getKpiTaskInfoList' : 'getKpiTaskConfigList'
      const { status, data, message } = await this.$http('activity/kpi/' + url, {
        activityId: this.activityInfo.id,
        userAccountId: this.activityUser.userActivityAccount.id
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.totalList = data.map((item, index) => {
        const task = item.task
        if (task.id === this.kpiTaskId) {
          this.taskIndex = index
        }
        return {
          value: task.id,
          label: `${task.name}(${task.startTime.split(' ')[0]}至${task.endTime.split(' ')[0]})`
        }
      })
    },
    async getDetail() {
      const { status, data, message } = await this.$http('activity/kpi/getKpiTaskDetailsById', {
        kpiTaskId: this.kpiTaskId
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }

      this.form = data.task
      data.taskStatisticsList.forEach((item) => {
        item.tabStatus = 'finishedList'
        item.currentList = []
        item.pageList = []
        item.page = 0
      })
      this.classfiyList = data.taskStatisticsList
      this.$set(this.classfiyList[0], 'isShow', this.isLocal ? true : false)
      await this.getKpiTaskerListById(this.classfiyList[0])
    },
    // 获取事业线下任务列表
    async getKpiTaskerListById(item) {
      this.$set(item, 'loading', true)
      const { status, data, message } = await this.$http('activity/kpi/getKpiTaskerListById', {
        kpiTaskId: this.kpiTaskId,
        marketClassify: item.marketClassify
      })
      item.loading = false
      if (!status) {
        message && this.$Toast(message)
        return
      }

      this.$set(item, 'taskerListObj', data)
      this.chooseTab(item, 'finishedList')
    },
    getTargetTypeName(type) {
      const res = this.targetTypeList.find((item) => item.value === type)
      return res ? res.label : ''
    },
    toggleItem(item) {
      this.$set(item, 'isShow', !item.isShow)
    },
    async toggleList(item) {
      if (!item.isShow && !item.taskerListObj) {
        await this.getKpiTaskerListById(item)
      }
      this.toggleItem(item)
    },
    chooseTab(item, type) {
      this.$set(item, 'tabStatus', type)
      this.$set(
        item,
        'currentList',
        item.taskerListObj[type].filter((task) => task.isOnSearch === undefined || task.isOnSearch)
      )
      item.currentList.forEach((task) => {
        this.$set(task, 'isShow', true)
      })
      if (item.currentList.length) {
        this.changePage(item, 0)
      } else {
        item.page = 0
        item.pageList = []
      }
    },
    changePage(item, page) {
      if (page < 0) {
        this.$Toast('没有上一页啦')
        return
      }
      if (page >= item.currentList.length / this.pageSize) {
        this.$Toast('没有下一页啦')
        return
      }
      item.page = page
      item.pageList = []
      this.$nextTick(() => {
        item.pageList = item.currentList.slice(item.page * this.pageSize, (item.page + 1) * this.pageSize)
        item.pageList.forEach((task) => {
          if (task.finishTime) {
            task.finishTime = task.finishTime.slice(0, -3)
          }
        })
      })
    },
    changeTask({ value }) {
      this.kpiTaskId = value[0].value
      this.classfiyList = []
      this.getDetail()
      this.showTotalList = false
    },
    getMarketList() {
      this.marketLevel.push({
        value: '',
        label: '全部市场等级商场'
      })
      this.marketList.forEach((item) => {
        this.marketLevel.push({
          value: item,
          label: `${item}商场`
        })
      })
    },
    changeMarketLevel({ value }) {
      this.currentSelectTask.searchMarketLevel = value[0].value
      this.search('', this.currentSelectTask)
      this.showMarketLevel = false
    },
    showMarketLevelFun(item) {
      this.currentSelectTask = item
      this.showMarketLevel = true
    },
    searchFun(item, task) {
      if (item.searchMarketLevel && task.marketLevel !== item.searchMarketLevel) {
        return false
      }
      if (this.isOrg && item.searchText && !task.orgNo.includes(item.searchText)) {
        return false
      }
      if (this.isPersonal && item.searchText && !task.name.includes(item.searchText)) {
        return false
      }
      return true
    },
    search(event, item) {
      item.searchText = event ? event.detail.value : ''
      item.taskerListObj.finishedList.forEach((task) => {
        this.$set(task, 'isOnSearch', true)
        task.isOnSearch = this.searchFun(item, task)
      })
      item.taskerListObj.unFinishedList.forEach((task) => {
        this.$set(task, 'isOnSearch', true)
        task.isOnSearch = this.searchFun(item, task)
      })
      this.$set(item, 'currentShowFinishedNum', item.taskerListObj.finishedList.filter((task) => task.isOnSearch).length)
      this.$set(item, 'currentShowUnFinishedNum', item.taskerListObj.unFinishedList.filter((task) => task.isOnSearch).length)
      this.chooseTab(item, item.tabStatus)
    },
    toDataExport() {
      this.showPopup = true
    }
  }
}
</script>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #f2f3f5;
}
.page-top {
  height: 387rpx;
  background: #ea3e43;
}
.page-content {
  margin-top: -200rpx;
}
.card {
  border-radius: 24rpx;
  background: #ffffff;
  padding: 0 31rpx;
  padding-bottom: 35rpx;
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 37rpx;
    margin-bottom: 20rpx;
  }
  .title {
    font-size: 34rpx;
    font-weight: 600;
    color: #131313;
  }
  .change {
    font-size: 29rpx;
    color: #f49712;
  }
  .date {
    background: #f5f6f8;
    padding: 11rpx 18rpx 11rpx 23rpx;
    color: #6a6a6a;
    font-size: 24rpx;
    border-radius: 5rpx;
    margin-bottom: 9rpx;
    .clock {
      margin-right: 9rpx;
    }
  }
  .item {
    padding-top: 34rpx;
    padding-bottom: 20rpx;
    border-bottom: 1px solid #d4d4d4;
    .item-title {
      display: flex;
      align-items: center;
      margin-bottom: 30rpx;
      .brand {
        padding: 7rpx 11rpx;
        background: #ea3e43;
        border-radius: 5rpx;
        color: #ffffff;
        margin-right: 7rpx;
        font-size: 24rpx;
      }
      .label {
        color: #131313;
        font-size: 31rpx;
        margin-right: 25rpx;
        font-weight: bold;
      }
      .num {
        font-weight: bold;
        font-size: 31rpx;
        color: #131313;
      }
    }
    .progress-list {
      display: flex;
      flex-wrap: wrap;
      margin-left: -12.5rpx;
      margin-right: -12.5rpx;
      > div {
        flex-shrink: 0;
        display: flex;
        align-items: center;
        margin: 0 12.5rpx 18rpx 12.5rpx;
        span {
          font-size: 25rpx;
          color: #6a6a6a;
          margin-right: 8rpx;
        }
      }
    }
    .button-block {
      display: flex;
      justify-content: flex-end;
      margin-bottom: 28rpx;
      .show-button {
        background: #ea3e43;
        padding: 7rpx 25rpx 7rpx 15rpx;
        border-radius: 5rpx;
        > span {
          font-size: 24rpx;
          color: #ffffff;
        }
        .triangle {
          width: 20rpx;
          height: 21rpx;
          margin-right: 8rpx;
        }
      }
    }
  }
  .ranking {
    .search-bar {
      width: 629rpx;
      height: 55rpx;
      background: #dadada;
      border-radius: 28rpx;
      padding-left: 22rpx;
      display: flex;
      align-items: center;
      margin-bottom: 43rpx;
    }
    input {
      margin-left: 20rpx;
      flex: 1;
    }
    .org-button {
      width: 273rpx;
      height: 55rpx;
      background: #ffffff;
      border-radius: 28rpx;
      font-size: 25rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #6a6a6a;
      border: 1px solid #dadada;
    }
    .ranking-item {
      padding-bottom: 34rpx;
      background: #f2f3f5;
      border-radius: 24rpx;
      padding-top: 32rpx;
      margin-bottom: 24rpx;
      padding-left: 21rpx;
      padding-right: 21rpx;
      .finish-time-block {
        display: flex;
        justify-content: flex-end;
        margin-bottom: 7rpx;
      }
      .finish-time {
        font-size: 20rpx;
        color: #6a6a6a;
        background: #ffffff;
        padding-right: 14rpx;
        border-radius: 5rpx;
        > span {
          display: inline-block;
          padding: 0 10rpx;
          height: 30rpx;
          line-height: 30rpx;
          background: #ea3e43;
          color: #ffffff;
          border-radius: 5rpx;
          margin-right: 11rpx;
        }
      }
      .org-info {
        display: flex;
        align-items: center;
        .orgName {
          font-size: 31rpx;
          color: #131313;
          font-weight: bold;
        }
        .info {
          flex: 1;
        }
        .show-data-button {
          width: 100rpx;
          height: 43rpx;
          background: #999999;
          border-radius: 5rpx;
          color: #ffffff;
          font-size: 24rpx;
          line-height: 43rpx;
        }
        .orange {
          background: #f49712;
        }
        .row {
          display: flex;
          justify-content: space-between;
          > span {
            color: #6a6a6a;
            font-size: 25rpx;
          }
        }
        .no {
          flex-shrink: 0;
          margin-right: 17rpx;
          width: 98rpx;
          height: 98rpx;
          background: #ffffff;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          > span {
            font-size: 50rpx;
            color: #f49712;
            opacity: 0.5;
          }
          > img {
            width: 100%;
            height: 100%;
          }
        }
        .triangle {
          width: 20rpx;
          height: 21rpx;
          margin: 0 11rpx;
        }
      }
      .ranking-data-list {
        display: flex;
        flex-wrap: wrap;
        margin-top: 36rpx;
        > div {
          min-width: 180rpx;
          box-sizing: border-box;
          margin-bottom: 5rpx;
          height: 39rpx;
          background: #ffffff;
          border-radius: 8rpx;
          display: flex;
          align-items: center;
          font-size: 24rpx;
          padding-right: 15rpx;
          color: #6a6a6a;
          margin-right: 10rpx;
          .data-label {
            display: inline-block;
            padding: 5rpx 10rpx;
            font-size: 24rpx;
            color: #ffffff;
            background: #b8b8b8;
            border-radius: 8rpx 0px 0px 8rpx;
            margin-right: 15rpx;
          }
        }
      }
    }
    .page-info {
      padding-bottom: 10rpx;
      font-size: 24rpx;
      color: #999;
      text-align: center;
    }
    .btn-box {
      display: flex;
      justify-content: center;
      .btn {
        margin: 0 10rpx;
      }
    }
  }
  .tab-bar {
    display: flex;
    margin-bottom: 24rpx;
    > div {
      width: 313rpx;
      height: 67rpx;
      background: #f2f3f5;
      border-radius: 8rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28rpx;
      color: #6a6a6a;
    }
    .active {
      background: #ea3e43;
      color: #ffffff;
    }
  }
}
</style>
