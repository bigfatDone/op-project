<template>
  <div class="page">
    <van-sticky>
      <HeaderBar>
        <span slot="title">活动申报入口</span>
      </HeaderBar>
      <van-tabs
        class="top-tab"
        v-model="activeLog"
        @click="onLogTab"
        type="card"
        color="#ff771c"
      >
        <van-tab title="我的申报记录"></van-tab>
        <van-tab title="商场申报记录"></van-tab>
      </van-tabs>
      <van-tabs v-model="activeStatus" @click="onStatusTab" color="#ff771c">
        <van-tab
          v-for="(tab, i) in statusList"
          :key="i"
          :title="tab.label"
        ></van-tab>
      </van-tabs>
      <van-search
        v-model="searchKey"
        @search="fetchData"
        @clear="fetchData"
        placeholder="请输入标题/处理人姓名关键词..."
      />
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
        :immediate-check="false"
        finished-text="没有更多了"
        @load="onLoad"
      >
        <div
          class="list-item"
          v-for="(item, index) in list"
          :key="index"
          @click="onItem(item, index)"
        >
          <div class="list-item__status">
            {{ item.currTaskStatusName }}
            <!--            {{ item.currTaskStatus }}-->
          </div>
          <div class="list-item__title">
            {{ item.title || item.processInstanceName }}
          </div>
          <div class="list-item__cell">
            <div class="list-item__cell-label">所属事业部：</div>
            <div class="list-item__cell-value">
              {{ item.belongMarketClassifyName }}
            </div>
          </div>
          <div class="list-item__cell">
            <div class="list-item__cell-label">活动类型：</div>
            <div class="list-item__cell-value">
              {{ item.activityTypeName }}
            </div>
          </div>
          <div class="list-item__cell">
            <div class="list-item__cell-label">当前处理人：</div>
            <div class="list-item__cell-value">
              {{ item.currUserName }}
            </div>
          </div>
          <div class="list-item__cell">
            <div class="list-item__cell-label">申请时间：</div>
            <div class="list-item__cell-value">
              {{ item.createDt | dateformat }}
            </div>
          </div>
        </div>
      </van-list>
    </van-pull-refresh>
  </div>
</template>

<script>
import Vue from "vue";
import { Tab, Tabs, Sticky, Search, PullRefresh, List, Toast } from "vant";
import req from "@/request";
import { dateformat } from "@/views/marketInformationFeedback/filter";
Vue.use(Tab);
Vue.use(Tabs);
Vue.use(Sticky);
Vue.use(Search);
Vue.use(PullRefresh);
Vue.use(List);
export default {
  name: "activityLogList",
  filters: {
    dateformat
  },
  data() {
    return {
      searchKey: "",
      activeLog: 0,
      activeStatus: 0,
      isLoading: false,
      loading: false,
      finished: false,
      list: [],
      pageInfo: {
        pageNo: 1,
        pageSize: 30
      },
      searchFilter: {
        currTaskStatus: ""
        // modelKeyList: ["ZJYXSYBZDLCCS"]
      },
      statusList: [
        // { label: "全部", value: "" },
        { label: "草稿中", value: "DRAFT" },
        { label: "运行中", value: "APPLYING" },
        { label: "驳回", value: "REJECT" },
        { label: "终止", value: "STOP" },
        { label: "结束", value: "END" }
      ]
    };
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
    onLogTab(index) {
      this.activeLog = index;
      this.pageInfo.pageNo = 1;
      this.fetchData();
    },
    onStatusTab(index) {
      this.activeStatus = index;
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
      let type =
        this.statusList[this.activeStatus].value ||
        item.taskType ||
        item.currTaskStatus;
      type = type.toUpperCase();
      switch (type) {
        case "TODO":
          if (item.dyfoBizId) {
            return Toast.fail("跳转失败，数据异常，请联系管理员！");
          }
          this.$router.push({
            path: "/applicationTask",
            query: {
              businessKey: item.dyfoBizId,
              id: item.id,
              taskId: item.taskId,
              flowKey: item.modelKey,
              instId: item.processInstanceId || item.workflowId
            }
          });
          break;
        case "DRAFT":
          this.$router.push({
            path: "/applicationStart",
            query: {
              fromType: "DRAFT",
              id: item.id,
              businessKey: item.dyfoBizId,
              flowKey: item.flowKey,
              extendParams: JSON.stringify({
                activity_id: item.activityId
              })
            }
          });
          break;
        case "REJECT":
        case "END":
        case "STOP":
        case "APPLYING":
          this.$router.push({
            path: "/applicationDone",
            query: {
              id: item.id,
              businessKey: item.dyfoBizId,
              flowKey: item.flowKey
            }
          });
          break;
      }
    },
    async fetchData() {
      if (this.activeLog === 1) {
        this.searchFilter.orgId = this.userInfo.attributes.orgId;
      } else {
        this.searchFilter.currUserId = this.userInfo.userId;
      }
      this.searchFilter.searchKey = this.searchKey;
      this.searchFilter.tenantId = "ASSP";
      // this.searchFilter.processStatus = this.statusList[
      //   this.activeStatus
      // ].value;
      const type = this.statusList[this.activeStatus].value;
      let _url = "/comprehensive/activityInstance/page";
      this.searchFilter.currTaskStatus = type;
      // if (["APPLYING", "REJECT", "STOP", "END"].includes(type)) {
      // _url = "/workflow/processInstance/pageFindActiveByCriteria";
      // _url = "/comprehensive/activityInstance/page";
      // this.searchFilter.status = type;
      // }
      // if (["END"].includes(type)) {
      //   _url = "/workflow/task/page/done";
      // }
      const { status, data } = await req.post(`${window.apiageway}${_url}`, {
        ...this.pageInfo,
        ...this.searchFilter
      });
      // data.data.records = data.data.records.filter(_ => !!_.title);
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
  background-color: #f5f5f5;
  min-height: 100vh;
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
    font-weight: 600;
    color: #333333;
    line-height: 22.5px;
    padding-bottom: 5px;
  }
  &__cell {
    display: flex;
    line-height: 20px;
    color: #666666;
    &-label {
      width: 80px;
    }
    &-value {
      flex: 1;
      text-align: left;
      padding-right: 10px;
    }
  }
  &__status {
    width: 80px;
    color: var(--primary-color);
    text-align: right;
    position: absolute;
    right: 15px;
    top: 45px;
  }
  &__time {
    padding-top: 8px;
  }
}
.list-item:first-child {
  margin-top: 12px;
}
::v-deep .van-divider {
  margin: 10px 0;
}
.top-tab {
  ::v-deep .van-tabs__nav--card {
    margin: 0;
    height: 45px;
    //padding: 16px 0;
  }
  ::v-deep .van-tabs__wrap {
    height: 45px;
    color: #ff771c;
  }
}
</style>
