<template>
  <el-dialog :title="title" :visible.sync="dialogVisible" width="816px">
    <el-table
      ref="singleTable"
      :data="tableData"
      height="480px"
      highlight-current-row
      style="width: 100%"
    >
      <el-table-column type="index" width="50"> </el-table-column>
      <el-table-column property="createDt" label="调整日期" width="140">
        <template slot-scope="scope">
          {{ scope.row.createDt | formatDate }}
        </template>
      </el-table-column>
      <el-table-column property="adjustRank" label="调整等级" width="120">
      </el-table-column>
      <el-table-column property="adjustReason" label="调整原因">
      </el-table-column>
      <el-table-column property="adjustOrg" label="调整来源" width="120">
        <template slot-scope="scope">
          {{ scope.row.adjustOrg == "OPPEIN" ? "集团" : "商场" }}
        </template>
      </el-table-column>
      <el-table-column property="adjustUserName" label="调整人" width="120">
      </el-table-column>
    </el-table>
  </el-dialog>
</template>
<script>
import designerLevel from "@/api/designerLevel";
import moment from "moment";

export default {
  data() {
    return {
      title: "调整记录",
      tableData: [],
      dialogVisible: false
    };
  },
  methods: {
    openPage(data) {
      this.tableData = [];
      this.title = data.designerName + "调整记录";
      this.dialogVisible = true;
      this.getData(data);
    },
    getData(data) {
      designerLevel.adjustHistory(data.id).then(res => {
        this.tableData = res.data;
      });
    }
  },
  filters: {
    formatDate(time) {
      if (!time) {
        return "";
      }
      return moment(time).format("YYYY-MM-DD HH:mm:ss");
    }
  }
};
</script>
