<template>
  <div class="content">
    <div class="tab-bar">
      <HeaderBar> <span slot="title">填报记录</span> </HeaderBar>
    </div>
    <div class="list_content">
      <van-tabs
        @click="changeReportPecord"
        class="reportPecordHeight"
        v-if="isAdmit"
      >
        <van-tab
          title="我的填报记录"
          :class="{ activeHeaderStatus: reportRecordType === 0 }"
        ></van-tab>
        <van-tab
          title="商场填报记录"
          :class="{ activeHeaderStatus: reportRecordType === 1 }"
        ></van-tab>
      </van-tabs>
      <div class="reportRecordStatusList">
        <span
          class="reportPecordStatus"
          :class="{ activeStatus: currentReportStatus === item.code }"
          v-for="item in reportStatusList"
          :key="item.code"
          @click="changeReportStatus(item.code)"
        >
          {{ item.name }}
        </span>
      </div>
      <van-search
        v-model="keyWord"
        show-action
        placeholder="请输入活动名称"
        @search="onSearch"
        class="search"
        clearable
      >
        <template #action>
          <div @click="showPopup = true" class="filter">
            <van-icon name="filter-o" />
          </div>
        </template>
      </van-search>
      <van-popup
        v-model="showPopup"
        position="right"
        :style="{ height: '100%', width: '70%' }"
      >
        <div class="popupSearch">
          <reportPopup
            :popupList="classifyFlowRelation"
            @popSearch="getSearch"
            ref="reportPopupRef"
          ></reportPopup>
        </div>
      </van-popup>
      <div class="reportRecordlist">
        <van-pull-refresh
          v-model="refreshing"
          @refresh="onRefresh"
          style="padding: 0 10px"
        >
          <van-list
            v-model="loading"
            :finished="finished"
            finished-text="没有更多了"
            :immediate-check="false"
            @load="onLoad"
          >
            <agentList :list="list"></agentList>
          </van-list>
        </van-pull-refresh>
      </div>
    </div>
  </div>
</template>

<script>
import Vue from "vue";
import { mapState } from "vuex";
import { Tab, Tabs, Search, PullRefresh, List, Popup } from "vant";

Vue.use(Tab);
Vue.use(Tabs);
Vue.use(Search);
Vue.use(PullRefresh);
Vue.use(List);
Vue.use(Popup);
import agentList from "@/components/subsidy/components/agentList.vue";
import reportPopup from "@/components/subsidy/components/reportPopup.vue";
import subsidy from "@/api/subsidy.js";
export default {
  name: "reportRecord",
  components: { agentList, reportPopup },
  data() {
    return {
      reportRecordType: 0,
      keyWord: "",
      classify: "",
      reportType: "",
      flow: "",
      showPopup: false,
      refreshing: false,
      loading: false,
      finished: false,
      list: [],
      params: {
        pageBean: { page: 1, pageSize: 10, total: 0 },
        querys: []
      },
      classifyFlowRelation: [],
      reportStatusList: [
        { name: "全部", code: "" },
        { name: "草稿", code: "draft" },
        {
          name: "进行中",
          code: "running,back,backToStart,revoke,revokeToStart"
        },
        { name: "已完成", code: "end,manualend,adminmanualend" }
      ],
      currentReportStatus: ""
    };
  },
  computed: {
    isAdmit() {
      let user = JSON.parse(sessionStorage.getItem("currentUser"));
      return user.account === "admin";
    },
    isAgent() {
      let user = JSON.parse(sessionStorage.getItem("currentUser"));
      return user.attributes.departmentType === "agent";
    }
  },
  methods: {
    changeReportPecord(index) {
      this.reportRecordType = index;
      this.params.pageBean.page = 1;
      this.keyWord = "";
      this.classify = "";
      this.reportType = "";
      this.flow = "";
      this.list = [];
      if (this.$refs.reportPopupRef) this.$refs.reportPopupRef.resetSearch();
      this.currentReportStatus = "";
      this.onLoad();
    },
    changeReportStatus(code) {
      this.params.pageBean.page = 1;
      this.currentReportStatus = code;
      this.onLoad();
    },
    onSearch() {
      this.params.pageBean.page = 1;
      this.onLoad();
    },
    onRefresh() {
      this.params.pageBean.page = 1;
      this.finished = false;
      this.loading = true;
      this.refreshing = false;
      this.onLoad();
    },
    onLoad() {
      this.getReportPrcord();
    },
    getSearch(val) {
      this.showPopup = false;
      this.params.pageBean.page = 1;
      this.list = [];
      this.classify = val.classify;
      this.reportType = val.reportType;
      this.flow = val.flow;
      this.onLoad();
    },
    async getReportPrcord() {
      // value: this.$route.query.typeId
      if (this.params.pageBean.page == 1) this.list = [];
      this.params.querys = [];
      if (this.currentReportStatus) {
        const currentReportStatusList = this.currentReportStatus.split(",");
        this.params.querys.push({
          property: "inst_status",
          value: currentReportStatusList,
          operation: "IN",
          relation: "AND"
        });
      }
      if (this.keyWord) {
        this.params.querys.push({
          property: "inst_subject",
          value: this.keyWord,
          operation: "LIKE",
          relation: "AND"
        });
      }
      if (this.classify) {
        this.params.querys.push({
          property: "classify_code",
          value: this.classify,
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.reportType) {
        this.params.querys.push({
          property: "activity_type",
          value: this.reportType,
          operation: "LIKE",
          relation: "AND"
        });
      } else {
        this.params.querys.push({
          property: "activity_type",
          value: 1,
          operation: "GREAT_EQUAL",
          relation: "AND"
        });
      }
      if (this.flow) {
        this.params.querys.push({
          property: "process_key",
          value: this.flow,
          operation: "LIKE",
          relation: "AND"
        });
      }
      let res = {};
      if (this.reportRecordType === 0) {
        res = await subsidy.getMyReportPrcord(this.params);
      } else {
        const user = JSON.parse(sessionStorage.getItem("currentUser"));
        this.params.querys.push({
          property: "org_id",
          value: user.attributes.orgId,
          operation: "EQUAL",
          relation: "AND"
        });
        res = await subsidy.getMarketReportPrcord(this.params);
      }
      this.loading = false;
      const list = res.rows.map(item => {
        let buttunName = "";
        let nodeNames = item.nodeNames;
        let assigneeName = item.assigneeName;
        if (this.reportRecordType === 0) buttunName = item.buttunName;
        // 衣柜家装整改申报稽核我的待办、已办、填报记录、流程实例里的处理记录不显示审核节点名称及审核人；如果该流程在审核中则显示：审核中；已结束则显示：结束
        if (
          !["end", "draft"].includes(item.instStatus) &&
          this.isAgent &&
          ["yjjzzgjh", "yjjzzgsb"].includes(item.processKey)
        ) {
          nodeNames = "审核中";
          assigneeName = "";
        }
        return {
          title: item.instSubject,
          flowKey: item.processKey,
          flowName: item.processName,
          reportStatus: item.instStatus,
          footerLeft: item.creator,
          reportStartTime: item.createDt,
          id: item.id,
          flowId: item.processId,
          instId: item.instId,
          buttunName: buttunName,
          taskStatus: item.taskStatus,
          taskId: item.taskId,
          assigneeName: assigneeName,
          type: item.activityType,
          nodeNames: nodeNames
        };
      });
      this.list = this.list.concat(list);
      if (
        res.page == Math.ceil(res.total / res.pageSize) ||
        res.rows.length == 0
      ) {
        //数据全部加载完成
        this.finished = true;
      } else {
        this.finished = false;
        this.params.pageBean.page += 1;
      }
      this.loading = false;
    }
  },
  async mounted() {
    this.classifyFlowRelation = await this.$store.dispatch(
      "oftenFlow/getClassifyFlowRelation"
    );
    this.onLoad();
  }
};
</script>

<style scoped>
.content {
  height: 100%;
  overflow: hidden;
}
.tab-bar {
  height: 46px;
}
.list_content {
  height: calc(100% - 46px);
  overflow: scroll;
}
.reportPecordHeight {
  border-bottom: 1px solid #eee;
}
.reportRecordlist {
  height: calc(100% - 111px);
  overflow: auto;
}
.search .van-search__content {
  border: 1px solid #d7d7d7;
  border-radius: 5px;
  background: white;
}
.filter {
  border: 1px solid #d7d7d7;
  height: 34px;
  line-height: 34px;
  width: 35px;
  border-radius: 5px;
  text-align: center;
  font-size: 24px;
}
.filter .van-icon {
  line-height: 34px;
  color: #f59a23;
}
.reportRecordStatusList {
  padding: 16px 12px 10px 12px;
}
.reportPecordStatus {
  display: inline-block;
  width: 5em;
  text-align: center;
  padding: 5px 0px;
  color: #333;
  border-radius: 2px;
  border: 1px solid #d7d7d7;
  margin-right: 10px;
}
.activeStatus {
  color: rgb(253, 138, 44);
  border-color: rgb(253, 138, 44);
}
.list_content >>> .van-tabs__line {
  background-color: rgb(253, 138, 44);
  width: 7em;
  border-radius: 2px;
}
.list_content >>> .van-tab--active {
  color: rgb(253, 138, 44);
}
</style>
