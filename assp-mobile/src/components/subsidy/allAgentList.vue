<template>
  <div class="content">
    <div class="tab-bar">
      <HeaderBar> <span slot="title">全部待办</span> </HeaderBar>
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
          <FlowWaitList
            :waitList="list"
            status="wait"
            hideProcess="true"
          ></FlowWaitList>
        </van-list>
      </van-pull-refresh>
    </div>
  </div>
</template>

<script>
import Vue from "vue";
import { PullRefresh, Toast, List, Notify } from "vant";
Vue.use(PullRefresh);
Vue.use(Toast);
Vue.use(List);
Vue.use(Notify);
import flow from "@/api/flow.js";
import FlowWaitList from "@/components/flow/components/FlowWaitList.vue";
export default {
  name: "allAgentList",
  components: { FlowWaitList },
  data() {
    return {
      refreshing: false,
      loading: false,
      finished: false,
      params: {
        pageBean: {
          page: 1,
          pageSize: 10,
          showTotal: true,
          total: 1
        },
        querys: []
      },
      list: []
    };
  },
  methods: {
    onRefresh() {
      this.params.pageBean.page = 1;
      this.finished = false;
      this.loading = true;
      this.refreshing = false;
      this.onLoad();
    },
    onLoad() {
      this.getAgentList();
    },
    getAgentList() {
      flow
        .getMobileTodoList(this.params)
        .then(response => {
          if (this.params.pageBean.page == 1) {
            this.list = response.rows;
          } else {
            this.list = this.list.concat(response.rows);
          }
          if (
            response.page == Math.ceil(response.total / response.pageSize) ||
            response.rows.length == 0
          ) {
            //数据全部加载完成
            this.finished = true;
          } else {
            this.finished = false;
            this.params.pageNum += 1;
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
    if (this.$route.query.defKey) {
      this.params.querys.push({
        property: "PROC_DEF_KEY_",
        value: this.$route.query.defKey.split(","),
        group: "main",
        operation: "IN",
        relation: "AND"
      });
    } else {
      this.params.querys.push({
        property: "TYPE_ID_",
        value: [this.$route.query.typeId],
        group: "groupUrgent",
        operation: "IN",
        relation: "AND"
      });
    }

    this.onLoad();
  }
};
</script>

<style scoped></style>
