<template>
  <div class="content">
    <div class="tab-bar">
      <HeaderBar>
        <span slot="title">ASSP补贴申报</span>
      </HeaderBar>
    </div>
    <div class="list_content">
      <reportEnter title="功能入口" :enterList="funEnterList">
        <div class="toAllAgent" style="top: 9px" @click="help">帮助</div>
      </reportEnter>
      <div class="myAgent">
        <div class="header">
          <van-sidebar v-model="myAgent">
            <van-sidebar-item title="我的待办" :badge="agentTotal" />
          </van-sidebar>
          <div class="toAllAgent" @click="toAllAgent">全部</div>
        </div>
        <div v-if="list.length">
          <MarketFlowWaitList
            :waitList="list"
            hideProcess="true"
          ></MarketFlowWaitList>
        </div>
        <div v-else class="noList">暂无待办</div>
      </div>
    </div>
  </div>
</template>

<script>
import Vue from "vue";
import { Sidebar, SidebarItem, Grid, GridItem, Notify } from "vant";

Vue.use(Sidebar);
Vue.use(SidebarItem);
Vue.use(Grid);
Vue.use(GridItem);
Vue.use(Notify);
import marketSubsidy from "@/api/marketSubsidy.js";
import reportEnter from "@/components/marketSubsidy/components/reportEnter.vue";
import MarketFlowWaitList from "@/components/flow/components/MarketFlowWaitList.vue";
export default {
  name: "marketSubsidy.vue",
  components: { reportEnter, MarketFlowWaitList },
  data() {
    return {
      studyUrl: process.env.VUE_APP_STUDY_URL,
      typeId: "",
      myAgent: "",
      list: [],
      agentTotal: 0,
      funEnterList: [
        {
          icon: "search",
          title: "活动填报",
          num: "",
          route: "marketActivetyReport",
          img: "https://mtdsrestest.oppein.com/CMS/Public/579418853776535552.png",
          activityType: 0
        },
        {
          icon: "search",
          title: "常用填报",
          num: "",
          route: "commonReport",
          img: "https://mtdsrestest.oppein.com/CMS/Public/579418856007909376.png",
          activityType: 1
        },
        {
          icon: "search",
          title: "填报记录",
          num: "",
          route: "marketSubsidyReport",
          img: "https://mtdsrestest.oppein.com/CMS/Public/579418853914947584.png"
        }
      ]
    };
  },
  methods: {
    help() {
      window.open(this.studyUrl);
    },
    getAgentList() {
      let params = {
        pageBean: { page: 1, pageSize: 3, showTotal: true, total: 1 },
        querys: [
          {
            property: "PROC_DEF_KEY_",
            value: [
              "mmzxbt",
              "mmhxmc",
              "mmzssjys",
              "wyggbtsb",
              "wyzgbt",
              "yjjzzgsb",
              "dssybyjzzsb",
              "desybyjzzsb",
              "yjjzzgjh",
              "dssybyjzzjh",
              "desybyjjzzgjh",
              "cdjjjrzhkt",
              "wycxbt"
            ],
            group: "main",
            operation: "IN",
            relation: "AND"
          }
        ]
      };
      marketSubsidy
        .getAllTodoList(params)
        .then(response => {
          this.list = response.rows;
          this.agentTotal = response.total;
        })
        .catch(error => {
          Notify({
            type: "danger",
            message: "获取待办列表异常{" + error + "}"
          });
        });
    },
    toAllAgent() {
      this.$router.push({
        path: "marketAllAgent"
      });
    }
  },
  async created() {
    this.getAgentList();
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
.myAgent {
  position: relative;
  padding: 10px;
}
.myAgent .header {
  border-bottom: 1px solid #eee;
}
.myAgent .header >>> .van-sidebar-item--select::before {
  background-color: #ff976a;
}
.toAllAgent {
  position: absolute;
  top: 20px;
  right: 6px;
  color: #ff976a;
  padding: 3px 5px;
}
.myAgent >>> .van-sidebar-item,
.funEnterHeader >>> .van-sidebar-item {
  padding: 10px;
}
.noList {
  padding: 10px;
  text-align: center;
  color: #666;
}
</style>
