<template>
  <view class="common__choose-member">
    <!-- 滚动列表模块 -->
    <sl-scroll-page
      :list="currentTabIndex === 2 ? indexList : dataList"
      :total="total"
      @reachBottom="reachBottom"
      :loading="loading"
      :isShowLoadmore="currentTabIndex !== 2"
    >
      <view slot="head">
        <u-tabs
          :list="tabList"
          lineColor="#4367ff"
          :activeStyle="{
            color: '#4367ff',
            fontWeight: 'bold',
            transform: 'scale(1.05)'
          }"
          :current="currentTabIndex"
          @click="tabChange"
          :scrollable="true"
          itemStyle="height: 80rpx;flex:1"
        ></u-tabs>
      </view>
      <view slot="content" class="op-p-t-40">
        <view v-for="(item, index) in dataList" :key="index" class="op-p-b-20">
          <u-row customStyle="margin-bottom: 10px">
            <u-col span="3">
              <view class="op-p-l-20">
                <u-avatar :src="item.avatarUrl" :size="45"></u-avatar>
              </view>
            </u-col>
            <u-col span="7">
              <view class="op-p-b-10">
                <u-text :text="item.nickName"></u-text>
              </view>
              <view class="op-p-b-10" v-if="item.expandType">
                <u-text
                  :text="item.expandType === 'CP_EXTERNAL_CONTACT_FROM_WX' ? '@微信' : '@企业微信'"
                  :color="item.expandType === 'CP_EXTERNAL_CONTACT_FROM_WX' ? '#04B404' : '#FF8B15'"
                  :size="12"
                ></u-text>
              </view>
              <u-text :text="`分配给${item.toSalesman}`" :size="12" color="#7f7f7f"></u-text>
            </u-col>
            <u-col span="2">
              <view class="op-p-r-20">
                <u-text :text="item.inheritStatusText" align="right" :size="12" color="#7f7f7f"></u-text>
              </view>
            </u-col>
          </u-row>
          <u-line color="#ddd"></u-line>
        </view>
      </view>
    </sl-scroll-page>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'

export default {
  data() {
    return {
      loading: '',
      // 搜索类型tab下标
      currentTabIndex: 0,
      // 搜索类型
      tabList: [
        { name: 'MTDS档案', code: 'customer' },
        { name: '企微好友', code: 'wx_friend' }
      ],
      params: {
        scope: 'self',
        type: 'customer',
        pageSize: 20,
        pageNo: 1
      },
      total: 0, // 总条数
      dataList: []
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    onRefresh() {
      this.getDataList()
    },
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    // tab切换
    tabChange({ index }) {
      this.currentTabIndex = index
      this.params.type = this.tabList[index].code
      this.params.pageNo = 1
      this.getDataList()
    },
    // 获取人员列表
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      pageNo === 1 && (this.dataList = [])
      this.loading = 'loading'
      this.params.pageNo = pageNo
      const params = this.$deepClone(this.params)
      try {
        const { status, data, message } = await this.$http('customer/pageInheritedFriend', params, { loading: '获取数据中...' })
        this.loading = 'success'
        uni.stopPullDownRefresh()
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '获取数据')
          return
        }
        const list = data.records || []

        this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
        this.total = data.total
      } catch (error) {
        throw new Error(error)
      }
    }
  },
  onLoad(query) {
    this.getDataList()
  },
  onPullDownRefresh() {
    this.getDataList()
  }
}
</script>
<style>
page {
  background-color: #fff;
}
</style>
<style lang="scss" scoped>
.common__choose-member {
  color: #333;
}
</style>
