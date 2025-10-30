<template>
  <!-- 进度查询 -->
  <scroll-view scroll-y class="op-height-100 op-p-y-sm">
    <u-empty
      v-if="list.length === 0 && loading === 'success'"
      mode="list"
      text="暂无数据"
      icon="https://mtdsosscdn.oppein.com/empty/list.png"
    ></u-empty>
    <div v-for="data in list" :key="data.serviceOrder.id" class="service-order-panel op-p-l-lg">
      <div class="service-order-box op-flex-y-center">
        <view class="op-brand" :class="['op-' + data.serviceOrder.brand]"></view>
        <view class="op-category" :class="['op-' + data.serviceOrder.category]"></view>
        <span class="op_repair" v-if="data.serviceOrder.append"></span>
      </div>
      <div class="factory-order-list">
        <div class="factory-order-box" v-for="order in data.factoryOrderList" :key="order.id" @click="gotoFactoryOrder(order)">
          <div class="op-flex-y-center op-flex-between">
            <div class="title">{{ order.productionOrderContractNo || '暂无' }}</div>
            <div class="status">{{ order.statusName || '未传单' }}</div>
          </div>
          <div class="op-flex-y-center op-flex-between">
            <div class="time">最新传单日期：{{ order.syncDt ? formatDate(order.syncDt) : '暂无' }}</div>
            <div class="op-flex-y-center">
              <div class="action">查看详情</div>
              <u-icon name="arrow-right" size="20rpx" color="#4378FF"></u-icon>
            </div>
          </div>
        </div>
      </div>
    </div>
  </scroll-view>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
import { formatDate } from '@/utils/tools'
export default {
  data() {
    return {
      loading: '',
      list: []
    }
  },
  computed: {
    ...mapGetters(['getDictCodeName', 'customerInfo']),
    // 服务单关联的报备
    serviceNoInfo() {
      return (this.customerInfo && this.customerInfo.serviceNoInfo) || {}
    },
    // 服务单
    serviceOrderList() {
      return (this.customerInfo && this.customerInfo.serviceOrderList) || []
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    formatDate,
    async factoryOrderList() {
      this.loading = 'loading'
      const { status, data } = await this.$http('orderQuery/page', {
        scenarioFlag: 'productionOrderQueryPageWXWorkBench',
        queryScope: 'all',
        serviceId: this.serviceNoInfo.serviceId
      })
      this.loading = 'success'
      if (!status) {
        this.$Toast('工厂订单列表获取失败')
        return
      }
      // 使用 reduce 简化分组逻辑
      const groupedByCategory = (data.records || []).reduce((acc, item) => {
        const category = item.category
        if (!acc[category]) {
          acc[category] = []
        }
        acc[category].push(item)
        return acc
      }, {})

      // 构造 list 数组
      this.list = Object.entries(groupedByCategory).map(([category, factoryOrderList]) => {
        const firstItem = factoryOrderList[0] || {}
        return {
          serviceOrder: {
            brand: firstItem.brand,
            category: firstItem.category,
            id: firstItem.id,
            append: firstItem.append
          },
          factoryOrderList
        }
      })
    },
    gotoFactoryOrder(order) {
      this.$jumpTo({
        name: 'order-query-detail',
        params: {
          id: order.id
        }
      })
    },
    async init() {
      await this.factoryOrderList()
    }
  }
}
</script>
<style lang="scss" scoped>
.service-order-panel {
  padding-bottom: 20rpx;
  & + .service-order-panel {
    border-top: 1rpx solid #f5f5f5;
  }
  .service-order-box {
    height: 80rpx;
    border-bottom: 1rpx solid #f5f5f5;
    margin-bottom: 20rpx;
    margin-right: 20rpx;
  }
}
.factory-order-box {
  font-family: PingFangSC-Regular, PingFang SC;
  border: 1rpx solid #f5f5f5;
  margin-right: 20rpx;
  padding: 10rpx 20rpx;
  & + .factory-order-box {
    margin-top: 16rpx;
  }
  .title {
    font-size: 28rpx;
    font-weight: 400;
    color: #333333;
    line-height: 44rpx;
  }
  .status {
    font-size: 24rpx;
    font-weight: 400;
    color: #f58e18;
    line-height: 48rpx;
  }
  .time {
    font-size: 24rpx;
    font-weight: 400;
    color: #999999;
    line-height: 44rpx;
  }
  .action {
    font-size: 24rpx;
    font-weight: 400;
    color: #4378ff;
    line-height: 48rpx;
  }
}
</style>
