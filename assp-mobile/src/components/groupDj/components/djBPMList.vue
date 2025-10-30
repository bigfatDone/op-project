<template>
  <el-container>
    <el-main>
      <costList
        :tableData="tableData"
        :isDjOrderBpm="true"
        @updataList="search"
        @handleLoading="handleLoading"
      ></costList>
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
import dayjs from "dayjs";
import CommmonTable from "@/components/groupDj/components/commonTable.vue";
import costList from "@/components/groupDj/components/costList";
export default {
  name: "djBPMList",
  components: {
    CommmonTable,
    costList
  },
  props: {
    instId: {
      type: String,
      default: ""
    }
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
      tableData: []
    };
  },
  computed: {
    tableHeadList() {
      return [
        {
          prop: "instSubject",
          label: "标题",
          openUrl: true,
          handleOpenUrl: function(that, row, item) {
            that.$router.push("/inst/" + row.instId + "/request");
          }
        },
        { prop: "settleInstId", label: "流程编码" },
        { prop: "businessOnline", label: "所属事业部" },
        { prop: "djTypeName", label: "点将类型" },
        {
          prop: "settleType",
          label: "结算类型",
          render: (h, params) => {
            const settleTypeMap = {
              DJ_BPM_NORMAL: "正常结算",
              DJ_BPM_ADJUST: "调整结算"
            };
            return h("span", {}, settleTypeMap[params.row.settleType]);
          }
        },
        { prop: "adjustType", label: "调整单类型" },
        { prop: "attachmentInfo", label: "申请附件", openFiles: true },
        { prop: "totalAmount", label: "金额合计" },
        { prop: "orgNo", label: "商场组织编码" },
        { prop: "orgName", label: "商场名称" },
        { prop: "orgBelongClassifyName", label: "所属线别" },
        { prop: "djsName", label: "点将师姓名" },
        { prop: "djsAccount", label: "点将师工号" },
        {
          prop: "startTime",
          label: "实际点将开始时间",
          render: (h, params) => {
            const djTime = `${dayjs(params.row.startTime).format(
              "YYYY-MM-DD"
            )}至${dayjs(params.row.endTime).format("YYYY-MM-DD")}`;
            return h("span", {}, djTime);
          }
        },
        { prop: "instStatus", label: "状态" },
        { prop: "djsPrice", label: "当前处理人" },
        { prop: "djsPrice", label: "当前节点" },
        { prop: "applicantName", label: "申请人姓名" },
        { prop: "applicantNo", label: "申请人工号" },
        { prop: "applicantMobile", label: "申请人电话" },
        { prop: "applicantDept", label: "申请人部门" },
        {
          prop: "procInstId",
          label: "对应点将单号点将单",
          openUrl: true,
          handleOpenUrl: function(that, row, item) {
            that.$router.push("/inst/" + row.procInstId + "/request");
          }
        },
        {
          prop: "applyTime",
          label: "申请日期",
          formatType: "time",
          formatValue: "YYYY-MM-DD"
        },
        {
          prop: "instEndTime",
          label: "结束日期",
          formatType: "time",
          formatValue: "YYYY-MM-DD"
        }
      ];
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
    search(resetPage) {
      if (resetPage) this.pagination.page = 1;
      this.fullscreenLoading = true;
      let queryFilter = {
        pageBean: this.pagination,
        querys: [
          {
            group: "searchKey",
            operation: "LIKE",
            property: "basic.inst_Id",
            relation: "OR",
            value: this.instId
          }
        ]
      };
      this.$http
        .post("${portal}/assp/djBpmAdjust/v1/listJsonV2", queryFilter)
        .then(res => {
          if (res && res.data && res.data.data) {
            this.tableData = res.data.data.rows || [];
            this.pagination.page = res.data.data.page || 1;
            this.pagination.total = res.data.data.total || 0;
          } else {
            this.tableData = [];
            this.pagination.page = 1;
            this.pagination.total = 0;
          }
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    handleLoading(loading) {
      this.fullscreenLoading = loading;
    }
  }
};
</script>

<style></style>
