<script>
import {
  Button,
  Cell,
  CellGroup,
  Search,
  Sticky,
  Tab,
  Tabs,
  Toast
} from "vant";
import routeName from "../../../routers/constructionPunch/routeName";
import req from "@/request.js";
import ProductionOrderList from "../components/ProductionOrderList.vue";
import { ref } from "@vue/composition-api";
export default {
  name: "activeWarranty",
  components: {
    ProductionOrderList,
    [Sticky.name]: Sticky,
    [Search.name]: Search,
    [Tab.name]: Tab,
    [Tabs.name]: Tabs,
    [CellGroup.name]: CellGroup,
    [Cell.name]: Cell,
    [Button.name]: Button
  },
  setup() {
    const keyword = ref("");

    async function onScan() {
    }
    return {
      keyword,
      onScan
    };
  },
  data() {
    return {
      active: 0,
      routeName,
      detail: null
    };
  },
  async mounted() {
    if (this.$route.query.serviceId) {
      this.detail = await this.getDetail(this.$route.query.serviceId);
    }
  },
  methods: {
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
        <span slot="title">激活保修卡</span>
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
      </van-cell-group>
      <div class="card-group">
        <div style="color: #888888;font-size: 12px;padding: 5px 12px;">
          目前仅支持智能马桶产品，其他产品敬请期待~
        </div>
        <van-search placeholder="输入产品型号或其他关键词模糊查询" />
        <div style="color:#333333;font-size: 12px;padding: 5px 12px;">
          或者扫产品喷码获取产品型号
        </div>
        <div
          @click="onScan"
          style="background-color: #FFF;padding: 15px;display: flex;justify-content: center;align-items: center;flex-direction: column"
        >
          <van-icon name="scan" size="78px" color="#666666" />
          <span style="margin-top: 15px;font-size: 12px;color: #666666;"
            >对准产品喷码</span
          >
        </div>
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
    padding: 10px 0;
    box-sizing: border-box;
  }
}
</style>
