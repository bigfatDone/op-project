<template>
  <div class="el-card box-card is-always-shadow" ref="col">
    <div class="el-card__header">
      <div class="clearfix">
        <span>{{ column.name }}</span>
        <div style="float:right;">
          <el-button
            style="padding: 3px 0"
            type="text"
            v-if="column.colUrl"
            @click="openMore(column.colUrl)"
            title="更多"
          >
            <i class="el-icon-more" style="font-weight:bold;"></i>
          </el-button>
          <el-button
            style="padding: 3px 0"
            type="text"
            @click="refresh"
            title="刷新"
          >
            <i class="el-icon-refresh" style="font-weight:bold;"></i>
          </el-button>
          <el-button
            style="padding: 3px 0"
            type="text"
            @click="close"
            title="移除"
          >
            <i class="el-icon-close" style="font-weight:bold;"></i>
          </el-button>
        </div>
      </div>
    </div>
    <div class="column-body" ref="colBody" v-loading="loading">
      <v-runtime-template
        :template="column.html ? column.html : html"
        ref="homeHtmlTemplate"
        v-if="isCommon"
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
import portal from "@/api/portal.js";
import flow from "@/api/flow.js";
import VRuntimeTemplate from "v-runtime-template";
const eipChart = () => import("@/components/eipControl/bus/EipChart.vue");
const chart = () => import("@/components/eipControl/bus/Chart.vue");

export default {
  name: "ht-column",
  components: { VRuntimeTemplate, eipChart, chart },
  props: {
    columnAlias: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      isCommon: false,
      isChart: false,
      isReport: false,
      chartId: "",
      reportOption: {},
      loading: true,
      html: "<span>本栏目无模板</span>",
      data: {},
      column: {},
      pageBean: { page: 1, pageSize: 10, total: 0, showTotal: true }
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
  mounted() {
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
      req
        .get(
          req.getContext().portal +
            "/portal/sysIndexColumn/sysIndexColumn/v1/getByAlias?alias=" +
            this.columnAlias
        )
        .then(response => {
          let data = response.data;
          this.column = data;
          if (this.column.colType && this.column.colType == 1) {
            let dataParam = JSON.parse(this.column.dataParam);
            if (dataParam.chartType == 2) {
              this.chartId = dataParam.id;
              this.isChart = true;
              this.loading = false;
            } else {
              this.isReport = true;
              this.getChartsData(dataParam);
            }
          } else {
            this.isCommon = true;
            this.getDataToParse();
          }
        });
    },
    //图标
    getChartsData(dataParam) {
      req
        .get(
          req.getContext().bpmRunTime +
            "/runtime/report/v1/getEchartsData?reportId=" +
            dataParam.id
        )
        .then(
          response => {
            if (response && response.value) {
              let opt = response.value;
              if (opt.constructor == Array) {
                opt = opt[0];
              }
              this.reportOption = { ...opt };
            }
            this.loading = false;
          },
          err => {
            this.loading = false;
            this.html = `<span style='color:red;'>${err}</span>`;
          }
        );
    },
    getDataToParse() {
      let column = this.column;
      if (!column.dataFrom) {
        this.dencodeHtml();
        this.loading = false;
        return;
      }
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
    },
    dencodeHtml() {
      let Base64 = require("js-base64").Base64;
      if (this.column.templateHtml) {
        this.column.html = Base64.decode(this.column.templateHtml);
      }
    }
  }
};
</script>
<style scoped>
.el-card {
  margin-bottom: 10px;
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
</style>
