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
      <form action="">
        <van-search
          v-model="params.searchKey"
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
      </form>
      <van-popup
        v-model="showPopup"
        position="right"
        :style="{ height: '100%', width: '70%' }"
      >
        <marketReportPopup
          :popupList="classifyFlowRelation"
          @popSearch="getSearch"
        ></marketReportPopup>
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
import activityList from "@/components/marketSubsidy/components/activityList.vue";
import marketReportPopup from "@/components/marketSubsidy/components/marketReportPopup.vue";
import marketSubsidy from "@/api/marketSubsidy.js";
export default {
  name: "marketActivetyReport",
  components: { activityList, marketReportPopup },
  data() {
    return {
      keyWord: "",
      classify: "",
      reportType: "",
      year: "",
      showPopup: false,
      params: {
        // pageNum: 1,
        // pageSize: 10,
        pageBean: {
          page: 1,
          pageSize: 10
        },
        classifyList: [],
        searchKey: "",
        type: "",
        year: ""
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
      this.getActiveReportList();
    },
    getSearch(val) {
      this.showPopup = false;
      this.params.pageBean.page = 1;
      this.list = [];
      this.classify = val.classify;
      this.reportType = val.reportType;
      this.params.year = val.year;
      this.onLoad();
    },
    getActiveReportList() {
      if (this.params.pageBean.page === 1) this.list = [];
      this.params.classifyList = [];
      if (this.classify) {
        this.params.classifyList.push(this.classify);
      } else {
        this.allClassify.forEach(item => {
          this.params.classifyList.push(item);
        });
      }
      this.params.type = this.reportType;
      // this.params.processKey = this.flow;
      marketSubsidy.getMarketActiveReport(this.params).then(res => {
        this.loading = false;
        if (res && res.data && res.data.rows) {
          const list = res.data.rows.map(item => {
            return {
              id: item.id,
              title: item.activityName,
              // flowName: item.processName,
              // flowKey: item.processKey,
              reportStatus: item.isFill,
              footerLeft: item.mainProject.classifyName,
              reportStartTime: item.startDt.slice(0, -3),
              reportEndTime: item.endDt.slice(0, -3),
              // boAlias: item.boAlias,
              // formKey: item.formKey,
              classifyCode: item.mainProject.classifyCode,
              flowClassifyCode: item.flowClassifyCode,
              type: item.mainProject.type
            };
          });
          this.list = this.list.concat(list);
          if (
            res.data.page == Math.ceil(res.data.total / res.data.pageSize) ||
            res.data.rows.length == 0
          ) {
            //数据全部加载完成
            this.finished = true;
          } else {
            this.finished = false;
            this.params.pageBean.page += 1;
          }
        }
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
      // this.flow = this.$route.query.flow;
      this.classifyFlowRelation = await this.$store.dispatch(
        "oftenFlow/getMarketClassifyFlowRelation",
        {
          activityType: Number(this.activityType),
          type: 1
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
