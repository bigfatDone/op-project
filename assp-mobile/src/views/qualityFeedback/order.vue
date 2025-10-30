<template>
  <div class="order">
    <HeaderBar :goBack="goBack">
      <span slot="title">选择工厂订单</span>
    </HeaderBar>
    <div class="search-container">
      <van-field
        clearable
        style="margin-top: 10px;"
        v-model="searchParams.customerMobile"
        placeholder="客户手机号精确查询"
      />
      <van-field
        clearable
        style="margin-top: 10px;"
        v-model="searchParams.productionOrderContractNo"
        placeholder="工厂合同自编号精确查询"
      />
      <van-field
        clearable
        style="margin-top: 10px;"
        v-model="searchParams.itemCode"
        placeholder="板件UPI精确查询"
      />
      <div style="width: 100%;">
        <span style="padding: 0 8px;color: #666;">品类</span>
        <el-select
          v-model="searchParams.category"
          style="margin-right: 4px;margin-top: 10px;width: 50%;"
          placeholder="请选择品类"
        >
          <el-option
            v-for="item in categoryList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </div>

      <van-button
        type="primary"
        color="#f08519"
        style="padding: 8px; height: 32px; margin-left: 10px; margin-top:10px;width: calc(100% - 15px)"
        @click="onRefresh"
        >查询</van-button
      >
    </div>
    <div class="tips">
      <svg-icon icon-class="feed" class="feed-icon"></svg-icon>
      <span>单选工厂订单，进入安装质量反馈</span>
    </div>
    <van-pull-refresh
      class="list-container"
      v-model="refreshing"
      @refresh="onRefresh"
    >
      <van-list
        v-model="loading"
        :finished="finished"
        finished-text="没有更多了"
        :immediate-check="false"
        @load="onLoad"
      >
        <van-radio-group v-model="orderSelect" checked-color="#FF7F26">
          <div
            v-for="item of listData"
            :key="item.no"
            :class="{ card: true, 'card-active': item.no === orderSelect }"
            @click="getSelect(item)"
          >
            <div class="radio">
              <van-radio :name="item.no"></van-radio>
            </div>
            <div class="item">
              <div class="top">
                <div>
                  <span>{{ item.productionOrderContractNo }}</span>
                  <span
                    class="el-icon-document-copy"
                    style="padding-left: 5px;"
                    @click.stop="copyTtitle(item.productionOrderContractNo)"
                  ></span>
                </div>
                <div class="width: 80px;">
                  <span class="node">{{ item.categoryName }}</span>
                </div>
              </div>
              <div class="middle">
                <div class="customer">
                  <span>客户：</span>
                  <span>{{ item.customerName }} </span>
                  <span>{{ item.customerTel }}</span>
                </div>
                <div class="order-type">
                  {{ getproductCategoryName(item.productCategory) }}
                </div>
              </div>
              <div class="bottom">
                <div class="design">
                  <span>设计师：</span>
                  <span>{{ item.designer }} </span>
                  <span>{{ item.createDt }}</span>
                </div>
              </div>
            </div>
          </div>
        </van-radio-group>
        <div v-if="listData.length === 0">
          <van-empty description="暂无数据" />
        </div>
      </van-list>
    </van-pull-refresh>
    <van-button type="primary" color="#f08519" class="btn" @click="onSubmit"
      >进入安装质量反馈</van-button
    >
    <popup-order
      :isShow.sync="isShow"
      :orderSelfNum="orderSelfNum"
      @submit="submitOrder"
    ></popup-order>
  </div>
</template>
<script>
import { defineComponent, ref, onActivated } from "vue-demi";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import useUserInfo from "@/hooks/useUserInfo";
import qualityFeedback from "@/api/qualityFeedback";
import ucApi from "@/api/uc";
import { Toast } from "vant";
import { useClipboard } from "@vueuse/core";
import { useWebFormQuery } from "@/composables/useWebFormQuery";
import popupOrder from "./components/popupOrder.vue";
export default defineComponent({
  components: {
    popupOrder
  },
  setup() {
    const router = useRouter();
    const route = useRoute();
    const { copy } = useClipboard();
    const { setFlowQuery, removeFlowQuery } = useWebFormQuery();

    // 参数
    const searchParams = ref({
      customerMobile: "",
      productionOrderContractNo: "",
      category: "",
      itemCode: "",
      isLeaveOrder: 0
    });
    const orderSelect = ref(null);
    const isShow = ref(false);
    const orderSelfNum = ref("");
    const originId = ref("");

    /**
     * 搜索相关逻辑
     */
    const refreshing = ref(false);
    const loading = ref(false);
    const finished = ref(false);
    const listData = ref([]);
    const categoryList = ref([]);
    const productCategoryList = ref([]);

    const pagination = ref({
      page: 1,
      pageSize: 30,
      total: 0
    });

    async function search() {
      if (
        !searchParams.value.customerMobile &&
        !searchParams.value.productionOrderContractNo
      ) {
        Toast("必须输入客户手机号或客户工厂合同自编号才能查出结果。");
        return;
      }
      loading.value = true;
      const resData = await qualityFeedback.getProductionOrder(
        searchParams.value
      );
      const _data = resData.data;
      listData.value = listData.value.concat(_data);
      loading.value = false;
      finished.value = true;
    }
    async function onRefresh() {
      refreshing.value = false;
      orderSelect.value = null;
      listData.value = [];
      pagination.value.page = 1;
      finished.value = false;
      await search();
    }
    async function onLoad() {
      pagination.value.page += 1;
      await search();
    }

    /**
     * 获取品类
     */
    async function getUcDic() {
      categoryList.value = await ucApi.getUcDic(["ROOT_category"]);
      categoryList.value.unshift({
        label: "全部",
        value: "",
        id: "all"
      });
    }
    /**
     * 获取产品类别
     */
    async function getProductClassifications() {
      const res = await qualityFeedback.dictionarySearch({
        searchType: "productCategory"
      });
      productCategoryList.value = res.data.productCategoryList;
    }

    function copyTtitle(title) {
      copy(title);
      Toast("复制客户工厂合同自编号成功");
    }
    function getproductCategoryName(value) {
      const item = productCategoryList.value.find(item => item.code === value);
      return item ? item.name : "";
    }

    function getSelect(item) {
      orderSelect.value = item.no;
    }

    function onSubmit() {
      // orderSelfNum.value = "OPLYC测试ver商场221200003YW1-1补5";
      removeFlowQuery();
      if (!orderSelect.value) {
        Toast("请选择工厂订单");
        return;
      }
      isShow.value = true;
      const order =
        listData.value.find(item => item.no === orderSelect.value) || {};
      originId.value = order.id; // mtds工厂订单号id
      orderSelfNum.value = order.productionOrderContractNo;
    }

    function submitOrder(params) {
      console.log(params);
      const data = {
        orderSelfNum: orderSelfNum.value,
        originId: originId.value,
        productionOrderInfo: {},
        mscsPartscanInfo: {},
        data: params,
        originType: "search"
      };
      setFlowQuery(data);
      goBack();
    }
    function goBack() {
      router.replace({
        name: "qualityFeedbackMyStart",
        query: route.query
      });
    }
    getProductClassifications();
    getUcDic();

    onActivated(() => {
      if (
        searchParams.value.customerMobile ||
        searchParams.value.productionOrderContractNo
      ) {
        onRefresh();
      }
    });
    return {
      categoryList,
      searchParams,
      getproductCategoryName,
      refreshing,
      loading,
      finished,
      isShow,
      orderSelfNum,

      onLoad,
      onRefresh,
      listData,
      getSelect,
      copyTtitle,
      orderSelect,
      onSubmit,
      submitOrder,
      goBack
    };
  }
});
</script>
<style lang="scss" scoped>
.search-container {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  padding: 4px;
}
.tips {
  padding: 10px 25px;
  font-size: 12px;
  .feed-icon {
    font-size: 20px;
    color: var(--primary-color);
  }
}
.list-container {
  padding: 10px;
  margin-bottom: 60px;
  .card {
    display: flex;
    font-size: 14px;
    color: #666;
    padding: 6px;
    margin-bottom: 10px;
    box-shadow: 0 0 6px #ccc;
    border-radius: 5px;
    .top,
    .middle,
    .bottom {
      padding: 6px 4px;
    }
    .top,
    .middle {
      display: flex;
      justify-content: space-between;
    }
    .time {
      margin-left: 20px;
      flex-shrink: 0;
    }
    .part-category {
      padding: 2px 10px;
      margin-right: 10px;
      font-size: 14px;
      background-color: #fff;
      border-radius: 5px;
      color: var(--primary-color);
      border: 1px solid var(--primary-color);
      cursor: pointer;
    }
    .node {
      display: inline-block;
      background-color: var(--primary-color);
      padding: 2px 6px;
      color: white;
      font-size: 12px;
      width: max-content;
    }
    .my-task {
      color: var(--primary-color);
      margin-right: 4px;
    }
    .customer {
      font-size: 12px;
    }
    .order-type {
      color: var(--primary-color);
      font-size: 12px;
    }
    .design {
      font-size: 12px;
      word-break: break-all;
    }
    .item {
      width: 100%;
    }
    .radio {
      justify-content: center;
      display: flex;
      padding: 0 4px;
    }
  }
  .card-active {
    color: var(--primary-color);
  }
}
.order {
  position: relative;
}
.order .btn {
  position: fixed;
  bottom: 20px;
  height: 40px;
  padding: 8px;
  margin-left: 30px;
  width: calc(100% - 60px);
  border-radius: 10px;
}
</style>
