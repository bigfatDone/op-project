<template>
  <div class="content">
    <div class="tab-bar">
      <HeaderBar>
        <span slot="title"
          >{{ activityType === "1" ? "常用" : "活动" }}填报
        </span>
      </HeaderBar>
    </div>
    <div class="list_content">
      <van-search
        v-model="keyWord"
        show-action
        placeholder="请输入活动名称"
        @search="onSearch"
        class="search"
        clearable
      >
        <template #action>
          <div v-if="activityType == '1'"></div>
          <div v-else @click="showPopup = true" class="filter">
            <van-icon name="filter-o" />
          </div>
        </template>
      </van-search>
      <van-popup
        v-model="showPopup"
        position="right"
        :style="{ height: '100%', width: '70%' }"
      >
        <reportPopup
          :popupList="classifyFlowRelation"
          @popSearch="getSearch"
        ></reportPopup>
      </van-popup>
      <div class="list">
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
            <activityList
              :list="list"
              :classifyFlowRelation="classifyFlowRelation"
            ></activityList>
          </van-list>
        </van-pull-refresh>
      </div>
    </div>
  </div>
</template>

<script>
import Vue from "vue";
import { Search, Icon, Popup, PullRefresh, List } from "vant";

Vue.use(Search);
Vue.use(Icon);
Vue.use(Popup);
Vue.use(PullRefresh);
Vue.use(List);
import activityList from "@/components/subsidy/components/activityList.vue";
import reportPopup from "@/components/subsidy/components/reportPopup.vue";
import subsidy from "@/api/subsidy.js";
export default {
  name: "activetyReport",
  components: { activityList, reportPopup },
  data() {
    return {
      keyWord: "",
      classify: "",
      reportType: "",
      flow: "",
      showPopup: false,
      params: {
        pageNum: 1,
        pageSize: 10,
        classifyCodes: [],
        status: 1,
        processType: "",
        activityName: "",
        type: "",
        processKey: ""
      },
      refreshing: false,
      loading: false,
      finished: false,
      list: [],
      activityType: "",
      allClassify: [],
      classifyFlowRelation: []
    };
  },
  methods: {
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
    },
    getSearch(val) {
      this.showPopup = false;
      this.params.pageNum = 1;
      this.list = [];
      this.classify = val.classify;
      this.reportType = val.reportType;
      this.flow = val.flow;
      this.onLoad();
    },
    getActiveReportList() {
      if (this.params.pageNum === 1) this.list = [];
      this.params.processType = this.activityType;
      this.params.activityName = this.keyWord;
      this.params.classifyCodes = [];
      if (this.classify) {
        this.params.classifyCodes.push(this.classify);
      } else {
        this.allClassify.forEach(item => {
          this.params.classifyCodes.push(item);
        });
      }
      this.params.type = this.reportType;
      this.params.processKey = this.flow;
      subsidy.getActiveReport(this.params).then(res => {
        this.loading = false;
        const list = res.rows.map(item => {
          return {
            id: item.id,
            title: item.activityName,
            flowName: item.processName,
            flowKey: item.processKey,
            reportStatus: item.isFill,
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
    getAllClassify() {
      this.allClassify = [];
      this.classifyFlowRelation.forEach(item => {
        if (item.classifyEnterArr.length) {
          this.allClassify.push(item.classify);
        }
      });
    },
    async initData() {
      this.activityType = this.$route.query.activityType;
      this.classify = this.$route.query.classify;
      this.reportType = this.$route.query.flowReportType;
      this.flow = this.$route.query.flow;
      this.classifyFlowRelation = await this.$store.dispatch(
        "oftenFlow/getClassifyFlowRelation",
        {
          activityType: Number(this.activityType),
          type: 0
        }
      );
      this.getAllClassify();
      this.onLoad();
    }
  },
  created() {
    this.initData();
  },
  mounted() {}
  // beforeRouteEnter(to, from, next) {
  //   if (["subsidy", "commonReport"].includes(from.name)) {
  //     if (to.meta.isBack) {
  //       to.meta.isBack = false;
  //     }
  //     next(vm => {
  //       if (!to.meta.isBack) {
  //         vm.initData();
  //       }
  //     });
  //   } else {
  //     next();
  //   }
  // },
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
}
.list {
  height: calc(100% - 56px);
  overflow: scroll;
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
</style>
