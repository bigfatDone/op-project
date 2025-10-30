<template>
  <div class="page">
    <van-sticky>
      <HeaderBar>
        <span slot="title">活动申报中心</span>
      </HeaderBar>
      <van-grid :column-num="2" icon-size="32px" clickable>
        <van-grid-item
          icon="records"
          text="活动申报入口"
          @click="$router.push('/feedbackActivityList')"
        />
        <van-grid-item
          icon="todo-list-o"
          text="活动申报记录"
          @click="$router.push('/feedbackActivityLogList')"
        />
      </van-grid>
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
        style="min-height: calc(100vh - 144px)"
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
          <van-icon
            name="todo-list"
            size="18px"
            color="#FF7F26"
            style="position: absolute"
          />
          <div class="list-item__title">
            {{ item.processInstanceName }}
          </div>
          <div class="list-item__cell">
            <div class="list-item__cell-label">到达时间：</div>
            <div class="list-item__cell-value">
              {{ item.taskCreateTime | dateformat }}
            </div>
          </div>
          <div class="list-item__cell">
            <div class="list-item__cell-label">当前节点：</div>
            <div class="list-item__cell-value">
              {{ item.name || item.taskName }}
            </div>
          </div>
          <div class="list-item__cell">
            <div class="list-item__cell-label">申请时间：</div>
            <div class="list-item__cell-value">
              {{ item.flowStartTime | dateformat }}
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
  name: "list",
  data() {
    return {
      isLoading: false,
      loading: false,
      finished: false,
      list: [],
      pageInfo: {
        pageNo: 1,
        pageSize: 10
      },
      active: 0,
      tabList: [
        {
          label: "待办",
          value: "",
          key: "todo"
        },
        {
          label: "已办",
          value: "",
          key: "done"
        },
        {
          label: "待阅",
          value: "",
          key: "toRead"
        },
        {
          label: "已阅",
          value: "",
          key: "alreadyRead"
        }
      ],
      searchFilter: {
        tenantId: "ASSP",
        category: "yigui_shop_activity",
        orderDescs: [{ col: "TASK_CREATE_TIME_", desc: true }]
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
        REPLIED: "已回复",
        BE_EVALUATED: "待评价",
        CANCELED: "已取消",
        FINISHED: "已完结"
      };
      return _orderStatus[key];
    }
  },
  mounted() {
    this.fetchData();
  },
  computed: {
    userInfo() {
      let userInfo = {};
      if (sessionStorage.getItem("currentUser")) {
        userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
      }
      return userInfo;
    }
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
    // 若状态=未回复/已回复/待评价，点击卡片进入的是【售服单处理】页；若状态非以上，点击卡s片进入的是【售服单查看】页
    onItem(item) {
      switch (this.tabList[this.active].key) {
        case "todo":
          this.$router.push({
            path: "/applicationTask",
            query: {
              businessKey: item.businessKey,
              taskId: item.taskId,
              flowKey: item.modelKey,
              instId: item.processInstanceId
            }
          });
          break;
        case "done":
        case "toRead":
        case "alreadyRead":
          this.$router.push({
            path: "/applicationDone",
            query: {
              instId: item.processInstanceId,
              taskId: item.taskId,
              flowKey: item.modelKey,
              businessKey: item.businessKey
            }
          });
          break;
      }
    },
    async fetchData() {
      if (["todo", "done"].includes(this.tabList[this.active].key)) {
        this.searchFilter.userId = this.userInfo.userId;
      } else {
        this.searchFilter.handleUserId = this.userInfo.userId;
      }
      const { status, data } = await req.post(
        `${window.apiageway}/workflow/task/page/${
          this.tabList[this.active].key
        }`,
        {
          ...this.pageInfo,
          ...this.searchFilter
        }
      );
      if (status) {
        if (this.pageInfo.pageNo === 1) {
          this.list = data.data.records;
        } else {
          this.list.push(...data.data.records);
        }
      }
    }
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
  padding: 10px 10px 10px 30px;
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
      padding-right: 10px;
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
