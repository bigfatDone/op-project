<template>
  <div class="page">
    <van-sticky>
      <HeaderBar class="fixedWidth">
        <span slot="title">电器报修/报装进度</span>
      </HeaderBar>
      <van-tabs
        swipeable
        :ellipsis="false"
        v-model="active"
        title-active-color="#F58E18"
        color="#F58E18"
        class="fixedWidth"
        @click="onTab"
      >
        <van-tab
          :title="item.label"
          v-for="(item, index) in TabList"
          :key="index"
        ></van-tab>
      </van-tabs>
      <div class="search-bar-top fixedWidth">
        <el-select
          v-model="searchFilter.orderStatus" 
          placeholder="状态"
          style="flex: 2;"
          clearable>
          <el-option 
            v-for="item in orderStatusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value">
          </el-option>
        </el-select>
        <el-input 
          v-model="searchFilter.customerName" 
          placeholder="客户姓名模糊查询" 
          clearable
          style="flex: 3;"
        />
        <el-input 
          v-model="searchFilter.customerMobile" 
          placeholder="客户手机号精准查询" 
          clearable
          style="flex: 3;"
        />
      </div>
      <div class="search-bar-bottom fixedWidth">
        <el-input 
          v-model="searchFilter.descriptionKey" 
          placeholder="问题或内容模糊查询" 
          clearable
        />
        <el-button class="search-btn" type="primary" @click="onSearch">查询</el-button>
      </div>
    </van-sticky>
    <div class="page-content">
      <van-pull-refresh
        v-model="isLoading"
        success-text="刷新成功"
        @refresh="onRefresh"
      >
        <van-list
          style="min-height: calc(100vh - 250px)"
          v-model="loading"
          :finished="finished"
          finished-text="没有更多了"
          @load="onLoad"
        >
          <div
            class="list-item"
            v-for="(item, index) in list"
            :key="index"
          >
            <div class="list-item__top">
              <div class="list-item__title">
                {{ item.customerName }} {{ item.customerMobile }} {{ item.orderStatus | orderStatus }}
              </div>
              <div class="list-item__status">
                {{ item.creator }} {{ item.createDt | dateformat }}
              </div>
            </div>
            <div class="list-item__label">
              {{ item.description }}
            </div>
            <div class="list-item__name">
              <span class="name" v-if="item.insideMarketHandlerNameList">集团负责人：{{ item.insideMarketHandlerNameList.split(',')[0] }}</span>
              <span>{{ item.supplierProcessStatus }}</span>
            </div>
            <div class="list-item__order">
              <span @click.stop="onCopy(item.orderNo)">{{ item.orderNo }} <i class="el-icon-document-copy"></i></span>
              <el-button class="search-btn" type="primary" plain size="mini" @click.stop="handleProgress(item)">查看进度</el-button>
            </div>
          </div>
        </van-list>
      </van-pull-refresh>
    </div>
    <div class="bottom-bar fixedWidth">
      <div class="bottom-bar__container">
        <div class="bottom-bar__item" v-for="(item, index) in bottomBarList" :key="index" @click="onBottomBar(item)">
          <div><img :src="item.img" style="width: 50px; height: 50px;" /></div>
          <span>{{ item.title }}</span>
        </div>
      </div>
    </div>
    <processingRecordDialog ref="processingRecordDialog" />
  </div>
</template>

<script>
import Vue from "vue";
import { Tab, Tabs, PullRefresh, List, Sticky, Search, Toast } from "vant";
import {
  otherCategoryText,
  PostSales
} from "@/views/consumerService/constant";
import req from "@/request";
import dayjs from "dayjs";
import { Clipboard } from "@/helper/clipboard";
import processingRecordDialog from "@/views/consumerService/components/processingRecordDialog.vue";

Vue.use(Tab);
Vue.use(Tabs);
Vue.use(PullRefresh);
Vue.use(List);
Vue.use(Sticky);
Vue.use(Search);
Vue.use(Toast);
export default {
  name: "list",
  computed: {
    otherCategoryText() {
      return otherCategoryText;
    }
  },
  components: {
    processingRecordDialog
  },
  data() {
    return {
      isLoading: false,
      loading: false,
      finished: false,
      active: 0,
      PostSales,
      TabList: [
        { label: "我的报修", value: "myRepair" },
        { label: "我的报装", value: "myInstall" },
        { label: "商场报修", value: "mallRepair" },
        { label: "商场报装", value: "mallInstall" }
      ],
      orderStatusOptions: [],
      afterSaleStatusOptions: [
        { label: "未回复", value: "NOT_REPLY"},
        { label: "未解决", value: "REPLIED"},
        { label: "待评价", value: "BE_EVALUATED"},
        { label: "已取消", value: "CANCELED"},
        { label: "已完结", value: "FINISHED"},
        { label: "终止", value: "TERMINATION"}
      ],
      installStatusOptions: [
        { label: "待集团派单", value: "PENDING" },
        { label: "服务商已接单", value: "DISPATCH_SUCCESS" },
        { label: "待客户评价", value: "UNEVALUATE" },
        { label: "已完结", value: "COMPLETED" },
        { label: "终止", value: "TERMINATED" },
        { label: "集团取消派单", value: "DISPATCH_CANCEL" },
        { label: "集团派单失败", value: "DISPATCH_FAIL" }
      ],
      list: [],
      pageInfo: {
        pageNo: 1,
        pageSize: 10
      },
      searchFilter: {
        orderStatus: "",
        otherCategory: "CDBH", //固定字典值为厨电百货
        customerName: "",
        customerMobile: "",
        descriptionKey: ""
      },
      bottomBarList: [
        {
          title: "报修",
          type: "sales",
          img: "https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/ASSP/bpmForm/1117455581638004736.svg"
        },
        {
          title: "报装",
          type: "install",
          img: "https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/ASSP/bpmForm/1117455579448578048.svg"
        }
      ]
    };
  },
  filters: {
    dateformat(date) {
      return dayjs(date).format("YYYY-MM-DD");
    },
    orderStatus(key) {
      const orderStatusMap = {
        NOT_REPLY: "未回复",
        REPLIED: "未解决",
        BE_EVALUATED: "待评价",
        CANCELED: "已取消",
        FINISHED: "已完结",
        TERMINATION: "终止",
        PENDING: "待集团派单",
        DISPATCH_SUCCESS: "服务商已接单",
        UNEVALUATE: "待客户评价",
        COMPLETED: "已完结",
        TERMINATED: "终止",
        DISPATCH_CANCEL: "集团取消派单",
        DISPATCH_FAIL: "集团派单失败"
      };
      return orderStatusMap[key] || "-";
    }
  },
  mounted() {
    this.onTab();
  },
  methods: {
    async onTab() {
      for (let key in this.searchFilter) {
        if (key !== "otherCategory") {
          this.searchFilter[key] = "";
        }
      }
      if ([0, 2].includes(this.active)) {
        this.orderStatusOptions = this.afterSaleStatusOptions;
      } else if ([1, 3].includes(this.active)) {
        this.orderStatusOptions = this.installStatusOptions;
      }
      // 过滤条件
      this.pageInfo.pageNo = 1;
      this.loading = true;
      await this.fetchData();
      this.loading = false;
    },
    async onLoad() {
      this.pageInfo.pageNo++;
      this.loading = true;
      await this.fetchData();
      this.loading = false;
    },
    async onRefresh() {
      this.isLoading = true;
      this.finished = false;
      this.pageInfo.pageNo = 1;
      await this.fetchData();
      this.isLoading = false;
    },
    async fetchData() {
      if (this.pageInfo.pageNo === 1) {
        this.list = [];
      }
      let ajaxFn = window.apiageway + `/consumerservice/order/page`
      let ajaxParams = { ...this.pageInfo, ...this.searchFilter };
      const user = JSON.parse(sessionStorage.getItem("currentUser"));
      if (this.active === 0) {
        ajaxParams.creatorId = user.userId;
      } else if (this.active === 1) {
        ajaxFn = window.apiageway + `/consumerservice/serviceTicketInstall/pageFindByCriteria`
        ajaxParams.serviceTicketProcessStatus = ajaxParams.orderStatus;
        ajaxParams.creatorId = user.userId;
        ajaxParams.distributorRemark = ajaxParams.descriptionKey;
        delete ajaxParams.orderStatus;
        delete ajaxParams.descriptionKey;
      } else if (this.active === 2) {
        ajaxParams.orgId = user.attributes.orgId;
      } else if (this.active === 3) {
        ajaxFn = window.apiageway + `/consumerservice/serviceTicketInstall/pageFindByCriteria`
        ajaxParams.orgNo = user.attributes.departmentNo;
        ajaxParams.serviceTicketProcessStatus = ajaxParams.orderStatus;
        ajaxParams.distributorRemark = ajaxParams.descriptionKey;
        delete ajaxParams.orderStatus;
        delete ajaxParams.descriptionKey;
      }
      const { status, data } = await req.post(
        ajaxFn,
        ajaxParams,
        {},
        {},
        {}
      );
      if (status) {
        if (this.pageInfo.pageNo === 1) {
          this.list = data.data.records;
        } else {
          this.list.push(...data.data.records);
        }
        if ([1, 3].includes(this.active)) {
          this.list.forEach(item => {
            item.customerMobile = item.customerPhone;
            item.orderStatus = item.serviceTicketProcessStatus;
            item.description = item.distributorRemark;
            item.insideMarketHandlerNameList = item.groupInnerHandler;
            item.supplierProcessStatus = item.supplierOrderProcessStatus;
            item.orderNo = item.serviceTicketNo;
            item.scCollCode = item.supplierOrderNo;
          });
        }
        if (data.data.pages <= this.pageInfo.pageNo) {
          this.finished = true;
        } else {
          this.finished = false;
        }
      }
    },
    onClear() {
      this.searchFilter.customerName = "";
      this.pageInfo.pageNo = 1;
      this.fetchData();
    },
    onSearch() {
      this.pageInfo.pageNo = 1;
      this.fetchData();
    },
    onCopy(orderNo) {
      const _text = Clipboard.copy(orderNo);
      if (_text) Toast.success("复制成功!");
    },
    handleProgress(item) {
      this.$refs.processingRecordDialog.openDialog(item);
    },
    onBottomBar(item) {
      this.$router.push(`/newConsumerServiceApply/${this.$route.params.type}?type=${item.type}`);
    }
  }
};
</script>

<style lang="scss" scoped>
.page {
  background-color: #f1f3f5;
  min-height: 100vh;
  position: relative;
  padding-bottom: 90px; /* 为底部按钮留出空间 */
}

.page-content {
  min-height: calc(100vh - 90px);
}

.search-bar-top, .search-bar-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  background-color: #ffffff;
}

.search-bar-top {
  padding-bottom: 5px;
}

.search-bar-bottom {
  padding-top: 5px;
}

.search-btn {
  margin-left: 10px;
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 10px 16px;
  background-color: #fff;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
  z-index: 100;
  /* 兼容性处理 */
  -webkit-transform: translateZ(0);
  transform: translateZ(0);
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
  .bottom-bar__container {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    text-align: center;
    .bottom-bar__item {
      flex: 1;
    }
  }
}

.list-item {
  margin: 0 12px 12px;
  background-color: #ffffff;
  padding: 10px;
  &__top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 5px;
  }
  &__title {
    font-size: 13px;
    color: var(--primary-color);
    padding-right: 10px;
  }
  &__status {
    font-size: 12px;
    font-weight: 400;
    color: #999999;
  }
  &__name, &__order {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    padding-top: 8px;
    color: #999999;
    font-size: 12px;
    button {
      padding: 5px 8px;
    }
    .name {
      color: #333;
      padding-right: 10px;
    }
  }
  &__order {
    justify-content: space-between;
  }
  &__label {
    display: inline-block;
    font-size: 14px;
    color: #666;
  }
}

.list-item:first-child {
  margin-top: 12px;
}
</style>
