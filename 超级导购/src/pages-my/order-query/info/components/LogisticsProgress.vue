<template>
  <div class="LogisticsProgress">
    <view class="op-flex logistics_explain" v-if="showTips && hasData">
      <u-icon name="info-circle-fill" color="#e74f1d" size="36rpx"></u-icon>
      <view class="explain">未发货物料为空也不能代表全部货物均已发到商场，请以实际接收到的货物为准，此处的进度只能作为参考</view>
    </view>

    <view class="logistics_list" v-if="hasData">
      <view class="main-color font-bold op-font-32 op-m-sm">已发货明细</view>
      <view class="logistics_li" v-for="(item, index) in listData.bagItems" :key="index">
        <view class="op-flex op-flex-y-center op-flex-between">
          <view class="font-bold op-font-32">发货时间：{{ item.shipDate ? $u.timeFormat(item.shipDate) : '' }}</view>
          <view class="font-bold op-font-28 main-color">{{ item.status || '' }}</view>
        </view>
        <view class="op-m-t-sm">
          <text :selectable="true">工厂齐套发货：{{ shipStatusMap[listData.factoryShipStatus] || '' }}</text>
        </view>
        <view class="op-m-t-sm">
          <text :selectable="true">发货基地：{{ item.siteName || '' }}</text>
        </view>
        <view class="op-m-t-sm">
          <text :selectable="true">承运商：{{ item.carrierName || '' }}</text>
        </view>
        <view class="op-m-t-sm">
          <text :selectable="true">承运商物流单号：{{ item.shipReturnNum || '' }}</text>
        </view>
        <view class="op-m-t-sm"><text :selectable="true">包含的物料：</text></view>
        <view class="op-p-l-lg" v-for="(items, indexs) in item.thirdPackItems" :key="indexs">
          <view class="logistics_line">
            <view class="name">
              <text :selectable="true">{{ items.secondPackName || '' }}-{{ items.thirdPackName || '' }}</text>
            </view>
            <view>{{ items.quantity }}包</view>
          </view>
          <view class="op-p-l-lg" v-if="items.productItems && items.productItems.length">
            <view class="logistics_line" v-for="(pitems, pindexs) in items.productItems" :key="pindexs">
              <view class="name">
                <text :selectable="true">{{ pitems.productName }}</text>
              </view>
              <view>{{ pitems.quantity }}件</view>
            </view>
          </view>
        </view>
      </view>
      <view class="main-color font-bold op-font-32 op-m-sm">未发货明细(定制品)</view>
      <view class="logistics_li">
        <template v-if="listData.customissionProductItems && listData.customissionProductItems.length">
          <view class="op-flex op-flex-y-center op-flex-between" v-for="(item, index) in listData.customissionProductItems" :key="index">
            <view class="op-font-28">
              <text :selectable="true">{{ item.secondPackName }}-{{ item.thirdPackName }}</text>
            </view>
            <view class="op-font-28 main-color">{{ item.status }}</view>
          </view>
        </template>
        <view class="op-font-32 op-color-999 op-p-sm op-bg-fff" v-else>暂无相关数据</view>
      </view>
      <view class="main-color font-bold op-font-32 op-m-sm">未发货明细(标准品)</view>
      <view class="logistics_li">
        <template v-if="listData.standardProductItems && listData.standardProductItems.length">
          <view class="op-flex op-flex-y-center op-flex-between" v-for="(item, index) in listData.standardProductItems" :key="index">
            <view class="op-font-28">
              <text :selectable="true">{{ item.productName }} *{{ item.quantity }}</text>
            </view>
            <view class="op-font-28 main-color">{{ item.status }}</view>
          </view>
        </template>
        <view class="op-font-32 op-color-999 op-p-sm op-bg-fff" v-else>暂无相关数据</view>
      </view>
    </view>
    <view v-else>
      <u-loadmore
        v-if="loading === 'loading'"
        status="loading"
        loading-text="努力加载中"
        loadmore-text="轻轻上拉"
        nomore-text="我是有底线的"
        bgColor="transparent"
      />
      <u-empty v-else mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
    </view>
  </div>
</template>
<script>
import { mapGetters } from 'vuex'
// 物流进度
export default {
  props: {
    showTips: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      loading: 'loading',
      id: '',
      shipStatusMap: {
        0: '⼯⼚未发货',
        1: '⼯⼚部分发货',
        2: '⼯⼚⻬套发货'
      },
      listData: {
        bagItems: [],
        customissionProductItems: [],
        standardProductItems: []
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo', 'environmentInfo']),
    hasData() {
      return (
        !!this.listData?.bagItems?.length ||
        !!this.listData?.customissionProductItems?.length ||
        !!this.listData?.standardProductItems?.length
      )
    }
  },
  methods: {
    initStart(id) {
      this.id = id
      this.getData()
    },
    async getData() {
      const params = {
        productionOrderId: this.id,
        orgNo: this.userInfo.orgNo,
        scenarioFlag: 'productionOrderLogisticsQueryListWXWorkBench'
      }
      this.loading = 'loading'
      const { status, data } = await this.$http('orderQuery/orderLogisticsQueryList', params)
      if (!status || !data) {
        this.loading = ''
        return false
      }

      this.listData = data || {}
      this.$nextTick(() => {
        this.loading = ''
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.LogisticsProgress {
  box-sizing: border-box;
  padding: 0 24rpx 24rpx;
  height: 100%;
  overflow: scroll;
  border-radius: 12rpx;
}
.main-color {
  color: $u-primary;
}
.logistics_explain {
  background: #fff0ee;
  padding: 21rpx 24rpx;
  .explain {
    color: #111;
    font-size: 24rpx;
    font-weight: 400;
    margin-left: 12rpx;
  }
}
.logistics_list {
  padding: 0rpx 24rpx;
  font-size: 28rpx;
  font-weight: 400;
  color: #333;
  overflow: scroll;
  .logistics_li {
    background: #fff;
    margin-bottom: 10rpx;
    padding: 24rpx;
    .logistics_line {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 10rpx;
      .name {
        width: 500rpx;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
  }
  .font-bold {
    font-weight: 600;
  }
}
</style>
