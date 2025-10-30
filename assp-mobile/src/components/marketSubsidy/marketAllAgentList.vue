<template>
  <div class="content">
    <div class="tab-bar">
      <HeaderBar>
        <span slot="title">全部待办</span>
      </HeaderBar>
    </div>
    <div class="list_content">
      <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
        <van-list
          v-model="loading"
          :finished="finished"
          finished-text="没有更多了"
          :immediate-check="false"
          @load="onLoad"
        >
          <MarketFlowWaitList
            :waitList="list"
            hideProcess="true"
          ></MarketFlowWaitList>
        </van-list>
      </van-pull-refresh>
    </div>
  </div>
</template>

<script>
import { Notify } from "vant";
import MarketFlowWaitList from "@/components/flow/components/MarketFlowWaitList.vue";
import marketSubsidy from "@/api/marketSubsidy.js";
export default {
  name: "allAgentList",
  components: { MarketFlowWaitList },
  data() {
    return {
      refreshing: false,
      loading: false,
      finished: false,
      params: {
        pageNo: 1,
        pageSize: 10
      },
      list: []
    };
  },
  methods: {
    onRefresh() {
      this.params.pageNo = 1;
      this.finished = false;
      this.loading = true;
      this.refreshing = false;
      this.onLoad();
    },
    onLoad() {
      this.getAgentList();
    },
    getAgentList() {
      let params = {
        pageBean: {
          page: this.params.pageNo,
          pageSize: this.params.pageSize,
          showTotal: true
        },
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
          if (this.params.pageNo == 1) {
            this.list = response.rows;
          } else {
            this.list = this.list.concat(response.rows);
          }
          if (this.list.length === response.total) {
            //数据全部加载完成
            this.finished = true;
          } else {
            this.finished = false;
            this.params.pageNo += 1;
          }
        })
        .catch(error => {
          Notify({
            type: "danger",
            message: "获取待办列表异常{" + error + "}"
          });
        });
    }
  },
  created() {
    this.onLoad();
  }
};
</script>

<style scoped></style>
