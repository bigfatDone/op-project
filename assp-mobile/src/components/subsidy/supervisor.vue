<template>
  <div class="content">
    <div class="tab-bar">
      <HeaderBar> <span slot="title">补贴督查备案</span> </HeaderBar>
    </div>
    <div class="list_content">
      <van-tabs
        @click="changeReportPecord"
        class="reportPecordHeight"
        v-if="isAdmit"
      >
        <van-tab
          title="填报列表"
          :class="{ activeHeaderStatus: reportRecordType === 0 }"
        ></van-tab>
        <van-tab
          title="填报记录"
          :class="{ activeHeaderStatus: reportRecordType === 1 }"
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
            <superviseList :list="list"></superviseList>
          </van-list>
        </van-pull-refresh>
      </div>
      <div
        class="u-icon"
        @click="
          $router.push({
            path: 'vTodo'
          })
        "
      >
        <p>待办</p>
        <span class="u-icon_num">{{ todoTotal }}</span>
      </div>
    </div>
  </div>
</template>

<script>
import Vue from "vue";
import { mapState } from "vuex";
import { Tab, Tabs, Search, PullRefresh, List, Popup, Notify } from "vant";
import flow from "@/api/flow.js";

Vue.use(Tab);
Vue.use(Tabs);
Vue.use(Search);
Vue.use(PullRefresh);
Vue.use(List);
Vue.use(Popup);
Vue.use(Notify);
import superviseList from "@/components/subsidy/components/superviseList.vue";
import subsidy from "@/api/subsidy.js";
export default {
  name: "reportRecord",
  components: { superviseList },
  data() {
    return {
      todoTotal: 0,
      reportRecordType: 0,
      keyWord: "",
      classify: "",
      reportType: "0", // 0 补贴备案督查；1 营销补贴；
      flow: "",
      showPopup: false,
      refreshing: false,
      loading: false,
      finished: false,
      list: [],
      params: {
        validityDt: new Date().getTime(),
        type: 0,
        // classifyCodes: [],
        status: 1,
        pageNum: 1,
        pageSize: 10
      },
      // classifyFlowRelation: [],
      currentReportStatus: ""
    };
  },
  computed: {
    isAdmit() {
      let user = JSON.parse(sessionStorage.getItem("currentUser"));
      return user.account === "admin";
    }
  },
  methods: {
    changeReportPecord(index) {
      // this.reportRecordType = index;
      if (index === 1) {
        // 填报记录
        this.$router.push({
          path: "superviseRecordList"
        });
        return;
      }
      this.params.pageNum = 1;
      this.list = [];
      this.onLoad();
    },
    changeReportStatus(code) {
      this.params.pageNum = 1;
      this.currentReportStatus = code;
      this.onLoad();
    },
    onSearch() {
      this.params.pageNum = 1;
      this.onLoad();
    },
    onRefresh() {
      this.params.pageNum = 1;
      this.finished = false;
      this.loading = true;
      this.refreshing = false;
      this.onLoad();
    },
    onLoad() {
      this.getActiveReportList();
      this.getTodoList();
    },
    async getActiveReportList() {
      if (this.params.pageNum === 1) this.list = [];
      // this.params.processType = this.activityType;
      // this.params.activityName = this.keyWord;
      // this.params.classifyCodes = [];
      // if (this.classify) {
      //   this.params.classifyCodes.push(this.classify);
      // } else {
      //   this.allClassify.forEach(item => {
      //     this.params.classifyCodes.push(item);
      //   });
      // }
      // this.params.type = this.reportType;
      // this.params.processKey = this.flow;
      subsidy.getSubsidyList(this.params).then(res => {
        this.loading = false;
        const list = res.rows.map(item => {
          return {
            id: item.id,
            instId: item.instId,
            title: item.activityName,
            flowName: item.processName,
            flowKey: item.processKey,
            processName: item.processName,
            processKey: item.processKey,
            defName: item.defName,
            isFill: item.isFill,
            footerLeft: item.classifyName,
            reportStartTime: item.startDt.slice(0, -3),
            reportEndTime: item.endDt.slice(0, -3),
            boAlias: item.boAlias,
            formKey: item.formKey,
            classifyCode: item.classifyCode,
            type: item.type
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
          this.params.pageNum += 1;
        }
        this.loading = false;
      });
    },
    getTodoList() {
      const params = {
        pageBean: { page: 1, pageSize: 1, showTotal: true, total: 1 },
        querys: []
      };
      flow
        .getMobileTodoList(params)
        .then(response => {
          console.log(response);
          this.todoTotal = response.total;
        })
        .catch(error => {
          Notify({
            type: "danger",
            message: "获取资源列表异常{" + error + "}"
          });
        });
    }
  },
  async mounted() {
    // this.classifyFlowRelation = await this.$store.dispatch(
    //   "oftenFlow/getClassifyFlowRelation"
    // );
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
  padding-bottom: 130px;
}
.u-icon {
  position: fixed;
  right: 70px;
  bottom: 80px;
  display: block;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  border: 2px solid #fff;
  color: #fff;
  background-color: #f59a23;
  box-shadow: 5px 5px 10px #c0c0c0;
  font-size: 13px;
  text-align: center;
}
.u-icon p {
  margin: 0;
  margin-top: 10px;
  margin-bottom: 3px;
}
.u-icon_num {
  font-weight: bold;
  color: yellow;
}
.reportPecordHeight {
  /* height: calc(100% - 100px); */
  border-bottom: 1px solid #eee;
}
.reportRecordlist {
  height: 100%;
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
