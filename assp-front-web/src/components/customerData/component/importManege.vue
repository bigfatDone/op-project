<template>
  <el-dialog
    title="导入文件列表"
    :visible.sync="dialogVisible"
    width="1000px"
    :close-on-click-modal="false"
  >
    <el-row type="flex" justify="end" style="margin: -15px 0 10px;">
      <el-button
        type="primary"
        size="small"
        icon="el-icon-refresh-right"
        @click="fetchData()"
        >刷新列表</el-button
      >
    </el-row>
    <el-table
      :data="tableData"
      border
      style="width: 100%"
      height="364"
      v-loading="loading"
    >
      <el-table-column prop="index" label="序号" width="50" align="center">
        <template slot-scope="scope">
          {{ (pageNo - 1) * pageSize + scope.$index + 1 }}
        </template>
      </el-table-column>
      <el-table-column
        prop="createDt"
        label="创建时间"
        width="150"
        align="center"
      >
        <template slot-scope="{ row }">
          {{ row.createDt | translateCreateDt }}
        </template>
      </el-table-column>
      <el-table-column
        prop="creator"
        label="创建人"
        width="100"
        align="center"
      />
      <el-table-column prop="fileName" label="文件名" show-overflow-tooltip>
        <template v-slot="{ row }">
          <el-link @click="downloadFile(row)" type="primary" v-if="row.fileUrl"
            >{{ row.fileName }}
          </el-link>
          <span v-else>{{ row.fileName }}</span>
        </template>
      </el-table-column>
      <el-table-column
        prop="status"
        label="处理状态"
        width="100"
        align="center"
      >
        <template slot-scope="{ row }">
          <el-tag :type="statusType[row.status]">{{
            statusMap[row.status]
          }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="importType" label="数据处理方式">
        <template slot-scope="{ row }">
          {{
            row.importType
              ? row.importType == "APPEND"
                ? "默认添加"
                : "按品类和月份批量覆盖导入"
              : ""
          }}
        </template>
      </el-table-column>
      <el-table-column prop="remark" label="备注" show-overflow-tooltip />
    </el-table>

    <el-row type="flex" justify="end">
      <el-pagination
        style="margin-top: 20px;"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pageNo"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
      />
    </el-row>
  </el-dialog>
</template>

<script>
import customerData from "@/api/customerData";
import moment from "moment";

export default {
  data() {
    return {
      dialogVisible: false,
      tableData: [],
      loading: false,
      pageNo: 1,
      pageSize: 10,
      total: 0,
      statusMap: {
        PROCESSING: "处理中",
        IMPORT_SUCCESS: "导入成功",
        IMPORT_FAILURE: "导入失败"
      },
      statusType: {
        PROCESSING: "warning",
        IMPORT_SUCCESS: "success",
        IMPORT_FAILURE: "danger"
      }
    };
  },
  filters: {
    translateCreateDt(value) {
      return value ? moment(value).format("YYYY-MM-DD HH:mm:ss") : "";
    }
  },
  methods: {
    // 打开弹窗
    open() {
      this.dialogVisible = true;
      this.fetchData();
    },
    // 获取数据
    async fetchData(pageNo) {
      this.pageNo = pageNo || 1;
      this.loading = true;
      try {
        const params = {
          pageNo: this.pageNo,
          pageSize: this.pageSize
        };
        const res = await customerData.getImportRecord(params);
        this.tableData = res.data.data.records;
        this.total = res.data.data.total;
      } catch (error) {
        console.error("获取数据失败:", error);
        this.$message.error("数据加载失败");
      } finally {
        setTimeout(() => {
          this.loading = false;
        }, 500);
      }
    },

    // 切换每页条数
    handleSizeChange(val) {
      this.pageSize = val;
      this.fetchData();
    },

    // 切换页码
    handleCurrentChange(val) {
      this.fetchData(val);
    },
    downloadFile(row) {
      window.open(row.fileUrl);
    }
  }
};
</script>
