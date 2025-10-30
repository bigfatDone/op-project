<template>
  <div class="content">
    <div class="tab-bar">
      <HeaderBar> <span slot="title">经销商退出管理</span> </HeaderBar>
    </div>
    <div class="list_content">
      <van-tabs @click="changeReportPecord" class="reportPecordHeight">
        <van-tab
          title="我的申请记录"
          :class="{ activeHeaderStatus: reportRecordType === 0 }"
        ></van-tab>
        <van-tab
          title="商城申请记录"
          :class="{ activeHeaderStatus: reportRecordType === 1 }"
          v-if="isAdmit"
        ></van-tab>
      </van-tabs>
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
            <ul class="list">
              <li
                v-for="(item, index) in list"
                :key="index"
                @click="toDetail(item)"
              >
                <div class="Card">
                  <div class="cardTitle">{{ item.name }}</div>
                  <div>
                    <span class="cardLeft">流程名称：</span>
                    <span class="color333">{{
                      item.processDefinitionName
                    }}</span>
                  </div>
                  <div class="currentNode">
                    <span class="cardLeft">状态：</span>
                    <span class="color333">{{
                      flowStatus[item.status] || "--"
                    }}</span>
                  </div>
                  <div>
                    <span class="cardLeft">申请人：</span>
                    <span class="color333"
                      >{{ item.starterUserName }}&nbsp;&nbsp;{{
                        dayjs(item.startTime).format("YYYY-MM-DD HH:mm:ss")
                      }}</span
                    >
                  </div>
                </div>
              </li>
            </ul>
          </van-list>
        </van-pull-refresh>
      </div>
    </div>
  </div>
</template>

<script>
import flowCenter from "@/api/flowCenter";
import { getFlowCenterParams } from "@/helper";
import { FLOW_CENTER_STATUS } from "@/helper/constant";
import dayjs from "dayjs";
import CurrentUser from "@/currentUser.js";
export default {
  name: "reportRecord",
  data() {
    return {
      dayjs,
      reportRecordType: 0,
      flowStatus: FLOW_CENTER_STATUS,
      refreshing: false,
      loading: false,
      finished: false,
      list: [],
      pageParams: {
        pageSize: 20,
        pageNo: 1,
        total: 0
      }
    };
  },
  computed: {
    isAdmit() {
      return CurrentUser.isAgent();
    }
  },
  methods: {
    changeReportPecord(index) {
      this.reportRecordType = index;
      this.pageParams.pageNo = 1;
      this.list = [];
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
      this.getSubsidyFillList();
    },
    async getSubsidyFillList() {
      if (this.pageParams.pageNo == 1) this.list = [];
      this.loading = true;
      const user = JSON.parse(sessionStorage.getItem("currentUser"));
      const formParams = { eq: {}, like: {}, in: {} };
      const processInstanceParam = {};
      if (this.reportRecordType === 1) {
        formParams.eq.mall_id = user.attributes.orgId;
      } else {
        processInstanceParam.starterUserId = {
          value: [user.id],
          queryType: "EQ"
        };
      }
      processInstanceParam.modelKey = {
        value: ["_TCLC_"],
        queryType: "LIKE"
      };
      let tableName = "dyfo_market_rights_base";
      const params = {
        rolePlatformType: "ASSP",
        processInstanceParam,
        formTableParam: [getFlowCenterParams(tableName, formParams)],
        pageNo: this.pageParams.pageNo,
        pageSize: this.pageParams.pageSize
      };
      const res = await flowCenter.getFlowInstListByEs(params);
      this.loading = false;
      if (res.status) {
        const list = res.data.records;
        this.list = this.list.concat(list);
        if (!res.data.records.length || res.data.records.length < 20) {
          //数据全部加载完成
          this.finished = true;
        } else {
          this.finished = false;
          this.pageParams.pageNo += 1;
        }
      }
    },
    toDetail(item) {
      this.$router.push({
        name: "flowDone",
        query: {
          instId: item.id
        }
      });
    }
  },
  async mounted() {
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
  height: calc(100% - 45px);
  overflow: auto;
}
.list_content >>> .van-tabs__line {
  background-color: rgb(253, 138, 44);
  width: 7em;
  border-radius: 2px;
}
.list_content >>> .van-tab--active {
  color: rgb(253, 138, 44);
}
.list {
  padding-top: 10px;
}
.Card {
  box-shadow: 1px 2px 5px #00000059;
  padding: 10px;
  margin-bottom: 10px;
  border-radius: 5px;
  line-height: 1.8;
}
.cardTitle {
  font-size: 16px;
  font-weight: bold;
  padding-bottom: 4px;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.reportStatus {
  padding: 4px 0;
}
.currentNode {
  display: flex;
}
.currentNodeLeft {
  width: 3em;
}
.color333 {
  color: #333;
}
.cardLeft {
  color: #999;
}
</style>
