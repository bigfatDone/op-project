<template>
  <sl-scroll-page :list="dataList" :total="total" :loading="loadStatus" @reachBottom="reachBottom" ref="opScrollList">
    <template #content>
      <sl-search @onSearch="onSearch" placeholder="请输入公告标题" v-model="params.title" clearabled></sl-search>

      <view class="interactTrail-tabs op-flex op-p-y-base op-p-x-lg">
        <view
          v-for="(item, index) in typeList"
          :key="item.title"
          @click="tabsChange(index)"
          :class="['item', item.value === params.type && 'active']"
        >
          {{ item.title }}
        </view>
      </view>

      <div class="op-flex op-flex-between o-btns">
        <div class="op-flex-xy-center" @click="isUnreadChange">
          <sl-choose-icon v-model="isUnread"></sl-choose-icon>
          只显示未读
        </div>
        <div class="select-all" @click="handleNoticeLog">全部设为已读</div>
      </div>
      <div class="op-p-x-lg">
        <div class="o-wrapper" @click="toArticle(item)" v-for="(item, index) in dataList" :key="index">
          <div class="o-header">
            <div class="o-top" v-if="item.top">置顶</div>
            <div class="o-title">{{ item.title }}</div>
          </div>
          <div class="o-time" v-if="item.publishDt">{{ item.publishDt | date('yyyy年mm月dd日') }}</div>
          <div class="o-content">
            <div><image :src="handlePath(item.cover)" mode="aspectFill" v-if="item.cover"></image></div>
            <div class="o-article">{{ item.content }}</div>
          </div>
        </div>
      </div>
    </template>
  </sl-scroll-page>
</template>
<script>
import { mapGetters } from 'vuex'
import { Confirm } from '@/utils/dialog'
import { handlePath } from '@/utils/tools'
export default {
  name: 'OfficeList',
  data() {
    return {
      loadStatus: '',
      typeList: [
        { title: '全部', value: null },
        { title: '新功能上线', value: 0 },
        { title: '重要通知', value: 1 },
        { title: '战报来袭', value: 2 }
      ],
      total: 0,
      dataList: [],
      params: {
        publishChannel: '1',
        status: 1,
        type: null,
        title: '',
        pageNo: 1,
        pageSize: 20
      },
      isUnread: false
    }
  },
  computed: {
    ...mapGetters(['systemInfo', 'activityUser'])
  },
  methods: {
    handlePath,
    async tabsChange(index) {
      this.params.type = this.typeList[index].value
      await this.getDataList()
    },

    async isUnreadChange() {
      this.isUnread = !this.isUnread
      await this.getDataList()
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    async getDataList(pageNo = 1) {
      if (this.loadStatus === 'loading') {
        return false
      }
      this.params.pageNo = pageNo
      pageNo === 1 && (this.dataList = [])
      this.loadStatus = 'loading'
      const params = {
        ...this.params,
        readStatus: this.isUnread ? 0 : '',
        userId: this.activityUser.id
      }
      this.isFavorite && (params.isCollection = 1)
      const { status, data, message } = await this.$http('activity/getMyNoticeList', params)
      if (!status || !data) {
        this.loadStatus = 'error'
        message && this.$Toast(message)
        return false
      }
      this.total = data.total
      const list = data.records
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.loadStatus = 'success'
    },

    handleNoticeLog() {
      Confirm({
        title: '温馨提示',
        content: '是否确认全部设为已读',
        confirm: async () => {
          const { status, message } = await this.$http('activity/insertNoticeLog', {
            type: 1,
            noticeIds: [],
            userId: this.activityUser.id
          })
          if (!status) {
            message && this.$Toast(message)
            return
          }
          await this.getDataList()
        }
      })
    },
    async toArticle(item) {
      const { status } = await this.$http('activity/insertNoticeLog', {
        noticeIds: [item.id],
        type: 1,
        userId: this.activityUser.id
      })
      if (!status) {
        return
      }
      this.$jumpTo({
        name: 'activity-office-detail',
        params: {
          id: item.id
        }
      })
    }
  },
  async onLoad() {
    await this.getDataList()
  }
}
</script>

<style lang="scss" scoped>
.interactTrail-tabs {
  .item {
    flex: 1;
    color: #333;
    height: 64rpx;
    line-height: 64rpx;
    font-size: 28rpx;
    text-align: center;
    border-radius: 40rpx;
    background: #eaecf1;
    &.active {
      color: #fff;
      background: #4378ff;
    }
    & + .item {
      margin-left: $uni-spacing-row-lg;
    }
  }
}
.o-btns {
  font-size: 30rpx;
  margin: 20rpx;
  .select-all {
    &:hover {
      color: #f19048;
    }
  }
}
.o-wrapper {
  padding: 20rpx;
  cursor: pointer;
  background: #ffffff;
  border-radius: 20rpx;
  margin-bottom: 20rpx;
  &:hover {
    background: #dedad8;
  }
  .o-header {
    display: flex;
    .o-top {
      width: 90rpx;
      background: red;
      color: #ffffff;
      border-radius: 4rpx;
      text-align: center;
    }
    .o-title {
      font-size: 30rpx;
      font-weight: bold;
      margin-left: 10rpx;
      margin-right: 10rpx;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
  .o-time {
    font-size: 24rpx;
    text-align: right;
    color: #8a919f;
  }
  .o-content {
    display: flex;
    margin-top: 10rpx;
    padding-bottom: 10rpx;
    image {
      margin-right: 20rpx;
      width: 120rpx;
      height: 120rpx;
      border-radius: 17rpx;
    }
    .o-article {
      text-overflow: -o-ellipsis-lastline;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      line-clamp: 3;
      -webkit-box-orient: vertical;
      word-break: break-all;
      max-height: 4em;
      color: #686b6f;
    }
  }
}
</style>
