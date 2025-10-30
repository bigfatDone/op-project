<template>
  <view class="house-case-list">
    <sl-navbar searchType="DESIGN_CASE" :title="navTitle"></sl-navbar>
    <sl-scroll-list :list="dataList" :total="total" :loading="loading" ref="opScrollList" :customStyle="scrollStyle">
      <template slot="content" v-if="dataList.length">
        <view class="scroll-list op-p-lg">
          <view class="op-m-b-base" style="color: #333; font-size: 24rpx; font-weight: 600">本户型</view>
          <view
            v-for="(item, index) in currentList"
            :key="index"
            class="scroll-list-item op-flex op-flex-y-center op-m-b-base op-p-lg op-bg-fff"
            @click="toDetail(item)"
          >
            <sl-image-custom :src="item.png" height="150rpx" width="300rpx"></sl-image-custom>
            <view class="op-m-l-60">
              <view class="title">{{ item.specsInfo }}</view>
              <view class="info">建面：{{ item.buildArea }}</view>
            </view>
          </view>
          <view class="op-m-b-base" style="color: #333; font-size: 24rpx; font-weight: 600">其他户型</view>
          <view
            v-for="(item, index) in otherList"
            :key="index"
            class="scroll-list-item op-flex op-flex-y-center op-m-b-base op-p-lg op-bg-fff"
            @click="toDetail(item)"
          >
            <sl-image-custom :src="item.png" height="150rpx" width="300rpx"></sl-image-custom>
            <view class="op-m-l-60">
              <view class="title">{{ item.specsInfo }}</view>
              <view class="info">建面：{{ item.buildArea }}</view>
            </view>
          </view>
        </view>
      </template>
    </sl-scroll-list>
  </view>
</template>
<script>
export default {
  data() {
    return {
      dataList: [],
      total: 0,
      loading: '',
      navTitle: '',
      query: {},
      planId: ''
    }
  },
  computed: {
    scrollStyle() {
      return { height: `100%` }
    },
    currentList() {
      return this.dataList.filter((item) => item.planId === this.planId)
    },
    otherList() {
      return this.dataList.filter((item) => item.planId !== this.planId)
    }
  },
  onLoad(query) {
    this.query = query
    this.navTitle = query.title
    this.planId = query.planId
    delete this.query.planId
    delete this.query.title
    this.getHouseList()
  },
  methods: {
    async getHouseList() {
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      const params = {
        ...this.query,
        pageNo: 1,
        pageSize: 99
      }
      const { status, data, message } = await this.$http('case/getByCommunityQuery', params)
      this.loading = 'nomore'
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      this.dataList = data.records || []
      this.total = data.total
    },
    toDetail(item) {
      const params = {
        communityId: item.communityId,
        keyword: item.commName
      }
      this.query.areaId && (params.areaId = this.query.areaId)
      // 存详情信息
      this.$storage.setItem('houseCaseDetail', item)
      this.$jumpTo({
        name: 'house-case-details',
        params
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.house-case-list {
  height: 100%;
  .scroll-list {
    .scroll-list-item {
      border-radius: 16rpx;
      padding: 30rpx;
      .title {
        font-weight: 600;
        font-size: 32rpx;
        color: #333333;
        margin-bottom: 20rpx;
      }
      .info {
        font-weight: 400;
        font-size: 24rpx;
        color: #666666;
        margin-bottom: 12rpx;
      }
      .count {
        font-size: 24rpx;
        color: #3278ff;
      }
    }
  }
}
</style>
