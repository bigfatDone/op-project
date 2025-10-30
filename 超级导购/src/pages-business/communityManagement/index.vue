<template>
  <view class="community">
    <view class="community-search" id="searchBox">
      <view class="search-box">
        <sl-search
          class="op-flex-1"
          placeholder="小区名称搜索"
          padding="0"
          backgroundColor="#FFF"
          v-model="params.name"
          @onSearch="onSearch"
          @onClear="onSearch"
          :showAction="false"
          ref="opSearchRef"
        >
          <template #right>
            <view class="search-btn" @click="onSearch">搜索</view>
          </template>
        </sl-search>
      </view>
    </view>
    <sl-scroll-page
      :loading="loading"
      :list="dataList"
      :total="dataList.length"
      :height="scrollHeight"
      :scroll-y="true"
      class="template-list"
    >
      <template #content>
        <view class="community-content op-p-x-20">
          <view class="op-p-y-10 op-flex-y-center op-font-sm op-color-333">
            <view style="width: 180rpx; margin: 10rpx 0">
              <u-button
                icon="plus"
                type="primary"
                :hairline="true"
                text="新增小区"
                iconColor="#FFF"
                shape="circle"
                size="mini"
                :customStyle="{ opacity: 0.9 }"
                @click="addCommunity"
              ></u-button>
            </view>
          </view>
          <view class="op-case-content">
            <view class="op-case-content-box">
              <view v-for="(item, index) in dataList" :key="index" :class="{ 'op-m-b-base': index !== dataList.length - 1 }">
                <CommunityItem :item="item" @change="change"></CommunityItem>
              </view>
            </view>
          </view>
        </view>
      </template>
    </sl-scroll-page>
    <SaveCommunityPopup ref="saveCommunityPopup" @change="change"></SaveCommunityPopup>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import { formatDate } from '@/utils/tools'
import CommunityItem from './components/CommunityItem.vue'
import SaveCommunityPopup from './components/SaveCommunityPopup.vue'

export default {
  components: { CommunityItem, SaveCommunityPopup },
  data() {
    return {
      loading: '',
      total: 0,
      dataList: [],
      scrollHeight: 0,
      params: {
        name: '', // 小区名称
        orgId: '',
        pageSize: 20, // 类型：Number  必有字段  备注：无
        pageNo: 1 // 类型：Number  必有字段  备注：无
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    formatDate: formatDate,

    // 重置搜索参数
    resetParams() {
      this.params = {
        name: '', // 小区名称
        orgId: '',
        pageSize: 20, // 类型：Number  必有字段  备注：无
        pageNo: 1 // 类型：Number  必有字段  备注：无
      }
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    // 输入框搜索 change
    onSearch() {
      this.loadStatus = 'loadmore'
      this.params.searchKeyword = this.searchKeyword
      this.getDataList()
    },
    // 初始化加载
    async initStart() {
      this.dataList = []
      await this.resetParams()
      await this.getDataList()
    },
    change() {
      this.initStart()
    },
    addCommunity() {
      this.$refs.saveCommunityPopup.open({ type: 'add', title: '新增小区' })
    },
    // 获取列表数据
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      pageNo === 1 && (this.dataList = [])
      this.params.pageNo = pageNo
      this.loading = 'loading'
      const { status, data, message } = await this.$http('business/selectCommunityPage', this.params, {
        loading: pageNo === 1 ? '请求数据中' : false
      })
      if (!status) {
        this.loading = 'error'
        uni.showToast({ title: message || '数据获取失败', icon: 'none' })
        return
      }

      this.loading = 'success'
      const list = data.records || []
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total
      console.log('this.dataList===', this.dataList)
    },
    // 下拉刷新触发对应组件的刷新事件
    pullDownRefresh() {
      this.dataList = []
      this.getDataList().finally(() => {
        uni.stopPullDownRefresh()
      })
    },
    async getScrollHeight() {
      const scrollViewEle = await this.$u.getRect('#searchBox')
      this.scrollHeight = `calc(100vh - ${scrollViewEle.bottom}px)`
    }
  },
  onLoad() {
    this.loading = ''
    setTimeout(() => {
      this.getScrollHeight()
    }, 100)
    this.initStart()
  }
}
</script>
<style>
page {
  background-color: #f1f3f5;
}
</style>
<style lang="scss" scoped>
.community {
  .community-search {
    background: #fff;
    padding: 20rpx;
    .search-box {
      background: #f1f3f5;
      border: 2rpx solid #c4d5ff;
      border-radius: 999rpx;
      box-sizing: content-box;
      overflow: hidden;
      margin: 20rpx;
    }
    .search-btn {
      line-height: 1;
      padding: 20rpx 30rpx;
      background: linear-gradient(90deg, #6c95ff 0%, #4378ff 100%);
      border-radius: 999rpx;
      border: 4rpx solid #c4d5ff;
      font-size: 28rpx;
      font-weight: 400;
      color: #ffffff;
      text-align: center;
    }
  }
}

.op-case-content-box {
  overflow: hidden;
}
</style>
