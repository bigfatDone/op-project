<template>
  <div class="group-product__list">
    <div id="navBox">
      <sl-navbar :showSearchBtn="false"></sl-navbar>
      <div class="head">
        <sl-search
          @onSearch="onSearch"
          placeholder="请输入编码和名称"
          v-model="fileKeyword"
          clearabled
          bgColor="#F0F1F4"
          backgroundColor="#ffffff"
        ></sl-search>
      </div>
    </div>
    <div class="tabs">
      <AnnouncementTagScreen
        :navBoxHeight="navBoxHeight + 'px'"
        :loading="loading"
        @confirm="handleSearch"
        :type="type"
        :status="status"
      ></AnnouncementTagScreen>
    </div>

    <sl-scroll-list ref="scrollList" :list="dataList" :total="total" :loading="loading" @reachBottom="reachBottom">
      <template slot="content" v-if="dataList.length">
        <view v-if="['all', 'unread'].includes(status)">
          <view class="op-flex op-flex-y-center op-flex-between status-box">
            <view class="status-title">未读</view>
            <view class="time-title op-flex-y-center">
              <view>最早</view>
              <sl-icon name="cangpeitubiao_paixuzhandianpaixu" size="40rpx" color="#666"></sl-icon>
            </view>
          </view>
          <view class="scroll-list op-p-20">
            <FileItem :item="item" v-for="(item, index) in dataListUnread" :key="index" class="item-box"></FileItem>
          </view>
          <view
            v-if="!dataListUnread.length && dataList.length"
            style="text-align: center; font-size: 26rpx; color: #666666"
            class="op-m-lg"
          >
            暂无数据
          </view>
        </view>
        <view v-if="['all', 'read'].includes(status)">
          <view class="op-flex op-flex-y-center op-flex-between status-box">
            <view class="status-title">已读</view>
            <view class="time-title op-flex-y-center">
              <view>最早</view>
              <sl-icon name="cangpeitubiao_paixuzhandianpaixu" size="40rpx" color="#666"></sl-icon>
            </view>
          </view>
          <view class="scroll-list op-p-20">
            <FileItem :item="item" v-for="(item, index) in dataListRead" :key="index" class="item-box"></FileItem>
          </view>
          <view v-if="!dataListRead.length && dataList.length" style="text-align: center; font-size: 26rpx; color: #666666" class="op-m-lg">
            暂无数据
          </view>
        </view>
      </template>
    </sl-scroll-list>
  </div>
</template>
<script>
import AnnouncementTagScreen from './components/announcement-tag-screen.vue'
import FileItem from './components/file-item.vue'

import { handlePathV2 } from '@/utils/tools'

import env from '@/utils/env'

import { stringify } from 'qs'

import { uniRequestPromise } from '@/utils/uniapi'
import { mapGetters } from 'vuex'

export default {
  components: { AnnouncementTagScreen, FileItem },
  data() {
    return {
      // 区分类型
      type: '',
      loading: '',
      // 未读列表
      dataListUnread: [],
      loadingUnread: '',
      totalUnread: 0,
      // 已读列表
      dataListRead: [],
      loadingRead: '',
      totalRead: 0,
      fileKeyword: '',
      // all 全部 read已读 unread未读
      status: 'all',
      // 存储筛选参数
      params: {},
      // read已读
      paramsRead: {
        PageIndex: 1,
        PageSize: 10
      },
      // unread未读
      paramsUnread: {
        PageIndex: 1,
        PageSize: 10
      },
      navBoxHeight: 0
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    dataList() {
      if (this.status === 'all') {
        return [...this.dataListUnread, ...this.dataListRead]
      } else {
        return this.status === 'read' ? this.dataListRead : this.dataListUnread
      }
    },
    total() {
      if (this.status === 'all') {
        return this.totalUnread + this.totalRead
      } else {
        return this.status === 'read' ? this.totalRead : this.totalUnread
      }
    },
    // 老板 集团人员
    isBossOrGroupPerson() {
      return ['LaoBan'].includes(this.userInfo?.positionType) || this.userInfo?.orgId === '1'
    }
  },
  methods: {
    handlePath(path, size = 1024) {
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        if (this.status === 'all') {
          if (this.dataListUnread.length < this.totalUnread) {
            this.getPDataList(this.paramsUnread.PageIndex + 1, 'unread')
          } else if (this.dataListRead.length < this.totalRead) {
            this.getPDataList(this.paramsRead.PageIndex + 1, 'read')
          }
        } else if (this.status === 'read') {
          this.getPDataList(this.paramsRead.PageIndex + 1, 'read')
        } else {
          this.getPDataList(this.paramsUnread.PageIndex + 1, 'unread')
        }
      }
    },
    async getPDataList(pageIndex = 1, status = 'read') {
      if (pageIndex === 1) {
        status === 'read' && (this.dataListRead = [])
        status === 'unread' && (this.dataListUnread = [])
      }
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      if (status === 'read') {
        this.paramsRead.PageIndex = pageIndex
        this.paramsRead.Read = true
        this.paramsRead.FileKeyword = this.fileKeyword
        // // 老板 集团人员看全部 不传hasPrice
        !this.isBossOrGroupPerson && (this.paramsRead.HasPrice = false)
      } else {
        this.paramsUnread.PageIndex = pageIndex
        this.paramsUnread.Read = false
        this.paramsUnread.FileKeyword = this.fileKeyword
        // // 老板 集团人员看全部 不传hasPrice
        !this.isBossOrGroupPerson && (this.paramsUnread.HasPrice = false)
      }
      const { Msg, Data, TotalCount, Succeed } = await uniRequestPromise({
        url: `${env.plmGateway}/Files/SearchFiles?${stringify(status === 'read' ? this.paramsRead : this.paramsUnread, {
          arrayFormat: 'repeat'
        })}`,
        method: 'get'
      })
      this.loading = 'success'
      if (!Succeed) {
        this.loading = 'error'
        this.$Toast(Msg || '列表获取失败')
        return
      }
      if (status === 'read') {
        this.dataListRead = pageIndex === 1 ? Data : this.dataListRead.concat(Data)
        this.totalRead = TotalCount
      } else {
        this.dataListUnread = pageIndex === 1 ? Data : this.dataListUnread.concat(Data)
        this.totalUnread = TotalCount
        // 全部的状态下，先请求未读，未读不足10条时，自动加载已读
        if (this.totalUnread <= 10 && this.status === 'all') {
          this.paramsRead = {
            PageIndex: 1,
            PageSize: 10,
            UserName: this.userInfo?.account,
            ...this.params
          }
          this.getPDataList(1, 'read')
        }
      }
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
    },
    onSearch() {
      this.handleSearch(this.params)
    },
    async handleSearch(params) {
      this.dataListRead = []
      this.dataListUnread = []
      this.params = params
      // 全部undefined 未读false
      if (params.Read === undefined || params.Read === false) {
        params.Read === undefined && (this.status = 'all')
        params.Read === false && (this.status = 'unread')
        this.paramsUnread = {
          PageIndex: 1,
          PageSize: 10,
          UserName: this.userInfo?.account,
          ...params
        }
        this.getPDataList(1, 'unread')
      } else if (params.Read === true) {
        // 已读true
        this.status = 'read'
        this.paramsRead = {
          PageIndex: 1,
          PageSize: 10,
          UserName: this.userInfo?.account,
          ...params
        }
        this.getPDataList(1, 'read')
      }
    }
  },
  async onLoad(query) {
    this.type = query?.type
    this.status = query?.status || 'all'
    if (this.status === 'unread') {
      this.params.Read = false
    }
    if (!this.navBoxHeight) {
      const navBox = await this.$u.getRect('#navBox')
      this.navBoxHeight = navBox.height
    }
  },
  onShow() {
    // 回到当前页面刷新数据
    if (Object.keys(this.params).length) {
      this.handleSearch(this.params)
    }
  }
}
</script>
<style lang="scss" scoped>
.group-product__list {
  .scroll-list {
    .item-box {
      width: 100%;
    }
  }
  .status-box {
    padding: 24rpx 24rpx 0;
  }

  .status-title {
    font-weight: 400;
    font-size: 28rpx;
    color: #333333;
  }
  .time-title {
    font-weight: 400;
    font-size: 24rpx;
    color: #666666;
  }
}
</style>
