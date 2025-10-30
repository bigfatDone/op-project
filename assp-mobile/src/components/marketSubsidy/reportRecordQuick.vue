<template>
  <div class="content">
    <div class="tab-bar">
      <HeaderBar :go-back="handleBack"> <span slot="title">填报记录</span> </HeaderBar>
    </div>
    <div class="list_content">
      <van-tabs @click="changeReportPecord" class="reportPecordHeight">
        <van-tab
          title="我的填报记录"
          :class="{ activeHeaderStatus: reportRecordType === 0 }"
        ></van-tab>
        <van-tab
          title="补贴调整记录"
          :class="{ activeHeaderStatus: reportRecordType === 1 }"
          v-if="isAdmit"
        ></van-tab>
        <van-tab
          title="商场填报记录"
          :class="{ activeHeaderStatus: reportRecordType === 2 }"
          v-if="isAdmit"
        ></van-tab>
        <van-tab
          title="集团填报记录"
          :class="{ activeHeaderStatus: reportRecordType === 3 }"
          v-if="isAdmit"
        ></van-tab>
      </van-tabs>
      <div class="reportRecordStatusList">
        <div>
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
        <span @click="showPopup = true" class="reportPecordStatus filter">
          <van-icon name="filter-o" />
        </span>
      </div>
      <van-popup
        v-model="showPopup"
        position="right"
        get-container=".content"
        :style="{ height: '100%', width: '30%' }"
      >
        <div class="popupSearch">
          <marketReportPopup
            :popupList="classifyFlowRelation"
            :isHideType="isHideType"
            :isMaterial="true"
            :reportRecordType="reportRecordType"
            @popSearch="getSearch"
            ref="reportPopupRef"
          ></marketReportPopup>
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
            <agentList
              :list="list"
              :type="currentReportStatus"
              :reportRecordType="reportRecordType"
              :onRefresh="onRefresh"
            ></agentList>
          </van-list>
        </van-pull-refresh>
      </div>
    </div>
  </div>
</template>

<script>
import agentList from "./components/agentList.vue";
import marketReportPopup from "@/components/marketSubsidy/components/marketReportPopup.vue";
import marketSubsidy from "@/api/marketSubsidy.js";
import { getFlowCenterParams } from "@/helper";
import { ALL_FLOW_STATUS, BPM_STATUS, BUSINESS_TYPE } from "@/helper/constant";
export default {
  name: "reportRecord",
  components: { agentList, marketReportPopup },
  data() {
    return {
      reportRecordType: 0,
      classify: "",
      reportType: "",
      year: "",
      showPopup: false,
      refreshing: false,
      loading: false,
      finished: false,
      list: [],
      params: {
        querys: []
      },
      pageParams: {
        pageSize: 20,
        pageNo: 1,
        total: 0
      },
      classifyFlowRelation: [],
      currentReportStatus: "",
      isHideType: false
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
    },
    reportStatusList({ reportRecordType }) {
      let _statusList;
      if (reportRecordType === 2 || reportRecordType === 3) {
        _statusList = [
          { name: "全部", code: "" },
          {
            name: "进行中",
            code: "APPLYING,REJECT,ERROR"
          },
          { name: "已完成", code: "END" }
        ];
      } else {
        _statusList = [
          { name: "全部", code: "" },
          {
            name: "进行中",
            code: "running"
          },
          { name: "已完成", code: "end" }
        ];
      }
      if (reportRecordType === 0) {
        _statusList.push({ name: "草稿", code: "draft" });
      }
      return _statusList;
    }
  },
  methods: {
    handleBack() {
      console.log()
    },
    changeReportPecord(index) {
      this.reportRecordType = index;
      this.pageParams.pageNo = 1;
      this.classify = "";
      this.reportType = "";
      this.year = "";
      this.list = [];
      this.isHideType = index == 1 || index == 3;
      if (this.$refs.reportPopupRef) this.$refs.reportPopupRef.resetSearch();
      this.currentReportStatus = "";
      this.onLoad();
    },
    changeReportStatus(code) {
      this.pageParams.pageNo = 1;
      this.currentReportStatus = code;
      this.onLoad();
    },
    onRefresh() {
      this.pageParams.pageNo = 1;
      this.finished = false;
      this.loading = true;
      this.refreshing = false;
      this.onLoad();
    },
    onLoad() {
      // 集团填报记录
      if (this.reportRecordType === 3) {
        this.getGroupPrcord();
      } else {
        this.getSubsidyFillList();
      }
    },
    getSearch(val) {
      this.pageParams.pageNo = 1;
      this.showPopup = false;
      this.pageParams.pageNo = 1;
      this.list = [];
      this.classify = val.classify;
      this.reportType = val.reportType;
      this.year = String(val.year);
      this.onLoad();
    },
    async getSubsidyFillList() {
      if (this.pageParams.pageNo == 1) this.list = [];
      this.loading = true;
      const params = {
        pageBean: {
          page: this.pageParams.pageNo,
          pageSize: this.pageParams.pageSize
        },
        flowStatus: this.currentReportStatus
      };
      if (this.classify) {
        // 事业部
        params.classifyCode = this.classify;
      }
      if (this.isHideType) {
        this.reportType = 13;
      }
      if (this.reportType) {
        // 补贴类型
        // Object.keys(BUSINESS_TYPE).forEach(item => {
        //   if (item == this.reportType)
        // });
        // params.subsidiesType = BUSINESS_TYPE[Number(this.reportType)];
        params.subsidiesTypeCode = Number(this.reportType);
      }
      if (this.year) {
        // 年份
        params.year = this.year;
      }
      const user = JSON.parse(sessionStorage.getItem("currentUser"));
      if (this.reportRecordType === 2 || this.reportRecordType === 1) {
        // 经销商填报 补贴调整记录
        params.orgId = user.attributes.orgId;
      } else {
        // 我的填报
        params.starterUserId = user.id;
      }
      let res = {};
      res = await marketSubsidy.getSubsidyFillList(params);
      this.loading = false;
      const list = res.data.rows;
      this.list = this.list.concat(list);
      if (res.data.page == res.data.total || !res.data.rows.length) {
        //数据全部加载完成
        this.finished = true;
      } else {
        this.finished = false;
        this.pageParams.pageNo += 1;
      }
    },
    async getGroupPrcord() {
      if (this.pageParams.pageNo == 1) this.list = [];
      this.loading = true;
      const user = JSON.parse(sessionStorage.getItem("currentUser"));
      let searchParams = {
        business_type_code: "11"
      };
      let generalSearch = {};
      let generalBizSearch = {
        org_code: user.attributes.departmentNo
      };
      const params = {
        processInstanceParam: {
          tenantId: {
            value: ["ASSP"],
            queryType: "IN"
          }
        },
        formTableParam: [],
        pageSize: this.pageParams.pageSize,
        pageNo: this.pageParams.pageNo
      };
      if (this.currentReportStatus) {
        // 实例状态
        const currentReportStatusList = this.currentReportStatus.split(",");
        params.processInstanceParam.status = {
          value: currentReportStatusList,
          queryType: "EQ"
        };
      }
      if (this.classify) {
        // 事业部
        searchParams.belong_classify_type = this.classify;
      }
      if (this.year) {
        // 年份
        searchParams.business_year = this.year;
      }
      params.formTableParam = [
        getFlowCenterParams("dyfo_ad_subsidy_assp_ba", searchParams),
        getFlowCenterParams("dyfo_general_subsidy_ba", generalSearch),
        getFlowCenterParams(
          "dyfo_general_subsidy_apply_info_biz",
          generalBizSearch
        )
      ];
      let res = {};
      res = await marketSubsidy.pageFindActiveByESAndAuth(params);
      const list = res.data.records.map(item => {
        item.statusName = ALL_FLOW_STATUS[item.status];
        if (item && item.dyfo_subsidy_bpm && item.dyfo_subsidy_bpm.bpmStatus) {
          item.dyfo_subsidy_bpm["bpmStatusName"] =
            BPM_STATUS[item.dyfo_subsidy_bpm.bpmStatus];
        }
        item.dyfo_general_subsidy_apply_info_biz.bu_tie_fen_lei = this.filterName(
          item.dyfo_general_subsidy_ba.bu_tie_fen_lei,
          item.dyfo_general_subsidy_ba.bu_tie_fen_lei_code,
          item.dyfo_general_subsidy_apply_info_biz.bu_tie_fen_lei
        );
        item.dyfo_general_subsidy_apply_info_biz.bu_tie_xiang_mu = this.filterName(
          item.dyfo_general_subsidy_ba.bu_tie_xiang_mu,
          item.dyfo_general_subsidy_ba.bu_tie_xiang_mu_code,
          item.dyfo_general_subsidy_apply_info_biz.bu_tie_xiang_mu
        );
        return {
          businessTypeName: item.dyfo_ad_subsidy_assp_ba
            ? item.dyfo_ad_subsidy_assp_ba.business_type
            : "", // 补贴类型
          processName: item.processDefinitionName,
          instStatus:
            item.status == "END"
              ? "end"
              : item.status == "STOP"
              ? "manualend"
              : item.status, // 实例状态
          instCreater: item.starterUserName,
          instCreateTime: item.startTime,
          instSubject: item.name,
          processKey: item.modelKey,
          nodeId: item.groupNodeId,
          instId: item.id,
          bpmOrderStatus: item.bpmOrderStatus,
          processId: item.groupTaskId,
          origin: item,
          isGroup: true
        };
      });
      this.list = this.list.concat(list);
      if (res.data.pages == res.data.current || !res.data.records.length) {
        //数据全部加载完成
        this.finished = true;
      } else {
        this.finished = false;
        this.pageParams.pageNo += 1;
      }
      this.loading = false;
    },
    filterName(labelString, valueString, key) {
      let name = key;
      let labelList = labelString.split(",");
      let valueList = valueString.split(",");
      valueList.forEach((item, index) => {
        if (item == key) {
          name = labelList[index];
        }
      });
      return name;
    }
  },
  async mounted() {
    this.onLoad();
    this.classifyFlowRelation = await this.$store.dispatch(
      "oftenFlow/getMarketClassifyFlowRelation",
      {
        type: 1
      }
    );
  }
};
</script>

<style scoped>
.content {
  max-width: 600px;
  margin: 0 auto;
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
.filter .van-icon {
  color: #f59a23;
  font-size: 16px;
  font-weight: bold;
}
.reportRecordStatusList {
  display: flex;
  justify-content: space-between;
  padding: 16px 12px 10px 12px;
}
.reportPecordStatus {
  display: inline-block;
  text-align: center;
  padding: 5px 18px;
  color: #333;
  border-radius: 2px;
  border: 1px solid #d7d7d7;
  margin-right: 10px;
}
.filter {
  padding: 5px 10px;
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
