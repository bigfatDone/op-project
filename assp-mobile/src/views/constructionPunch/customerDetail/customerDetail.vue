<script>
import { Button, Cell, CellGroup, Sticky, Tab, Tabs, Toast } from "vant";
import routeName from "../../../routers/constructionPunch/routeName";
import req from "@/request.js";
import ProductionOrderList from "../components/ProductionOrderList.vue";
export default {
  name: "orderDetail",
  components: {
    ProductionOrderList,
    // eslint-disable-next-line vue/no-unused-components
    [Sticky.name]: Sticky,
    // eslint-disable-next-line vue/no-unused-components
    [Tab.name]: Tab,
    // eslint-disable-next-line vue/no-unused-components
    [Tabs.name]: Tabs,
    // eslint-disable-next-line vue/no-unused-components
    [CellGroup.name]: CellGroup,
    // eslint-disable-next-line vue/no-unused-components
    [Cell.name]: Cell,
    // eslint-disable-next-line vue/no-unused-components
    [Button.name]: Button
  },
  data() {
    return {
      active: 0,
      routeName,
      detail: null,
      syncStatus: false
    };
  },
  async mounted() {
    if (this.$route.query.serviceId) {
      this.detail = await this.getDetail(this.$route.query.serviceId);
    }
  },
  methods: {
    judgeHaveSyncStatus(list) {
      this.syncStatus = list.some(item => item.syncStatus);
      this.$forceUpdate();
    },
    toInstall(fromType = "") {
      this.$router.push({
        name: routeName.MY_PUNCH_UPDATE_DETAIL,
        query: { serviceId: this.detail.serviceId, fromType }
      });
    },
    getDetail(serviceId) {
      return req
        .get(window.apiageway + `/consumerservice/serviceNo/${serviceId}`)
        .then(res => res.data.data);
    },
    async switchService() {
      if (!this.detail || !this.detail.serviceId || !this.detail.allServiceId) {
        return Toast.fail("订单数据异常！");
      }
      const index = this.detail.allServiceId.indexOf(this.detail.serviceId);
      if (index === -1) {
        return Toast.fail("订单数据异常！");
      }
      const _loading = Toast.loading({
        message: "加载中...",
        forbidClick: true,
        loadingType: "spinner"
      });
      let tempIndex =
        index > 0 ? index - 1 : this.detail.allServiceId.length - 1;
      const serviceId = this.detail.allServiceId[tempIndex];
      this.detail = await this.getDetail(serviceId).finally(() =>
        _loading.clear()
      );
      this.$router.replace({
        name: this.$route.name,
        query: {
          ...this.$route.query,
          serviceId: this.detail.serviceId
        }
      });
      this.$forceUpdate();
    }
  }
};
</script>

<template>
  <div class="page">
    <van-sticky>
      <HeaderBar>
        <span slot="title">查看客户订单</span>
      </HeaderBar>
    </van-sticky>
    <div
      class="switch-doc"
      v-if="
        detail &&
          detail.allServiceId &&
          detail.allServiceId.length &&
          detail.allServiceId.length > 1
      "
    >
      <span>系统检测到此客户有多个建档</span>
      <van-button
        size="small"
        color="var(--primary-color)"
        round
        @click="switchService"
        >点击切换</van-button
      >
    </div>
    <template v-if="detail">
      <van-cell-group class="customer-info">
        <van-cell :title="detail.customerName" icon="friends-o">
          <span>{{ detail.customerMobile }}</span>
        </van-cell>
        <van-cell
          title="联系地址"
          icon="location-o"
          :value="detail.customerAddress"
        />
        <van-cell title="导购" icon="service-o" :value="detail.saleName" />
        <van-cell title="门店" icon="shop-o" :value="detail.shopName" />
        <div style="padding:10px 30px">
          <van-button
            color="var(--primary-color)"
            :disabled="!syncStatus"
            block
            round
            @click="toInstall"
            >安装打卡</van-button
          >
        </div>
      </van-cell-group>
      <div class="card-group">
        <div class="card-group-title">
          <span>查看工厂订单</span>
        </div>
        <production-order-list
          :service-id="detail.serviceId"
          @judgeHaveSyncStatus="judgeHaveSyncStatus"
        />
      </div>
    </template>
  </div>
</template>

<style lang="scss" scoped>
.page {
  background-color: #f3f3f3;
  min-height: 100vh;
  .switch-doc {
    display: flex;
    justify-content: space-between;
    padding: 15px 15px 0;
    align-items: center;
    color: #333333;
  }
  .customer-info {
    border-radius: 6px;
    margin: 10px 15px;
    overflow: hidden;
    .van-cell__value {
      color: #333333;
    }
  }
  .card-group {
    background-color: #ffffff;
    margin: 0 10px 10px;
    border-radius: 6px;
    padding: 10px;
    box-sizing: border-box;
    .card-group-title {
      font-size: 14px;
      color: #333333;
      display: flex;
      justify-content: space-between;
      span:last-child {
        color: #666666;
        font-weight: bold;
      }
    }
    // TODO  reset
    .van-cell {
      padding: 10px 0;
    }
  }
}
</style>
