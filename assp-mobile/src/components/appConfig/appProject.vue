<template>
  <div class="projectList">
    <HeaderBar><span slot="title">我的项目</span></HeaderBar>
    <div class="searchBox">
      <Search
        class="search"
        @getSearchModel="getSearchModel"
        @getSearchData="getSearchData"
        placeholder="请输入项目关键字进行搜索"
      ></Search>
      <div
        v-if="$route.name !== 'appOverdueingProject'"
        class="projectFlowSelect"
        @click="showProjectFlowSheet = true"
      >
        <span class="projectFlowName">{{
          projectFlowMap[params.flowType]
        }}</span
        ><van-icon name="arrow-down" />
      </div>
      <div
        v-if="$route.name !== 'appOverdueingProject'"
        class="projectStatusSelect"
        @click="showProjectStatusSheet = true"
      >
        <span class="projectStatusName">{{
          projectStatusMap[params.status]
        }}</span
        ><van-icon name="arrow-down" />
      </div>
      <van-action-sheet
        v-model="showProjectFlowSheet"
        :actions="projectFlowActions"
        @select="projectFlowSelect"
      />
      <van-action-sheet
        v-model="showProjectStatusSheet"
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
        <div class="list" v-if="projectList.length">
          <div
            class="item"
            v-for="(item, index) in projectList"
            :key="index"
            @click="toProjectDetail(item)"
          >
            <div class="title op-2nowrap">{{ item.title }}</div>
            <div class="jiazhi">
              <span>所属事业线:</span>
              <span>{{ item.belongMarketClassifyName }}</span>
            </div>
            <div class="jiazhi">
              <span>商场组织编码:</span>
              <span>{{ item.orgNo }}</span>
            </div>
            <div class="jiazhi">
              <span>项目状态:</span>
              <span>{{ projectStatusMap[item.status] }}</span>
            </div>
            <div class="jiazhi">
              <span>当前进度:</span>
              <span>{{ item.currentProgress }}</span>
            </div>
            <div class="jiazhi">
              <span>当前责任人:</span>
              <span>{{ item.currentOwner }}</span>
            </div>
            <div class="jiazhi">
              <span>项目总时长:</span>
              <span>{{ item.time1 }}</span>
            </div>
            <div class="jiazhi">
              <span>当前总时长:</span>
              <span>{{ item.time2 }}</span>
            </div>
            <div class="jiazhi">
              <span>累计调整值: </span>
              <span class="overDate" v-if="item.time3 && item.time3 > 0"
                >+{{ item.time3 }}</span
              >
              <span class="lessDate" v-else>{{ item.time3 }}</span>
            </div>
            <div class="jiazhi">
              <span>当前总时差:</span>
              <span
                class="overDate"
                v-if="item.timeDiffer && item.timeDiffer > 0"
                >+{{ item.timeDiffer }}</span
              >
              <span class="lessDate" v-else>{{ item.timeDiffer }}</span>
            </div>
            <div class="jiazhi">
              <span>按模型当前是否超期:</span>
              <span v-if="item.postpone" class="overDate">是</span>
              <span v-else class="lessDate">否</span>
            </div>
            <div class="jiazhi">
              <span>项目创建时间:</span>
              <span>{{ item.createDt }}</span>
            </div>
            <div class="jiazhi">
              <span>项目应完成时间:</span>
              <span>{{ item.planTime }}</span>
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
  name: "projectList",
  components: {
    PullDownUpScroll,
    Search
  },
  data() {
    return {
      ssms: req.getContext().ssms,
      ossPath: window.context.oss,
      showProjectFlowSheet: false,
      projectFlowActions: [
        { name: "全部项目流", code: "ALL" },
        { name: "主流", code: "MAINSTREAM" },
        { name: "支流", code: "TRIBUTARY" }
      ],
      projectFlowMap: {
        ALL: "全部项目流",
        MAINSTREAM: "主流",
        TRIBUTARY: "支流"
      },
      showProjectStatusSheet: false,
      projectStatusActions: [
        { name: "全部项目", code: "" },
        { name: "进行中", code: "RUNNING" },
        { name: "暂停", code: "PAUSE" },
        { name: "终止", code: "TERMINATED" },
        { name: "完结", code: "ENDED" }
      ],
      projectStatusMap: {
        "": "全部项目",
        RUNNING: "进行中",
        PAUSE: "暂停",
        TERMINATED: "终止",
        ENDED: "完结"
      },
      refreshStatus: "none",
      loadStatus: "none",
      params: {
        pageNo: 1,
        pageSize: 10,
        searchKeyWord: "",
        flowType: "ALL",
        status: "",
        userId: "",
        postpone: ""
      },
      projectList: []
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
    projectFlowSelect(item) {
      this.params.flowType = item.code;
      this.showProjectFlowSheet = false;
      this.params.pageNo = 1;
      this.initData();
    },
    projectStatusSelect(item) {
      this.params.status = item.code;
      this.showProjectStatusSheet = false;
      this.params.pageNo = 1;
      this.initData();
    },
    getSearchModel(val) {
      this.params.searchKeyWord = val;
    },
    getSearchData() {
      this.initData();
    },
    toProjectDetail(item) {
      this.$router.push({
        name: "appProjectDetailView",
        params: {
          id: item.projectTemplateId,
          name: item.title,
          instId: item.id,
          orgId: item.orgId
        }
      });
    },
    initData() {
      this.params.pageNo = 1;
      this.params.userId = this.userInfo.userId;
      if (this.$route.name === "appOverdueProject") {
        this.params.postpone = 1;
        this.params.flowType = "MAINSTREAM";
      }
      if (this.$route.name === "appOverdueingProject") {
        this.params.postpone = 1;
        this.params.status = "RUNNING";
        this.params.flowType = "MAINSTREAM";
      }
      // 商场账户的多传个orgNo
      if (this.userInfo.attributes.departmentType === "agent") {
        this.params.orgNo = this.userInfo.attributes.departmentNo;
        delete this.params.userId;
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
        const ajaxParams = Object.assign({}, this.params);
        if (!ajaxParams.status) {
          delete ajaxParams.status;
        }
        if (!ajaxParams.flowType) {
          delete ajaxParams.flowType;
        } else if (ajaxParams.flowType == "TRIBUTARY") {
          ajaxParams.trStatusList = ["PROCESSING", "COMPLETED", "TERMINATED", "PAUSE"];
        }
        req
          .post(this.ssms + "/projectInstance/pageFindByCriteria", ajaxParams)
          .then(response => {
            const result = response.data;
            if (result.status) {
              result.data.records.forEach(item => {
                if (item.flowCOList && item.flowCOList.length) {
                  item.currentOwner = item.flowCOList[0].currentOwner;
                  item.currentProgress = item.flowCOList[0].currentProgress;
                }
              });
              if (this.params.pageNo === 1) {
                this.projectList = result.data.records;
              } else {
                this.projectList = this.projectList.concat(result.data.records);
              }
              this.$toast.clear();
              this.$nextTick(() => {
                this.refreshStatus = "success";
                if (result.data.total == this.projectList.length) {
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
.projectList {
  color: #333;
  .searchBox {
    display: flex;
    background-color: #fff;
    .projectFlowSelect,
    .projectStatusSelect {
      display: flex;
      align-items: center;
      text-align: center;
      padding-right: 16px;
      .projectFlowName,
      .projectStatusName {
        font-size: 12px;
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
    height: calc(100vh - 46px - 52px - 12px);
    overflow-x: hidden;
    overflow-y: scroll;
    padding: 12px 12px 0 12px;
    border-radius: 6px;
    background-color: #f5f5f5;
    .list {
      .item {
        background-color: #fff;
        padding: 10px;
        border-radius: 8px;
        margin-bottom: 8px;
        line-height: 2;
        .title {
          color: #333;
          font-size: 17px;
          font-weight: 600;
          line-height: 1.3;
        }
        .jiazhi {
          display: flex;
          justify-content: space-between;
        }
        .overDate {
          color: #d9001b;
        }
        .lessDate {
          color: #009900;
        }
        .blueColor {
          color: #09f;
        }
      }
      .item:last-child {
        border: unset;
      }
    }
  }
}
</style>
