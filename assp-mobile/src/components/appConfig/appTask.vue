<template>
  <div class="taskList">
    <HeaderBar><span slot="title">我的任务</span></HeaderBar>
    <div class="searchBox">
      <div
        v-if="$route.name !== 'appOverdueTask'"
        class="statusSelect"
        @click="showStatusSheet = true"
      >
        <span class="statusName">{{ statusMap[params.taskStatus] }}</span
        ><van-icon name="arrow-down" />
      </div>
      <div
        v-if="$route.name !== 'appOverdueTask'"
        class="statusSelect"
        @click="showOverdueSheet = true"
      >
        <span class="statusName">{{ overdueMap[params.overdue] }}</span
        ><van-icon name="arrow-down" />
      </div>
      <div
        v-if="$route.name !== 'appOverdueTask'"
        class="statusSelect"
        @click="showInstanceStatusSheet = true"
      >
        <span class="statusName">{{
          projectStatus[params.instanceStatusList]
        }}</span
        ><van-icon name="arrow-down" />
      </div>
      <Search
        class="search"
        @getSearchModel="getSearchModel"
        @getSearchData="getSearchData"
        placeholder="请输入任务关键字进行搜索"
      ></Search>
      <van-action-sheet
        v-model="showStatusSheet"
        :actions="statusActions"
        @select="statusSelect"
      />
      <van-action-sheet
        v-model="showOverdueSheet"
        :actions="overdueActions"
        @select="overdueSelect"
      />
      <van-action-sheet
        v-model="showInstanceStatusSheet"
        :actions="projectStatusActions"
        @select="projectStatusSelect"
      />
    </div>
    <div class="scrollList">
      <PullDownUpScroll
        ref="pullDownUpScroll"
        class="pullDownlist"
        :load-status="loadStatus"
        :refresh-status="refreshStatus"
        @refresh="onRefresh"
        @load="onInfinite"
        loadFinishedText="没有更多数据..."
      >
        <div class="list" v-if="taskList.length">
          <div
            class="item"
            v-for="(item, index) in taskList"
            :key="index"
            @click="toTaskDetail(item)"
          >
            <div class="titleBox">
              <div class="title op-2nowrap">{{ item.instanceTitle }}</div>
              <div class="overdueDays" v-if="item.overdue">
                逾期{{ item.overdueDays }}天
              </div>
              <div class="remainingDays" v-else>
                剩余{{ item.remainingDays }}天
              </div>
            </div>
            <div>任务名称：{{ item.name }}</div>
            <div>任务状态：{{ item.status }}</div>
            <div>
              已花费：<span class="alreadySpentDays">{{
                item.actualSpendDays
              }}</span
              >天
            </div>
            <div>预计完成时间：{{ item.finishDt }}</div>
            <div v-if="item.status === '已处理'">
              实际完成时间：{{ item.actualFinishDt }}
            </div>
          </div>
        </div>
      </PullDownUpScroll>
    </div>
  </div>
</template>

<script>
import req from "@/request.js";
import PullDownUpScroll from "@/components/betterScrollCom/PullDownUpScroll";
import Search from "../assp/dj/components/search.vue";
import { imgError } from "@/mixins/imgError.js";
import Vue from "vue";
import { ActionSheet } from "vant";
Vue.use(ActionSheet);
export default {
  mixins: [imgError],
  name: "taskList",
  components: {
    PullDownUpScroll,
    Search
  },
  data() {
    return {
      ssms: req.getContext().ssms,
      ossPath: window.context.oss,
      showStatusSheet: false,
      showInstanceStatusSheet: false,
      statusActions: [
        { name: "全部", code: "TO_DO,COMPLETED" },
        { name: "未处理", code: "TO_DO" },
        { name: "已处理", code: "COMPLETED" }
      ],
      statusMap: {
        "TO_DO,COMPLETED": "全部",
        TO_DO: "未处理",
        COMPLETED: "已处理"
      },
      showOverdueSheet: false,
      overdueActions: [
        { name: "全部", code: "" },
        { name: "是", code: 1 },
        { name: "否", code: 0 }
      ],
      overdueMap: {
        "": "全部",
        1: "是",
        0: "否"
      },
      projectStatus: {
        "": "全部",
        RUNNING: "进行中",
        PAUSE: "暂停",
        TERMINATED: "终止",
        ENDED: "完结"
      },
      projectStatusActions: [
        { name: "全部", code: "" },
        { name: "进行中", code: "RUNNING" },
        { name: "暂停", code: "PAUSE" },
        { name: "终止", code: "TERMINATED" },
        { name: "完结", code: "ENDED" }
      ],
      refreshStatus: "none",
      loadStatus: "none",
      params: {
        pageNo: 1,
        pageSize: 10,
        searchKeyWord: "",
        taskStatus: "TO_DO",
        instanceStatusList: "",
        userId: "",
        overdue: ""
      },
      taskList: []
    };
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
  mounted() {
    this.initData();
  },
  methods: {
    statusSelect(item) {
      this.params.taskStatus = item.code;
      this.showStatusSheet = false;
      this.params.pageNo = 1;
      this.initData();
    },
    overdueSelect(item) {
      this.params.overdue = item.code;
      this.showOverdueSheet = false;
      this.params.pageNo = 1;
      this.initData();
    },
    projectStatusSelect(item) {
      this.params.instanceStatusList = item.code;
      this.showInstanceStatusSheet = false;
      this.params.pageNo = 1;
      this.initData();
    },
    getSearchModel(val) {
      this.params.searchKeyWord = val;
    },
    getSearchData() {
      this.initData();
    },
    toTaskDetail(item) {
      let routerName = "appTaskDetailView";
      let option1 = item.status === "未处理";
      let option3 =
        (item.projectFlowType === "MAINSTREAM" &&
          !["PAUSE", "TERMINATED"].includes(item.instanceStatus)) ||
        (item.projectFlowType === "TRIBUTARY" &&
          !["TERMINATED"].includes(item.flowStatus) &&
          !["PAUSE", "TERMINATED"].includes(item.instanceStatus));
      if (option1 && option3) {
        routerName = "appTaskDetailHandle";
      }
      let dataId = item.projectInstanceId;
      if (item.projectFlowType === "TRIBUTARY") {
        dataId = item.projectFlowId;
      }
      this.$router.push({
        name: routerName,
        params: {
          id: item.id,
          dataId: dataId
        }
      });
    },
    initData() {
      this.params.pageNo = 1;
      this.params.userId = this.userInfo.userId;
      this.params.instanceStatusList = "RUNNING";
      if (this.$route.name === "appOverdueTask") {
        this.params.overdue = 1;
        this.params.tributaryTerminated = 1;
      }
      this.loadStatus = "loading";
      this.refreshStatus = "refreshing";
      this.onLoad();
    },
    onRefresh() {
      this.initData();
    },
    onInfinite() {
      this.params.pageNo += 1;
      this.loadStatus = "loading";
      this.onLoad();
    },
    onLoad() {
      return new Promise((resolve, reject) => {
        this.$toast.loading({
          duration: 0,
          message: "加载中",
          forbidClick: true
        });
        let ajaxParams = JSON.parse(JSON.stringify(this.params));
        ajaxParams.instanceStatusList = this.params.instanceStatusList
          ? [this.params.instanceStatusList]
          : [];
        ajaxParams.taskStatus = this.params.taskStatus.split(",");
        req
          .post(this.ssms + "/projectTask/queryProjectTask", ajaxParams)
          .then(response => {
            const result = response.data;
            if (result.status) {
              if (this.params.pageNo === 1) {
                this.taskList = result.data.records;
              } else {
                this.taskList = this.taskList.concat(result.data.records);
              }
              this.$toast.clear();
              this.$nextTick(() => {
                this.refreshStatus = "success";
                if (result.data.total == this.taskList.length) {
                  this.loadStatus = "finished";
                } else {
                  this.loadStatus = "success";
                }
              });
              resolve(true);
            } else {
              this.$toast.clear();
              this.$toast(result.message);
              reject(false);
            }
          });
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.taskList {
  color: #333;
  .searchBox {
    display: flex;
    background-color: #fff;
    .statusSelect {
      display: flex;
      align-items: center;
      text-align: center;
      padding-left: 16px;
      .statusName {
        padding-right: 5px;
        font-size: 14px;
      }
    }
    .search {
      flex: 1;
      padding: 9px 12px 9px 12px;
    }
    .van-search {
      background-color: #efefef;
      padding: unset;
      border-radius: 0 5px 5px 0;
    }
    .van-search__content {
      border-radius: 0 5px 5px 0;
      padding: unset;
    }
    .van-field {
      background-color: #efefef;
      padding-left: 10px;
      border-radius: 5px 0 0 5px;
    }
  }
  .scrollList {
    height: calc(100vh - 46px - 52px - 10px);
    overflow-x: hidden;
    overflow-y: scroll;
    padding: 10px 12px 0 12px;
    border-radius: 6px;
    background-color: #f5f5f5;
    .list {
      .item {
        background-color: #fff;
        padding: 10px 0 10px 10px;
        border-radius: 8px;
        margin-bottom: 8px;
        line-height: 2;
        .titleBox {
          display: flex;
          .title {
            flex: 1;
            color: #333;
            font-size: 17px;
            font-weight: 600;
            line-height: 1.3;
          }
          .overdueDays {
            padding: 0 5px;
            font-size: 12px;
            color: #d9001b;
            background: linear-gradient(
              90deg,
              #ffffff 0%,
              #d8e790 33%,
              #a6bd36 100%
            );
            height: min-content;
          }
          .remainingDays {
            padding: 0 5px;
            font-size: 12px;
            color: #f59a23;
            background: linear-gradient(
              90deg,
              #ffffff 0%,
              #d8e790 33%,
              #a6bd36 100%
            );
            height: min-content;
          }
        }
      }
      .item:last-child {
        border: unset;
      }
    }
  }
}
</style>
