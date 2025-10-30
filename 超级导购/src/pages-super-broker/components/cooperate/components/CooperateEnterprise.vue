<!-- eslint-disable max-len -->
<template>
  <view class="customer__service-no">
    <view class="op-bg-fff op-p-b-lg over-hidden">
      <!-- 分类选择 -->
      <BtnTabs v-model="params.channelMode" :list="channelModeList" :disabled="loading" @change="handleCategoryChange" />
      <view class="op-p-x-lg">
        <sl-search
          @onSearch="handleSearch"
          @onClear="handleSearch"
          placeholder="企业名称/负责人名称/负责人手机号"
          v-model="params.searchKeyword"
          clearabled
          bgColor="#F7F7F7"
          padding="0"
        ></sl-search>
      </view>
    </view>
    <scroll-view
      id="scrollContent"
      class="scroll-content"
      :scroll-top="scrollTop"
      :style="scrollContentStyle"
      scroll-y
      @scrolltolower="reachBottom"
    >
      <template v-if="total">
        <view class="op-text-center cooperate-number">
          <view class="op-flex op-flex-y-center op-text-center">
            共合作
            <view class="number-text op-m-x-10">{{ total }}</view>
            家
          </view>
        </view>
        <view class="scroll-list" v-for="(item, index) in dataList" :key="index" :class="{ 'op-m-b-base': index !== dataList.length - 1 }">
          <view class="scroll-list-item">
            <CooperateEnterpriseItem
              :item="item"
              :channelMode="params.channelMode"
              :btnPermission="btnPermission"
              @update="pullDownRefresh"
            ></CooperateEnterpriseItem>
          </view>
        </view>
      </template>
      <view style="padding-bottom: 1rpx">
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
    <view id="safeBottomCustomer" class="safe-bottom-customer"></view>
  </view>
</template>

<script>
import { DEFAULT_HEAD } from '@/utils/_var'
import { formatDate, objectToStyle, deepClone } from '@/utils/tools'
import { mapActions, mapGetters } from 'vuex'
import { cooperateStatusMap, channelModeList } from '@/pages-super-broker/static/index'
import CooperateEnterpriseItem from './CooperateEnterpriseItem.vue'
import BtnTabs from '@/pages-super-broker/components/BtnTabs.vue'

export default {
  components: { CooperateEnterpriseItem, BtnTabs },
  inject: ['statistics'],
  props: {
    currentParams: {
      type: Object,
      default: () => {}
    },
    tabType: {
      type: String,
      default: 'serviceNo'
    },
    scrollTop: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      defaultHead: DEFAULT_HEAD,
      // 是否正在加载
      loading: false,
      // 加载状态 loading loadmore nomore
      loadingStatus: 'loading',
      channelModeList: deepClone(channelModeList),
      btnPermission: [],
      dataList: [],
      total: 0,
      params: {
        searchKeyword: '',
        orgId: '',
        channelMode: channelModeList[0].value,
        pageSize: 20,
        pageNo: 1
      },
      scrollContentStyle: 'height: calc(100vh - 185px)',
      statisticsMap: {
        1: 'cooperationCompanyBroker',
        2: 'cooperationCompanyOldCustomer',
        3: 'cooperationCompanyDesigner',
        4: 'cooperationCompanyOtherWork'
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  watch: {
    statistics(val) {
      this.channelModeList.forEach((item) => {
        this.$set(item, 'badge', val[this.statisticsMap[item.value]])
      })
    }
  },
  async mounted() {},
  methods: {
    formatDate: formatDate,
    objectToStyle,
    handleCategoryChange() {
      this.dataList = []
      this.getDataList(1)
    },

    async initStart(params) {
      this.loading = false
      this.resetParams()
      if (params) {
        Object.keys(params).forEach((key) => {
          this.params[key] = params[key]
        })
      }
      const scrollContentRect = await this.$u.getRect('#scrollContent')
      const scrollContentTop = scrollContentRect?.top || 0
      const safeBottomCustomerRect = await this.$u.getRect('#safeBottomCustomer')
      const safeBottomHeight = safeBottomCustomerRect?.height || 0
      this.scrollContentStyle = objectToStyle({
        height: `calc(100vh - (${scrollContentTop + safeBottomHeight + 220}px)`
      })
      this.params.orgId = this.userInfo.orgId || ''
      await this.getPermission()
      await this.getDataList(1)
    },
    async getPermission() {
      const menuList = ['permission_broker_set_commission', 'permission_broker_cancel_cooperation']
      const { status, data, message } = await this.$http('common/ucMenuListPost', {
        menuPermissionList: menuList,
        userId: this.userInfo?.userId
      })
      if (!status) {
        this.$Toast(message)
        return
      }
      this.btnPermission = data || []
    },

    async getDataList(pageNo = 1) {
      if (this.loading || !this.params.orgId) {
        return
      }
      this.params.pageNo = pageNo
      const params = this.$deepClone(this.params)
      try {
        this.loading = true
        this.loadingStatus = 'loading'
        const { status, data, message } = await this.$http('broker/getCompanyPage', params)
        this.loading = false
        if (!status) {
          this.loadingStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
          this.$Toast(message || '列表数据获取失败')
          return
        }
        const list = (data?.records || []).map((item) => {
          return {
            ...item,
            statusName: cooperateStatusMap[item.status],
            diffDays: this.handleDayNum(item.cooperationTime)
          }
        })
        this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
        this.total = data?.total || 0
        this.loadingStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
      } catch (error) {
        this.loadingStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
        this.loading = false
      }
    },
    // 计算天数
    handleDayNum(date) {
      if (!date) {
        return 0
      }
      const target = new Date(date)
      target.setHours(0, 0, 0, 0)
      const now = new Date()
      const diffTime = Math.abs(Number(target) - Number(now)) // 计算毫秒差
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) // 转换为天数
      return diffDays
    },
    handleSearch(text) {
      this.dataList = []
      this.params.searchKeyWord = text
      this.getDataList(1)
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    // 下拉刷新
    pullDownRefresh() {
      this.resetParams()
      this.getDataList(1)
    },
    resetParams() {
      this.params.pageNo = 1
      this.total = 0
      this.dataList = []
    }
  }
}
</script>

<style lang="scss" scoped>
.customer__service-no {
  margin: 0;
  padding: 0;
  .over-hidden {
    overflow: hidden;
  }
  .scroll-content {
    padding: 0 24rpx 0;
    box-sizing: border-box;
    color: #666;
    background: #f1f3f5;
    overflow-y: auto;
    .scroll-list {
      background: #fff;
      border-radius: 12rpx;
      display: flex;
      &-checkbox {
        width: 36rpx;
        padding-left: 10rpx;
        padding-top: 114rpx;
      }
      &-item {
        flex: 1;
      }
    }
  }
  .foot-fixed {
    padding: 16rpx 24rpx 0 24rpx;
    position: fixed;
    width: calc(100% - 48rpx);
    bottom: 160rpx;
  }
  .loadmore-tips {
    padding: 12rpx 0;
  }
  .radio-content {
    max-height: 300px;
    overflow: auto;
    width: 80%;
    .radio {
      background: #eee;
      border-radius: 10rpx;
      padding: 10rpx;
      .radio-item {
        width: 46rpx;
      }
    }
  }
  .blue {
    color: #5581ed;
  }
  .safe-bottom-customer {
    /* 兼容 iOS < 11.2 */
    height: calc(50px + constant(safe-area-inset-bottom));
    /* 兼容 iOS >= 11.2 */
    height: calc(50px + env(safe-area-inset-bottom));
  }
}

.cooperate-number {
  color: #999999;
  font-size: 24rpx;
  font-weight: 400;
  padding: 8rpx 24rpx 13rpx 24rpx;
  .number-text {
    color: #4378ff;
    font-size: 28rpx;
    font-weight: 600;
  }
}
</style>
