<template>
  <view class="customer-analy">
    <view class="data-card card-padding">
      <view class="card-title op-flex-between op-flex-y-center">
        <view class="title-left">数据概览</view>
        <view class="title-right">{{ dateRangeDate }}</view>
      </view>
      <view class="card-content">
        <view class="content-block content-block2" v-for="(item, index) in blockList" :key="index">
          <view class="item" v-for="(item2, index2) in item.list" :key="index2" @click="toDetail(item2)">
            <view class="item-title">{{ item2.value || 0 }}</view>
            <view class="item-content">{{ item2.name }}</view>
          </view>
        </view>
      </view>
    </view>
    <view class="data-card">
      <view class="card-title op-flex-between op-flex-y-center card-padding">
        <view class="title-left">客户转化看板</view>
        <view class="title-right">{{ dateRangeDate }}</view>
      </view>

      <view class="table-head op-m-t-base op-flex op-flex-y-center">
        <view class="table-column spec-column">渠道</view>

        <view class="table-column">新增客户</view>
        <view class="table-column">跟进客户</view>
        <view class="table-column">进店客户</view>
        <view class="table-column">量尺客户</view>
        <view class="table-column">方案客户</view>
        <view class="table-column">意向客户</view>
        <view class="table-column">订金客户</view>
        <view class="table-column">合同客户</view>
        <view class="table-column">下单客户</view>
      </view>

      <view class="table-content" v-if="dataList.length">
        <view class="table-content-item" v-for="(item, index) in dataList" :key="index">
          <view class="op-flex op-flex-y-center">
            <view class="table-column spec-column cell">{{ item.sourceChannelName || '其他' }}</view>
            <view class="table-column cell" @click="toDetail2(item, 'ANALYSIS_NEW_CUSTOMER')">{{ item.newCustomerNum || 0 }}</view>
            <view class="table-column cell" @click="toDetail2(item, 'ANALYSIS_FOLLOW_CUSTOMER')">
              {{ item.followCustomerNum || 0 }}
            </view>
            <view class="table-column cell" @click="toDetail2(item, 'ANALYSIS_ARRIVE_CUSTOMER')">
              {{ item.arriveCustomerNum || 0 }}
            </view>
            <view class="table-column cell" @click="toDetail2(item, 'ANALYSIS_MEASURE_CUSTOMER')">
              {{ item.measureCustomerNum || 0 }}
            </view>
            <view class="table-column cell" @click="toDetail2(item, 'ANALYSIS_SOLUTION_CUSTOMER')">
              {{ item.solutionCustomerNum || 0 }}
            </view>
            <view class="table-column cell" @click="toDetail2(item, 'ANALYSIS_INTENTION_CUSTOMER')">
              {{ item.intentionCustomerNum || 0 }}
            </view>
            <view class="table-column cell" @click="toDetail2(item, 'ANALYSIS_EARNEST_CUSTOMER')">
              {{ item.earnestCustomerNum || 0 }}
            </view>
            <view class="table-column cell" @click="toDetail2(item, 'ANALYSIS_CONTRACT_CUSTOMER')">
              {{ item.contractCustomerNum || 0 }}
            </view>
            <view class="table-column cell" @click="toDetail2(item, 'ANALYSIS_ORDER_CUSTOMER')">
              {{ item.orderCustomerNum || 0 }}
            </view>
          </view>
        </view>
      </view>

      <view v-if="!loading && !dataList.length" class="op-p-b-lg">
        <u-empty mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
      </view>
    </view>
  </view>
</template>
<script>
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
      dataKey: [],
      blockList: [
        {
          name: '',
          list: [
            {
              name: '新增客户数',
              value: '-',
              key: 'newCustomerNum'
            },
            {
              name: '跟进客户数',
              value: '-',
              key: 'followCustomerNum'
            },
            {
              name: '进店客户数',
              value: '-',
              key: 'arriveCustomerNum'
            }
          ]
        },
        {
          name: '',
          list: [
            {
              name: '量尺客户数',
              value: '-',
              key: 'measureCustomerNum'
            },
            {
              name: '方案客户数',
              value: '-',
              key: 'solutionCustomerNum'
            },
            {
              name: '意向客户数',
              value: '-',
              key: 'intentionCustomerNum'
            }
          ]
        },
        {
          name: '',
          list: [
            {
              name: '订金客户数',
              value: '-',
              key: 'earnestCustomerNum'
            },
            {
              name: '合同客户数',
              value: '-',
              key: 'contractCustomerNum'
            },
            {
              name: '下单客户数',
              value: '-',
              key: 'orderCustomerNum'
            }
          ]
        }
      ],
      dataList: [],
      userIdList: [],
      departmentIdList: [],
      loading: false
    }
  },
  watch: {
    monthValue() {
      this.initData()
    }
  },
  mounted() {
    this.initData()
    uni.$on('refresh_select_dept_list', (selectList) => {
      console.log('selectList===')
      console.log(selectList)
      this.userIdList = []
      this.departmentIdList = []
      selectList.forEach((item) => {
        if (item.isPeople) {
          this.userIdList.push(item.id)
        } else {
          this.departmentIdList.push(item.id)
        }
      })
      this.$emit(
        'selectIdsList',
        selectList.map((item) => item.id)
      )
      this.initData()
    })
  },
  destroyed() {
    uni.$off('refresh_select_dept_list')
  },
  methods: {
    initData() {
      // 数据概览
      this.getCustomerAnalysis()
      // 转化看板
      this.getChannelCustomerAnalysis()
    },
    async getCustomerAnalysis() {
      const params = {
        timeFrame: this.monthValue,
        userIdList: this.userIdList,
        departmentIdList: this.departmentIdList
      }
      const { status, data } = await this.$http('statistics/getCustomerAnalysis', params)
      if (!status) {
        return
      }
      // 赋值
      this.blockList.forEach((item) => {
        item.list.forEach((subItem) => {
          const key = subItem.key
          subItem.value = data[key]
        })
      })
    },
    async getChannelCustomerAnalysis() {
      const params = {
        timeFrame: this.monthValue,
        userIdList: this.userIdList,
        departmentIdList: this.departmentIdList
      }
      this.loading = true
      const { status, data } = await this.$http('statistics/getChannelCustomerAnalysis', params)
      this.loading = false
      if (!status) {
        return
      }
      this.dataList = data
    },
    toDetail(item) {
      const typeMap = {
        newCustomerNum: 'ANALYSIS_NEW_CUSTOMER',
        followCustomerNum: 'ANALYSIS_FOLLOW_CUSTOMER',
        arriveCustomerNum: 'ANALYSIS_ARRIVE_CUSTOMER',
        intentionCustomerNum: 'ANALYSIS_INTENTION_CUSTOMER',
        earnestCustomerNum: 'ANALYSIS_EARNEST_CUSTOMER',
        contractCustomerNum: 'ANALYSIS_CONTRACT_CUSTOMER',
        measureCustomerNum: 'ANALYSIS_MEASURE_CUSTOMER',
        solutionCustomerNum: 'ANALYSIS_SOLUTION_CUSTOMER',
        orderCustomerNum: 'ANALYSIS_ORDER_CUSTOMER'
      }
      const params = {
        title: item.name + '明细',
        type: typeMap[item.key],
        monthValue: this.monthValue,
        userIdList: this.userIdList.join(','),
        departmentIdList: this.departmentIdList.join(',')
      }
      this.$jumpTo({
        name: 'statistics-details',
        params
      })
    },
    //客户转化看板明细
    toDetail2(item, type) {
      const params = {
        title: item.sourceChannelName + '明细',
        type: type,
        monthValue: this.monthValue,
        userIdList: this.userIdList.join(','),
        departmentIdList: this.departmentIdList.join(','),
        sourceChannelName: item.sourceChannelName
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
.customer-analy {
  padding: 24rpx;
  box-sizing: border-box;

  .card-padding {
    padding: 24rpx;
  }
  .data-card {
    background: #fff;
    border-radius: 16rpx;

    margin-bottom: 24rpx;
    .card-title {
      .title-left {
        font-size: 32rpx;
        font-weight: 600;
        color: #333;
      }
      .title-right {
        font-size: 22rpx;
        font-weight: 400;
        color: #999;
      }
    }
    .card-content {
      background: #fdf6fb;
      .content-block {
        border-radius: 12rpx;
        display: flex;
        align-items: center;
        justify-content: space-around;
        padding: 28rpx 0;
        margin-top: 24rpx;
      }

      .content-block1 {
        background: #f5fcfa;
      }
      .content-block2 {
        background: #fdf6fb;
      }
      .content-block3 {
        background: #f3f5fb;
      }
      .item-title {
        font-size: 36rpx;
        color: #333;
        font-weight: 600;
        text-align: center;
      }
      .item-content {
        font-size: 24rpx;
        color: #666;
        text-align: center;
        margin-top: 12rpx;
      }
    }
  }
  .table-content-item {
    border-bottom: 2rpx solid #f3f3f3;
  }
  .table-head {
    width: 100%;
    height: 86rpx;
    background: #f8faff;
  }
  .table-column {
    width: 15%;
    padding: 24rpx 0;
    font-size: 24rpx;
    color: #666666;
    text-align: center;
    &.spec-column {
      width: 20%;
    }
    &.cell {
      color: #333333;
    }
  }
}
</style>
