<!--
 * @Author: 周旭炽 zxuchi@163.com
 * @Date: 2025-06-24 20:22:57
 * @LastEditors: 周旭炽 zxuchi@163.com
 * @LastEditTime: 2025-08-20 14:09:17
 * @FilePath: \sale-tool-frontend\src\pages-super-broker\components\cooperate\components\CooperateIndividuals.vue
-->
<template>
  <view class="customer__service-no op-flex-column">
    <view class="page-head">
      <!-- 分类选择 -->
      <BtnTabs v-model="params.channelMode" :list="channelModeList" :disabled="loading" @change="handleCategoryChange" />
      <!-- 搜索 -->
      <view class="search-box">
        <sl-search
          @onSearch="handleSearch"
          placeholder="合作人/合作人手机"
          v-model="params.searchKeyWord"
          clearabled
          bgColor="#F7F7F7"
          padding="0"
        ></sl-search>
      </view>

      <template>
        <view class="op-flex op-flex-row op-flex-between op-p-l-lg op-p-r-lg op-p-b-10">
          <view class="op-flex op-flex-y-center">
            <view class="cooperate-number op-flex op-text-center op-flex-y-center" v-if="dataList.length > 0">
              共
              <view class="number-text op-m-x-10">{{ total }}</view>
              人
            </view>
          </view>

          <view class="head-btn op-right op-flex">
            <view class="op-p-r-lg">
              <u-button
                type="primary"
                class="op-m-r-10"
                shape="circle"
                text=" 归属人修改 "
                size="small"
                v-if="checkPermission('permission_broker_inviter_change')"
                @click="ownerEditHandel"
              ></u-button>
            </view>
            <u-button
              type="primary"
              shape="circle"
              text="导出"
              size="small"
              v-if="checkPermission('permission_cooperate_export')"
              @click="exportData"
            ></u-button>
          </view>
        </view>
      </template>
    </view>
    <scroll-view
      id="scrollContent"
      class="scroll-content"
      :scroll-top="scrollTop"
      :style="scrollContentStyle"
      scroll-y
      @scrolltolower="reachBottom"
    >
      <template v-if="dataList.length > 0">
        <view class="service-list" v-for="(item, index) in dataList" :key="index" :class="{ 'op-m-b-base': index !== dataList.length - 1 }">
          <view class="service-list-item">
            <CooperateIndividualsItem :item="item" :btnPermission="btnPermission" @change="getDataList"></CooperateIndividualsItem>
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
import { channelModeList, cooperateStatusMap } from '@/pages-super-broker/static/index'
import { hideLoading, showLoading } from '@/utils/loading.js'
import { formatDate, objectToStyle, deepClone } from '@/utils/tools'
import { mapActions, mapGetters } from 'vuex'
import CooperateIndividualsItem from './CooperateIndividualsItem.vue'
import BtnTabs from '@/pages-super-broker/components/BtnTabs.vue'

export default {
  components: { CooperateIndividualsItem, BtnTabs },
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
      // 是否正在加载
      loading: false,
      // 加载状态 loading loadmore nomore
      loadingStatus: 'loading',
      dataList: [],
      total: 0,
      channelModeList: deepClone(channelModeList),
      params: {
        orgName: '',
        status: '',
        cooperationStatus: '',
        inviterId: '',
        orderDescs: [
          {
            col: 'cooperation_time',
            desc: true
          }
        ],
        pageSize: 10,
        pageNo: 1,
        channelMode: channelModeList[0].value
      },
      scrollContentStyle: 'height: calc(100vh - 290px)',
      btnPermission: [],
      statisticsMap: {
        1: 'cooperationBrokerBroker',
        2: 'cooperationBrokerOldCustomer',
        3: 'cooperationBrokerDesigner',
        4: 'cooperationBrokerOtherWork'
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo', 'userMenuHref'])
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
    ...mapActions(['getListMenuByAccount', 'selectDictMapByCon', 'getDictHierarchyCacheList', 'checkUserMenuToPost']),
    formatDate: formatDate,
    objectToStyle,

    async initStart(params) {
      this.loading = false
      this.resetParams()
      if (params) {
        Object.keys(params).forEach((key) => {
          this.params[key] = params[key]
        })
      }
      await this.getPermission()
      await this.getDataList()
      this.$nextTick(async () => {
        const scrollContentRect = await this.$u.getRect('#scrollContent')
        const scrollContentTop = scrollContentRect?.top || 0
        const safeBottomCustomerRect = await this.$u.getRect('#safeBottomCustomer')
        const safeBottomHeight = safeBottomCustomerRect?.height || 0
        this.scrollContentStyle = objectToStyle({
          height: `calc(100vh - (${scrollContentTop + safeBottomHeight}px)`
        })
      })
    },

    async getDataList(pageNo = 1) {
      if (this.loading) {
        return
      }
      if (pageNo === 1) {
        this.dataList = []
      }
      this.params.pageNo = pageNo
      const params = this.$deepClone(this.params)

      try {
        this.loading = true
        this.loadingStatus = 'loading'
        const { status, data, message } = await this.$http('broker/brokerMarketPage', params)
        this.loading = false
        if (!status) {
          this.loadingStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
          this.$Toast(message || '合作列表获取失败')
          return
        }
        const list = (data?.records || []).map((item) => {
          return {
            ...item,
            statusName: cooperateStatusMap[item.status],
            daysDiff: this.handleDayNum(item.cooperationTime)
          }
        })
        this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
        this.total = data?.total || 0
        this.loadingStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
      } catch (error) {
        this.loadingStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
        this.loading = false
        console.error('合作列表获取', error)
      }
    },
    async exportData(pageNo = 1) {
      this.params.pageNo = pageNo
      const params = this.$deepClone(this.params)
      showLoading('正在导出...')

      try {
        this.loading = true
        const { status, data, message } = await this.$http('broker/exportCooperateByOrg', params)
        this.loading = false
        hideLoading()
        if (!status) {
          this.$Toast(message || '导出失败')
          return
        }
        setTimeout(() => {
          this.$jumpTo({
            name: 'attachmentList',
            params: { type: 'cooperate', id: data?.id, name: data?.name || '合作个人数据.xslx', ossKey: data?.ossKey, url: data?.url }
          })
        }, 500)
      } catch (error) {
        this.loading = false
        console.error('导出', error)
      }
    },
    ownerEditHandel() {
      this.$jumpTo({
        name: 'select-owner',
        params: {
          channelMode: this.params.channelMode
        }
      })
    },
    checkPermission(permission) {
      return this?.btnPermission.find((item) => item.permission === permission) !== undefined
    },
    async getPermission() {
      const menuList = [
        'permission_broker_set_commission',
        'permission_broker_cancel_cooperation',
        'permission_cooperate_export',
        'permission_broker_inviter_change'
      ]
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
    handleSearch(text) {
      this.dataList = []
      this.params.searchKeyWord = text
      this.getDataList()
    },
    handleCategoryChange(item) {
      this.getDataList(1)
      this.$emit('handleCategoryChange', item)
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
      this.getDataList()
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
  .page-head {
    background: #ffffff;
    border-radius: 0 0 24rpx 24rpx;
    .search-box {
      padding: 0 24rpx 24rpx;
      .input-box {
        height: 70rpx;
        background: #f7f7f7;
        border-radius: 35rpx;
        overflow: hidden;
      }
    }
  }
  .scroll-content {
    padding: 16rpx 24rpx 0;
    box-sizing: border-box;
    color: #666;
    background: #f1f3f5;
    .service-list {
      background: #fff;
      border-radius: 16rpx;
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
  .number-text {
    color: #4378ff;
    font-size: 28rpx;
    font-weight: 600;
  }
}
.export-btn {
  width: 150rpx;
  height: 60rpx;
}
</style>
