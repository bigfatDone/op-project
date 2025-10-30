<template>
  <el-container>
    <el-main>
      <auxiliaryList
        :tableData="rows"
        :auxiliaryFlowType="auxiliaryFlowType"
      ></auxiliaryList>
      <el-footer height="45px">
        <el-row type="flex" justify="end">
          <el-pagination
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pagination.page"
            :page-sizes="[10, 20, 30, 40]"
            :page-size="pagination.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pagination.total"
          >
          </el-pagination>
        </el-row>
      </el-footer>
    </el-main>
  </el-container>
</template>

<script>
import { getFlowCenterParams } from "@/helper";
import { FLOW_CENTER_STATUS } from "@/helper/constant";
import flowCenter from "@/api/flowCenter";
import auxiliaryList from "@/components/groupDj/components/auxiliaryList";

export default {
  name: "djBPMList",
  props: {
    instId: {
      type: String,
      default: ""
    }
  },
  components: {
    auxiliaryList
  },
  data() {
    return {
      formContentHeight: 300,
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      fullscreenLoading: false,
      auxiliaryFlowType: "QJSQ",
      rows: []
    };
  },
  computed: {
    isLastDayOfMonth() {
      let date = new Date();
      let nextDate = new Date(date.getTime() + 24 * 3600000).getDate();
      return nextDate != 1;
    }
  },
  mounted() {
    if (window.innerHeight) {
      this.formContentHeight = window.innerHeight;
    } else if (document.body && document.body.clientHeight) {
      this.formContentHeight = document.body.clientHeight;
    }
    if (window == top) this.formContentHeight = this.formContentHeight - 300;
    this.search(true);
  },
  methods: {
    handleSizeChange: function(size) {
      this.pagination.pageSize = size;
      this.search();
    },
    handleCurrentChange: function(currentPage) {
      this.pagination.page = currentPage;
      this.search();
    },
    getQuerys() {
      let ajaxParams = {
        in: {}
      };
      ajaxParams.eq = {
        instId: this.$route.params.instId
      };
      let table = "dyfo_test_form";
      if (process.env.VUE_APP_ENV === "ver") {
        table = "dyfo_my_test";
        delete ajaxParams.eq.instId;
        ajaxParams.eq.f_instid = this.$route.params.instId;
      }
      const params = {
        rolePlatformType: "ASSP",
        processInstanceParam: {
          modelKey: {
            value: [this.auxiliaryFlowType],
            queryType: "IN"
          }
        },
        formTableParam: [getFlowCenterParams(table, ajaxParams)]
      };
      params.processInstanceParam.status = {
        value: Object.keys(FLOW_CENTER_STATUS).map(key => key),
        queryType: "IN"
      };
      params.pageSize = this.pagination.pageSize;
      params.pageNo = this.pagination.page;
      return params;
    },
    async search(resetPage) {
      if (resetPage) this.pagination.page = 1;
      this.fullscreenLoading = true;
      const ajaxParams = this.getQuerys();
      let res = await flowCenter.getFlowInstListByEs(ajaxParams);
      this.fullscreenLoading = false;
      if (res.status) {
        this.rows = res.data.records;
        this.pagination.total = res.data.total;
      }
    }
  }
};
</script>

<style></style>
