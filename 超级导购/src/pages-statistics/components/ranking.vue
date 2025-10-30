<template>
  <view class="ranking-container">
    <view class="data-card">
      <view class="op-flex op-flex-between op-flex-y-center op-p-r-20">
        <view class="title-left">
          <sl-u-tabs
            :list="tabsList"
            :inactiveStyle="{ fontSize: '30rpx', color: '#333333' }"
            :activeStyle="{ fontSize: '30rpx', color: '#4378FF' }"
            :navStyle="{ padding: '0 6px 0 6px', height: '44px' }"
            :itemStyle="{ padding: '0 6px 0 6px', height: '44px' }"
            :current="currentTabIndex"
            @click="handleClickTabs"
            :scrollable="false"
          ></sl-u-tabs>
        </view>
        <view class="title-right">{{ dateRangeDate }}</view>
      </view>
      <!-- <view class="op-flex op-flex-x-center op-m-y-lg" v-if="currentTabIndex === 1">
        <view class="person-tabs op-flex">
          <view :class="['tab-item', curPerson === 'guide' ? 'active' : '']" @click="togglePerson('guide')">导购排行</view>
          <view :class="['tab-item', curPerson === 'desiger' ? 'active' : '']" @click="togglePerson('desiger')">设计师排行</view>
        </view>
      </view> -->
      <view class="content">
        <view class="table-head op-m-t-base op-flex op-flex-y-center">
          <view class="table-column order-column">排名</view>
          <view class="table-column spec-column">{{ currentTabIndex === 0 ? '门店' : '姓名' }}</view>
          <view class="table-column spec-column">合同业绩（万）</view>
          <view class="table-column">客户</view>
          <view class="table-column" v-if="currentTabIndex != 2">潜客</view>
          <view class="table-column" v-if="currentTabIndex != 2">转定数</view>
          <view class="table-column" v-if="currentTabIndex === 2">量尺数</view>
          <view class="table-column" v-if="currentTabIndex === 2">方案数</view>
        </view>

        <view class="table-content" v-if="dataList.length">
          <view class="table-content-item" v-for="(item, index) in dataList" :key="index">
            <view class="op-flex op-flex-y-center">
              <view :class="['table-column', 'defalut', 'order-column', [0, 1, 2].includes(index) ? 'order-column-bg' : '']">
                <sl-image-custom
                  v-if="[0, 1, 2].includes(index)"
                  width="100%"
                  height="100%"
                  mode="widthFix"
                  bgColor="transparent"
                  :lazyLoad="false"
                  :src="handlePath(`${imageOssPath}/statistics-${index + 1}.png`, 350)"
                ></sl-image-custom>
                <view v-else>{{ index + 1 }}</view>
              </view>
              <view class="table-column defalut spec-column">{{ item.name || '--' }}</view>
              <view
                :class="['table-column', 'spec-column', !positionVerify && item.shopId === shopId ? 'active' : 'defalut']"
                @click="
                  toDetail(
                    item,
                    `RANKING_${currentTabIndex === 0 ? 'SHOP' : currentTabIndex === 1 ? 'PERSONAL' : 'DESIGNER'}_AMOUNT`,
                    '合同业绩'
                  )
                "
              >
                {{ item.contractAmount || 0 }}
              </view>
              <view
                :class="['table-column', !positionVerify && item.shopId === shopId ? 'active' : 'defalut']"
                @click="
                  toDetail(
                    item,
                    `RANKING_${currentTabIndex === 0 ? 'SHOP' : currentTabIndex === 1 ? 'PERSONAL' : 'DESIGNER'}_CUSTOMER`,
                    '客户'
                  )
                "
              >
                {{ item.customerNum || 0 }}
              </view>
              <view
                v-if="currentTabIndex != 2"
                :class="['table-column', !positionVerify && item.shopId === shopId ? 'active' : 'defalut']"
                @click="toDetail(item, `RANKING_${currentTabIndex === 0 ? 'SHOP' : 'PERSONAL'}_POTENTIAL`, '潜客')"
              >
                {{ item.potentialCustomerNum || 0 }}
              </view>
              <!-- 转定数-->
              <view
                :class="['table-column', !positionVerify && item.shopId === shopId ? 'active' : 'defalut']"
                v-if="currentTabIndex != 2"
                @click="toDetail(item, 'RANKING_EARNEST_CUSTOMER', '转定数')"
              >
                {{ item.earnestCustomerNum || 0 }}
              </view>
              <!-- 量尺数-->
              <view
                :class="['table-column', !positionVerify && item.shopId === shopId ? 'active' : 'defalut']"
                v-if="currentTabIndex === 2"
                @click="toDetail(item, 'RANKING_DESIGNER_MEASURE', '量尺数')"
              >
                {{ item.measureCustomerNum || 0 }}
              </view>
              <!-- 方案数-->
              <view
                :class="['table-column', !positionVerify && item.shopId === shopId ? 'active' : 'defalut']"
                v-if="currentTabIndex === 2"
                @click="toDetail(item, 'RANKING_DESIGNER_SOLUTION', '方案数')"
              >
                {{ item.solutionCustomerNum || 0 }}
              </view>
            </view>
          </view>
        </view>

        <view v-if="!loading && !dataList.length" class="op-p-b-lg">
          <u-empty mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
        </view>
      </view>
    </view>
  </view>
</template>
<script>
import { handlePath } from '@/utils/tools'
import env from '@/utils/env'
import { mapGetters } from 'vuex'

const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/statistics`
export default {
  components: {},
  props: {
    monthValue: {
      type: String,
      default: '3'
    },
    dateRangeDate: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      tabsList: [
        { name: '门店排行', type: 'shop' },
        { name: '导购排行', type: 'person' },
        { name: '设计排行', type: 'designer' }
      ],
      curTabType: 'shop',
      currentTabIndex: 0,
      dataList: [],
      curPerson: 'guide',
      imageOssPath,
      loading: false
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    shopId() {
      return this.userInfo?.shopId
    },
    positionVerify() {
      // 系统管理员、职业经理人、老板
      const positionsTyes = (this.userInfo?.positionList || []).map((e) => e.type)
      const positionIncludes = ['sysmanager', 'ZhiYiJiLiRen', 'LaoBan']
      return !!positionsTyes.filter((item) => positionIncludes.includes(item))?.length
    }
  },
  watch: {
    monthValue() {
      this.initData()
    }
  },
  mounted() {
    this.initData()
  },
  methods: {
    handlePath,
    async initData() {
      const api = this.currentTabIndex === 0 ? 'getShopRanking' : this.currentTabIndex === 1 ? 'getGuideRanking' : 'getDesignerRanking'
      const params = {
        timeFrame: this.monthValue
      }
      this.loading = true
      const { status, data } = await this.$http(`statistics/${api}`, params)
      this.loading = false
      if (!status) {
        return
      }
      this.dataList = data
    },
    handleClickTabs(e) {
      this.currentTabIndex = e.index
      this.curTabType = e.type
      this.initData()
    },
    togglePerson(val) {
      this.curPerson = val
      this.initData()
    },
    toDetail(item, type, keyName) {
      // 非系统管理员、职业经理人、老板并且不是用户门店不跳转
      if (!this.positionVerify && item.shopId !== this.shopId) {
        return
      }
      const params = {
        title: item?.name + '-' + keyName + '明细',
        monthValue: this.monthValue,
        type
      }
      if (this.currentTabIndex === 0) {
        params.shopId = item.shopId
      } else if (this.currentTabIndex === 1) {
        params.guideId = item.userId
      } else if (this.currentTabIndex === 2) {
        params.designerId = item.userId
      }
      this.$jumpTo({
        name: 'statistics-details',
        params
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.ranking-container {
  padding: 24rpx;
  box-sizing: border-box;
  .card-padding {
    padding: 24rpx;
  }
  .data-card {
    background: #fff;
    border-radius: 16rpx;
    margin-bottom: 24rpx;
    .title-right {
      font-size: 22rpx;
      font-weight: 400;
      color: #999;
    }
  }
  .person-tabs {
    width: 480rpx;
    height: 64rpx;
    line-height: 64rpx;
    background: #edeff5;
    border-radius: 8rpx;
    font-size: 28rpx;
    overflow: hidden;
    .tab-item {
      width: 50%;
      text-align: center;
      &.active {
        background: #4477ff;
        color: #fff;
      }
    }
  }
  .content {
    .table-head {
      width: 100%;
      height: 86rpx;
      background: #f8faff;
    }
    .table-content-item {
      border-bottom: 2rpx solid #f3f3f3;
    }
    .table-column {
      width: 17%;
      padding: 22rpx 0;
      box-sizing: border-box;
      font-size: 24rpx;
      color: #666666;
      text-align: center;

      &.spec-column {
        width: 27%;
      }
      &.order-column {
        width: 12%;
        font-weight: 600;
      }
      &.order-column-bg {
        padding: 0;
      }
      &.defalut {
        color: #333333;
      }
      &.active {
        color: #4477ff;
      }
    }
  }
}
</style>
