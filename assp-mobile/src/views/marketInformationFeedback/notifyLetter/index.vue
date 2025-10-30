<template>
  <div class="page">
    <van-sticky>
      <HeaderBar>
        <span slot="title">通知列表</span>
      </HeaderBar>
      <van-tabs
        v-model="active"
        title-active-color="#F58E18"
        color="#F58E18"
        @click="onTab"
      >
        <van-tab
          :title="item.label"
          v-for="(item, index) in tabList"
          :key="index"
        ></van-tab>
      </van-tabs>
    </van-sticky>
    <van-pull-refresh
      v-model="isLoading"
      success-text="刷新成功"
      @refresh="onRefresh"
    >
      <van-list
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
          <div class="list-item__title">
            {{ item.title }}
          </div>
          <div class="list-item__cell">
            <div class="list-item__cell-label">
              <van-tag color="#FF7F26" type="primary">{{
                item.readStatus ? "已读" : "未读"
              }}</van-tag>
            </div>
            <div class="list-item__cell-value">
              {{ item.publishDt | dateformat }}
            </div>
          </div>
        </div>
      </van-list>
    </van-pull-refresh>
  </div>
</template>

<script>
import Vue from "vue";
import { Tab, Tabs, PullRefresh, List, Sticky, Grid, GridItem } from "vant";
import req from "@/request";
import dayjs from "dayjs";

Vue.use(Tab);
Vue.use(Tabs);
Vue.use(PullRefresh);
Vue.use(List);
Vue.use(Sticky);
Vue.use(Grid);
Vue.use(GridItem);
export default {
  name: "notifyLetter",
  data() {
    return {
      isLoading: false,
      loading: false,
      finished: false,
      active: 0,
      tabList: [
        {
          label: "函告通知",
          value: "",
          key: "NOTIFY"
        },
        {
          label: "业绩数据表",
          value: "",
          key: "REPORT"
        }
      ],
      list: [],
      pageInfo: {
        pageNo: 1,
        pageSize: 10
      },
      searchFilter: {
        sendStatus: "SUCCESS",
        infoStatus: "NORMAL",
        infoType: "NOTIFY",
        orderDescs: [{ col: "publish_dt", desc: true }]
      }
    };
  },
  filters: {
    dateformat(date) {
      return dayjs(date).format("YYYY-MM-DD HH:mm:ss");
    }
  },
  mounted() {
    this.fetchData();
  },
  methods: {
    onTab(index) {
      this.active = index;
      this.pageInfo.pageNo = 1;
      this.fetchData();
    },
    async onLoad() {
      this.pageInfo.pageNo++;
      this.loading = true;
      this.finished = false;
      await this.fetchData();
      this.loading = false;
      this.finished = true;
    },
    async onRefresh() {
      this.pageInfo.pageNo = 1;
      await this.fetchData();
      this.isLoading = false;
    },
    onItem(item) {
      this.$router.push({
        path: "/notifyLetterDetail",
        query: {
          id: item.id
        }
      });
    },
    async fetchData() {
      this.searchFilter.infoType = this.tabList[this.active].key;
      const { status, data } = await req.post(
        `${window.apiageway}/comprehensive/info/instance/page/business`,
        {
          ...this.pageInfo,
          ...this.searchFilter
        },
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
      }
    }
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {
      const resetRouterName = ["notifyLetterDetail"];
      if (resetRouterName.includes(from.name)) {
        vm.onRefresh();
      }
    });
  }
};
</script>

<style lang="scss" scoped>
.page {
  background-color: #f1f3f5;
  min-height: 100vh;
  ::v-deep .van-grid-item__icon {
    color: var(--primary-color);
  }
}
.list-item {
  margin: 0 12px 12px;
  background-color: #ffffff;
  padding: 10px;
  box-sizing: border-box;
  position: relative;
  .van-icon-todo-list {
    left: 4px;
  }
  &__title {
    font-size: 14px;
    font-weight: 500;
    color: #333333;
    line-height: 22.5px;
    padding-bottom: 5px;
  }
  &__cell {
    display: flex;
    line-height: 20px;
    color: #666666;
    &-label {
      width: 28%;
    }
    &-value {
      flex: 1;
      text-align: right;
    }
  }
  &__status {
    width: 80px;
    color: var(--primary-color);
    text-align: right;
  }
  &__time {
    padding-top: 8px;
  }
}
.list-item:first-child {
  margin-top: 12px;
}
</style>
