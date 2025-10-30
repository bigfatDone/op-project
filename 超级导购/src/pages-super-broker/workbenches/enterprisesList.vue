<template>
  <view class="rule-template op-height-100vh op-flex-column">
    <!-- 搜索 -->
    <view class="search-box">
      <sl-search
        @onSearch="getDataList"
        placeholder="请输入企业名称/负责人名称/负责人手机号"
        v-model="params.searchKeyword"
        clearabled
        bgColor="#fff"
        padding="16rpx 24rpx 16rpx"
      ></sl-search>
    </view>
    <view class="page-content op-flex-1">
      <scroll-view class="scroll-content op-flex-1" scroll-y>
        <template v-if="dataList.length">
          <view
            class="template-list-item op-flex op-flex-y-center"
            v-for="(item, index) in dataList"
            :key="index"
            @click="handleSelect(item)"
          >
            <!-- 选择模式，显示选择框 -->
            <view class="rule-checkbox op-flex-xy-center op-m-r-lg" :class="{ active: selectData.id === item.id }">
              <u-icon v-if="selectData.id === item.id" name="checkbox-mark" color="#FFFFFF"></u-icon>
            </view>
            <view class="template-data op-flex-1">
              <view class="template-name op-nowrap">{{ item.companyName }}</view>
              <view class="op-flex op-p-t-20">
                <view class="template-text op-nowrap">负责人：{{ item.contactName || '' }}（{{ item.contactPhone || '' }}）</view>
              </view>
            </view>
          </view>
        </template>

        <view class="op-p-y-lg">
          <u-loadmore
            v-if="loadingStatus === 'loading' || (loadingStatus !== 'loading' && dataList.length)"
            :status="loadingStatus"
            loading-text="努力加载中"
            loadmore-text="轻轻上拉"
            nomore-text="我是有底线的"
            bgColor="transparent"
          />
          <u-empty v-else mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
        </view>
      </scroll-view>
    </view>
    <view class="op-p-lg safe-padding-bottom">
      <view class="create-template-btn" @click="handleSelectConfirm()">确认</view>
    </view>
  </view>
</template>

<script>
import { formatDate } from '@/utils/tools'
import { mapGetters } from 'vuex'

export default {
  data() {
    return {
      // 是否正在加载
      loading: false,
      // 加载状态 loading loadmore nomore
      loadingStatus: 'loading',
      // 选择的数据
      selectData: {},
      dataList: [],
      total: 0,
      params: {
        searchKeyword: '',
        status: ''
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    formatDate,
    async getDataList() {
      if (this.loading) {
        return
      }
      this.dataList = []
      this.loading = true
      this.loadingStatus = 'loading'
      this.params.orgId = this.userInfo.orgId
      const { status, data, message } = await this.$http('broker/getCompanyList', this.params)
      this.loading = false
      if (!status) {
        this.loadingStatus = 'nomore'
        this.$Toast(message || '合作列表获取失败')
        return
      }
      const list = data.filter((item) => ['cooperate_confirming', 'canceled'].includes(item.status))
      this.dataList = list
      this.total = data?.length || 0
      this.loadingStatus = 'nomore'
    },
    resetParams() {
      this.total = 0
      this.dataList = []
    },
    async handleSelect(item) {
      console.log(item)
      this.selectData = item
    },
    handleSelectConfirm() {
      uni.$emit('selectEnterprise', this.selectData)
      this.$back()
    }
  },
  async onLoad(query) {
    this.loading = false
    this.resetParams()
    this.getDataList()
  },
  onUnload() {}
}
</script>

<style lang="scss" scoped>
.rule-template {
  .page-content {
    height: 0;
  }
  .scroll-content {
    height: 100%;
    padding-left: 24rpx;
    padding-right: 24rpx;
    box-sizing: border-box;
    color: #666;
    background: #f1f3f5;
    .template-list-item {
      border-radius: 16rpx;
      background: #ffffff;
      overflow: hidden;
      position: relative;
      padding: 24rpx;
      margin-top: 24rpx;
      &:first-child {
        margin-top: 0;
      }
      .template-data {
        .template-name {
          width: 80%;
          height: 50rpx;
          line-height: 50rpx;
          font-weight: 600;
          font-size: 36rpx;
          color: #333333;
        }
        .template-text {
          font-weight: 400;
          font-size: 24rpx;
          color: #666666;
        }
      }
    }
  }
  .create-template-btn {
    width: 100%;
    height: 80rpx;
    line-height: 80rpx;
    border-radius: 80rpx;
    background: #4367ff;
    color: #fff;
    font-size: 28rpx;
    font-weight: 400;
    text-align: center;
  }
  .rule-checkbox {
    width: 36rpx;
    height: 36rpx;
    background-color: transparent;
    border: 1px solid #c8c9cc;
    border-radius: 100%;
    &.active {
      background-color: #4367ff;
      border-color: #4367ff;
    }
  }
}
</style>
