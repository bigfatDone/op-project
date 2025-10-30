<template>
  <div class="page">
    <van-sticky>
      <HeaderBar>
        <span slot="title">售服单列表</span>
      </HeaderBar>
      <van-tabs
        swipeable
        :ellipsis="false"
        v-model="active"
        title-active-color="#F58E18"
        color="#F58E18"
        @click="onTab"
      >
        <van-tab
          :title="item.label"
          v-for="(item, index) in TabList"
          :key="index"
        ></van-tab>
      </van-tabs>
      <van-search
        v-model="searchFilter.customerInfo"
        placeholder="请输入客户/联系方式模糊查询"
        clearable
        show-action
        @search="onSearch"
        @clear="onClear"
      >
        <template #action>
          <div @click="onSearch">搜索</div>
        </template>
      </van-search>
    </van-sticky>
    <van-pull-refresh
      v-model="isLoading"
      success-text="刷新成功"
      @refresh="onRefresh"
    >
      <van-list
        style="min-height: calc(100vh - 198px)"
        v-model="loading"
        :finished="finished"
        finished-text="没有更多了"
        @load="onLoad"
      >
        <div
          class="list-item"
          v-for="(item, index) in list"
          :key="index"
          @click="onItem(item, index)"
        >
          <div class="list-item__top">
            <div class="list-item__title">
              {{ item.orderTitle }}
            </div>
            <div class="list-item__status">
              {{ item.orderStatus | orderStatus }}
            </div>
          </div>
          <div class="list-item__label">
            {{
              item.categoryName +
                (item.otherCategory
                  ? "-" + otherCategoryText[item.otherCategory]
                  : "")
            }}
          </div>
          <div class="list-item__time">
            创建：{{ item.createDt | dateformat }}
          </div>
        </div>
      </van-list>
    </van-pull-refresh>
  </div>
</template>

<script>
import Vue from "vue";
import { Tab, Tabs, PullRefresh, List, Sticky, Search } from "vant";
import {
  otherCategoryText,
  PostSales,
  TabList
} from "@/views/consumerService/constant";
import req from "@/request";
import dayjs from "dayjs";

Vue.use(Tab);
Vue.use(Tabs);
Vue.use(PullRefresh);
Vue.use(List);
Vue.use(Sticky);
Vue.use(Search);
export default {
  name: "list",
  computed: {
    otherCategoryText() {
      return otherCategoryText;
    }
  },
  data() {
    return {
      isLoading: false,
      loading: false,
      finished: false,
      active: 2,
      PostSales,
      TabList,
      list: [],
      pageInfo: {
        pageNo: 1,
        pageSize: 10
      },
      searchFilter: {
        customerInfo: ""
      }
    };
  },
  filters: {
    dateformat(date) {
      return dayjs(date).format("YYYY-MM-DD HH:mm:ss");
    },
    orderStatus(key) {
      const _orderStatus = {
        NOT_REPLY: "未回复",
        REPLIED: "未解决",
        BE_EVALUATED: "待评价",
        CANCELED: "已取消",
        FINISHED: "已完结"
      };
      return _orderStatus[key];
    }
  },
  mounted() {
    this.active = Number(this.$route.query.type);
    // this.fetchData();
    this.onTab(this.active);
  },
  methods: {
    async onTab(index) {
      // 过滤条件
      const currentTab = this.TabList[index];
      this.pageInfo.pageNo = 1;
      if (!currentTab.value) {
        this.searchFilter = {};
      } else {
        this.searchFilter = { [currentTab.key]: currentTab.value };
      }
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
    // 若状态=未回复/已回复/待评价，点击卡片进入的是【售服单处理】页；若状态非以上，点击卡s片进入的是【售服单查看】页
    onItem(item, index) {
      // 新增跳转判断条件
      // 郑总监原需求描述：若状态=未回复/已回复/待评价且产品分类≠智能马桶，点击卡片进入的是【售服单处理】页；若状态非以上，点击卡片进入的是【售服单查看】页 https://codesign.qq.com/s/KnYqZLmwQajPGem
      if (
        ["NOT_REPLY", "REPLIED", "BE_EVALUATED"].includes(item.orderStatus) &&
        item.otherCategory !== "ZNMT"
      ) {
        this.$router.push({
          path: "/consumerServiceTodo",
          query: {
            index,
            id: item.id
          }
        });
      } else {
        this.$router.push({
          path: "/consumerServiceDetail",
          query: {
            index,
            id: item.id
          }
        });
      }
    },
    async fetchData() {
      if (this.pageInfo.pageNo === 1) {
        this.list = [];
      }
      const { status, data } = await req.post(
        window.apiageway + `/consumerservice/order/page`,
        { ...this.pageInfo, ...this.searchFilter },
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
        if (data.data.pages <= this.pageInfo.pageNo) {
          this.finished = true;
        } else {
          this.finished = false;
        }
      }
    },
    onClear() {
      this.searchFilter.customerInfo = "";
      this.pageInfo.pageNo = 1;
      this.fetchData();
    },
    onSearch() {
      this.pageInfo.pageNo = 1;
      this.fetchData();
    }
  }
};
</script>

<style lang="scss" scoped>
.page {
  background-color: #f1f3f5;
  min-height: 100vh;
}
.list-item {
  margin: 0 12px 12px;
  background-color: #ffffff;
  padding: 10px;
  &__top {
    display: flex;
    justify-content: space-between;
  }
  &__title {
    font-size: 16px;
    font-weight: 600;
    color: #333333;
    line-height: 22.5px;
    padding-right: 10px;
    margin-bottom: 5px;
  }
  &__status {
    width: 60px;
    background-color: var(--primary-color);
    color: #ffffff;
    height: 28px;
    line-height: 28px;
    text-align: center;
    font-size: 12px;
    font-weight: 400;
  }
  &__time {
    padding-top: 8px;
    color: #999999;
  }
  &__label {
    display: inline-block;
    font-size: 12px;
    padding: 2px 10px;
    border: solid 1px var(--primary-color);
    border-radius: 4px;
    color: var(--primary-color);
  }
}
.list-item:first-child {
  margin-top: 12px;
}
</style>
