<template>
  <div class="page">
    <div class="tab-bar">
      <HeaderBar>
        <span slot="title">客户支持中心</span>
      </HeaderBar>
    </div>
    <div class="title">售后服务工单</div>
    <div class="card-box">
      <div
        class="card-box__item"
        v-for="(item, index) in postSales"
        :key="index"
        :style="{
          'background-image': item.color,
          marginRight: (index + 1) % 3 === 0 ? '0' : '8px'
        }"
        @click="onPostSales(item, index)"
      >
        <div class="card-box__item-label">
          {{ item.label }}
        </div>
        <div class="card-box__item-value">{{ item.count }}</div>
      </div>
    </div>
    <div class="title">客诉服务工单</div>
    <div class="card-box">
      <div
        class="card-box__item"
        v-for="(item, index) in complaint"
        :key="index"
        :style="{
          'background-image': item.color,
          marginRight: (index + 1) % 3 === 0 ? '0' : '8px'
        }"
        @click="onComplaint(item, index)"
      >
        <div class="card-box__item-label">{{ item.label }}</div>
        <div class="card-box__item-value">{{ item.value }}</div>
      </div>
    </div>
  </div>
</template>

<script>
import Vue from "vue";
import { Row, Col } from "vant";
import req from "@/request";
import { getToken } from "@/helper/url.js";
import { Complaint, PostSales } from "@/views/consumerService/constant";
Vue.use(Col);
Vue.use(Row);

export default {
  name: "index",
  components: {},
  data() {
    return {
      postSales: PostSales,
      complaint: Complaint
    };
  },
  mounted() {
    this.getWorkOrderNum();
    this.orderCount();
  },
  methods: {
    // 客诉服务工单
    async orderCount() {
      const { status, data } = await req.get(
        window.apiageway + `/consumerservice/order/orderCount`
      );
      if (status) {
        for (let resultKey in data.data) {
          this.postSales.map(_c => {
            if (_c.key === resultKey) {
              _c.count = data.data[resultKey] || 0;
            }
            return _c;
          });
        }
      }
    },
    // 客诉服务工单
    async getWorkOrderNum() {
      const { status, data } = await req.post(
        window.apiageway + `/xrcc-oppein/xrcc/workorder/getWorkOrderNum`,
        "dateType=3",
        {},
        {
          "Content-Type": "application/x-www-form-urlencoded"
        },
        {}
      );
      if (status === 200 && data.message === "success") {
        for (let resultKey in data.result) {
          this.complaint.map(_c => {
            if (_c.code === resultKey) {
              _c.value = data.result[resultKey];
            }
            return _c;
          });
        }
      }
    },
    //
    onPostSales(item, index) {
      this.$router.push({
        path: "/consumerServiceList",
        query: {
          type: item.tabIndex,
          index,
          key: item.key,
          value: item.value,
          label: item.label
        }
      });
    },
    // 跳转400
    onComplaint(item, index) {
      let token = getToken();
      const env = process.env.VUE_APP_ENV;
      const url = `https://kf${
        env === "pro" ? "" : env
      }.oppein.com/mobile/work-order/workOrder-list?type=${index}&AccessToken=${token}&token=${token}&haveHeader=no&isNeedAuth=yes`;
      this.$router.push(
        `/IframePage/客诉服务工单/${encodeURIComponent(url)}?haveHeader=no`
      );
    }
  }
};
</script>

<style lang="scss" scoped>
.page {
  background-color: #f5f5f5;
  height: 100vh;
  width: 100%;
  .title {
    height: 40px;
    line-height: 40px;
    padding: 0 12px;
    background-color: #ffffff;
    margin-bottom: 12px;
    box-sizing: border-box;
    font-weight: 600;
    color: #333333;
  }
  .card-box {
    padding-left: 12px;
    margin-bottom: 12px;
    box-sizing: border-box;
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-start;
    &__item {
      margin-right: 8px;
      margin-bottom: 8px;
      width: calc(100% / 3 - 8px);
      //background-color: #ffffff;
      height: 50px;
      border-radius: 6px;
      display: flex;
      justify-content: center;
      align-items: center;
      flex-direction: column;
      color: #333333;
      //background: #ededed;
      //box-shadow: 5px 6px 15px #c9c9c9, -5px -6px 20px #ffffff;
      //background-image: linear-gradient(
      //  45deg,
      //  #ff9a9e 0%,
      //  #fad0c4 99%,
      //  #fad0c4 100%
      //);
      &-label {
        font-size: 14px;
        font-weight: 500;
      }
      &-value {
        font-size: 12px;
        font-weight: 600;
        line-height: 20px;
      }
    }
  }
}
</style>
