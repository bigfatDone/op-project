<template>
  <div
    class="el-card box-card is-always-shadow"
    ref="col"
    v-if="column.display"
  >
    <div class="el-card__header" style="padding: 0px 20px;">
      <div style="float:right;margin-top: 8px;">
        <el-button
          style="padding: 3px 0"
          type="text"
          @click="openMore(column.colUrl)"
          title="更多"
          v-if="column.colUrl"
        >
          {{ column.colUrlDes ? column.colUrlDes + ">" : "MORE>" }}
        </el-button>
      </div>
    </div>
    <div class="column-body" ref="colBody" v-loading="loading">
      <v-runtime-template
        :template="column.html ? column.html : html"
        v-if="isCommon"
        ref="homeHtmlTemplate"
      />
      <eip-chart :id="chartId" v-if="isChart" />
      <chart :option="reportOption" :index="1" v-if="isReport" />
    </div>
    <div class="column-footer">
      <el-pagination
        v-if="column.needPage == 1"
        :current-page.sync="pageBean.page"
        :page-size="pageBean.pageSize"
        :total="pageBean.total"
        layout="prev, pager, next,total"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import req from "@/request.js";
import VRuntimeTemplate from "v-runtime-template";

import homeTodo from "@/components/home/homeTodo.vue";
import todayMeeting from "@/components/home/todayMeeting.vue";
import oftenFlow from "@/components/home/oftenFlow.vue";
import oftenFlowList from "@/components/home/oftenFlowList.vue";
import homeNotice from "@/components/home/homeNotice.vue";
import homeNews from "@/components/home/homeNews.vue";
import homeCarousel from "@/components/home/homeCarousel.vue";
import oftenSystem from "@/components/home/oftenSystem.vue";
import customChart from "@/components/home/customChart.vue";
import { taskCenterNavigateTo } from "@/helper/taskCenterNavigateTo";
const eipChart = () => import("@/components/form/chart/EipChart.vue");
const chart = () => import("@/components/form/chart/Chart.vue");

let Base64 = require("js-base64").Base64;

export default {
  name: "ht-column",
  components: {
    VRuntimeTemplate,
    homeTodo,
    todayMeeting,
    oftenFlow,
    oftenFlowList,
    homeNotice,
    homeNews,
    homeCarousel,
    oftenSystem,
    customChart,
    eipChart,
    chart
  },
  props: {
    columnAlias: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      loading: true,
      html: "<span>本栏目无模板</span>",
      data: {},
      column: {},
      isCommon: false,
      isChart: false,
      isReport: false,
      pageBean: { page: 1, pageSize: 10, total: 0, showTotal: true },
      taskCenterNavigateTo
    };
  },
  watch: {
    "column.colHeight": function(val) {
      if (val && val > 0) {
        this.$refs.colBody.style.height = val + "px";
      }
    },
    "pageBean.page": function(val) {
      if (val && val > 0 && this.column.needPage == 1) {
        this.load();
      }
    }
  },
  created() {
    this.load();
  },
  methods: {
    openMore(url) {
      this.$router.push({ path: url });
    },
    refresh() {
      this.load();
    },
    close() {
      this.$refs.col.remove();
    },
    load() {
      this.loading = true;
      let this_ = this;
      this.$store
        .dispatch("menu/getColumnByAlias", this.columnAlias)
        .then(data => {
          this_.column = data || {};
          if (!this_.column) {
            return;
          }
          if (
            this_.column &&
            (this_.column.colType == 1 || this_.column.colType == 4)
          ) {
            let dataParam = JSON.parse(this_.column.dataParam);
            if (dataParam.chartType == 2) {
              this_.chartId = dataParam.id;
              this_.isChart = true;
              this_.loading = false;
            } else {
              this_.isReport = true;
              this_.getChartsData(dataParam.id);
            }
          } else {
            this_.isCommon = true;
            this_.getDataToParse();
          }
        });
    },
    //图标
    getChartsData(id) {
      this.$store.dispatch("storeProcess/getEchartData", id).then(response => {
        this.data = response.options;
        this.loading = false;
        this.dencodeHtml();
      });
    },
    getDataToParse() {
      let column = this.column;
      if (!column.dataFrom || !column.display) {
        this.dencodeHtml();
        this.loading = false;
        return;
      }
      if (column.colType != 1) {
        //post请求参数
        let queryParams = {};
        //如果需要分页
        if (column.needPage === 1) {
          queryParams.pageBean = this.pageBean;
        }
        //get请求参数
        let urlParam = "";
        let dataParam = JSON.parse(column.dataParam || "[]");
        if (dataParam) {
          for (var i = 0; i < dataParam.length; i++) {
            var value = dataParam[i]["value"];
            var name = dataParam[i]["name"];
            if (column.requestType == "POST") {
              try {
                value = JSON.parse(value);
              } catch (e) {}
              queryParams[name] = value;
              //如果参数中也设置了分页
              if (name === "pageBean") {
                this.pageBean = value;
              }
            } else {
              urlParam =
                i > 0
                  ? urlParam + "&" + name + "=" + value
                  : "?" + name + "=" + value;
            }
          }
        }
        //请求获取数据
        if (column.requestType && column.requestType == "POST") {
          req.post(column.dataFrom, queryParams).then(
            response => {
              this.data = response.data;
              this.loading = false;
              if (this.column.needPage === 1) {
                this.pageBean.page = this.data.page || 1;
                this.pageBean.pageSize = this.data.pageSize || 10;
                this.pageBean.total = this.data.total || 0;
              }
              this.dencodeHtml();
            },
            err => {
              this.loading = false;
              this.html = `<span style='color:red;'>${err}</span>`;
            }
          );
        } else {
          req.get(column.dataFrom + urlParam).then(
            response => {
              this.data = response.data;
              this.loading = false;
              this.dencodeHtml();
            },
            err => {
              this.loading = false;
              this.html = `<span style='color:red;'>${err}</span>`;
            }
          );
        }
      }
    },
    dencodeHtml() {
      if (this.column.templateHtml) {
        this.column.html = Base64.decode(this.column.templateHtml);
      } else {
        if (Array.isArray(this.data)) {
          this.reportOption = this.data[0];
        }
      }
    },
    handleRowClick(url) {
      this.$router.push(url);
    },
    handleTodoClick(row) {
      this.taskCenterNavigateTo.call(this, row);
    }
  }
};
</script>
<style lang="stylus" scoped>
.el-card {
  margin-bottom: 20px;
}
.column-body {
  padding: 0 10px 0 20px;
  height: 100%;
  overflow-y: auto;
}
.column-footer {
  text-align: center;
  color: grey;
}
>>> .todo-subject {
  cursor: pointer;
}

>>> .todo-subject {
  color: #2761ff;
}
</style>
