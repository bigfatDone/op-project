<template>
  <el-container>
    <el-header height="50px">
      <el-row :gutter="4">
        <el-col :span="6">
          <el-input
            v-model="params.fileName"
            placeholder="请输入文件名"
            clearable
          ></el-input>
        </el-col>
        <el-col :span="6">
          <el-button type="primary" icon="el-icon-search" @click="reload"
            >搜索</el-button
          >
        </el-col>
        <el-col :span="10" style="text-align: right;">
          <el-button type="danger" @click="bacthDeleteFile">批量删除</el-button>
        </el-col>
      </el-row>
    </el-header>
    <el-main>
      <el-table
        :data="data"
        ref="multipleTable"
        stripe
        border
        v-loading="loading"
        height="70vh"
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column
          type="selection"
          width="55"
          :selectable="handleSelectable"
        >
        </el-table-column>
        <el-table-column
          type="index"
          label="序号"
          width="50"
          align="center"

        ></el-table-column>
        <el-table-column prop="fileName" label="文件名" align="center">
        </el-table-column>
        <el-table-column prop="taskStatus" label="任务状态" align="center">
          <template slot-scope="scope">
            <el-tag
              :type="
                scope.row.taskStatus == 'FINISH'
                  ? 'success'
                  : scope.row.taskStatus == 'ERROR'
                  ? 'error'
                  : 'warning'
              "
            >
              {{ scope.row.taskStatus | fileStatus }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          prop="totalSize"
          label="文件大小"
          align="center"
        ></el-table-column>
        <el-table-column
          prop="lastUpdateDt"
          label="最新操作时间"
          align="center"
        >
          <template slot-scope="scope">
            <div>
              {{ scope.row.lastUpdateDt | dataFormat("YYYY-MM-DD HH:mm:ss") }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="createDt" label="创建时间" align="center">
          <template slot-scope="scope">
            <div>
              {{ scope.row.createDt | dataFormat("YYYY-MM-DD HH:mm:ss") }}
            </div>
          </template>
        </el-table-column>
        <el-table-column
          prop="creator"
          label="创建人名称"
          align="center"
        ></el-table-column>
        <el-table-column prop="createDt" label="操作" align="center">
          <template slot-scope="scope">
            <el-button
              type="text"
              v-if="scope.row.taskStatus == 'FINISH'"
              size="small"
              @click="download(scope.row)"
              >下载</el-button
            >
            <el-button
              type="text"
              v-if="scope.row.taskStatus == 'ERROR'"
              size="small"
              @click="recoverDownload(scope.row)"
              >恢复下载</el-button
            >
            <el-button
              type="text"
              v-if="scope.row.taskStatus != 'PROCESSING'"
              size="small"
              @click="deleteFile(scope.row)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </el-main>
    <el-footer height="50px">
      <el-pagination
        style="text-align: right"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="params.pageNo"
        :page-sizes="[20, 50, 100]"
        :page-size="params.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
      >
      </el-pagination>
    </el-footer>
  </el-container>
</template>

<script>
import asspFlow from "@/api/flow";
import { downloadFile } from "@/helper/tool";
import activity from "@/api/activity";
export default {
  name: "fieldsList",
  data() {
    return {
      loading: false,
      params: {
        fileName: "",
        pageNo: 1,
        pageSize: 20
      },
      total: 0,
      data: [],
      multipleSelection: []
    };
  },
  filters: {
    fileStatus(status) {
      switch (status) {
        case "NEW":
          return "新增";
        case "PROCESSING":
          return "正在处理";
        case "ERROR":
          return "异常";
        case "FINISH":
          return "完成处理";
      }
    }
  },
  mounted() {
    this.getTable();
  },
  methods: {
    reload() {
      this.params.pageNo = 1;
      this.getTable();
    },
    handleSizeChange(size) {
      this.params.pageSize = size;
      this.getTable();
    },
    handleCurrentChange(pageNo) {
      this.params.pageNo = pageNo;
      this.getTable();
    },
    async getTable() {
      this.loading = true;
      const res = await asspFlow.getAttachment(this.params);
      let { status, data } = res.data;
      if (status) {
        this.data = data.records;
        this.total = data.total;
      }
      this.loading = false;
    },
    async recoverDownload(row) {
      this.loading = true;
      const res = await asspFlow.recoverDownload(row.id);
      let { status } = res.data;
      this.loading = false;
      if (status) {
        this.$message.success("恢复下载成功");
        this.getTable();
      }
    },
    async deleteFile(row) {
      this.$confirm("删除后不可恢复，请确认是否继续删除?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(async () => {
        this.loading = true;
        const res = await asspFlow.deleteFile([row.id]);
        let { status } = res.data;
        this.loading = false;
        if (status) {
          this.$message.success("删除成功");
          this.getTable();
        }
      });
    },
    async bacthDeleteFile(row) {
      if (this.multipleSelection.length === 0) {
        this.$message.warning("请选择要删除的文件");
        return;
      }
      let names = this.multipleSelection.map(item => item.fileName);
      let ids = this.multipleSelection.map(item => item.id);
      this.$confirm(
        `${names.join(",")}等${names.length}项，删除后不可恢复`,
        "是否确认删除",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }
      ).then(async () => {
        this.loading = true;
        const res = await asspFlow.deleteFile(ids);
        let { status } = res.data;
        this.loading = false;
        if (status) {
          this.$message.success("批量删除成功");
          this.getTable();
        }
      });
    },
    handleSelectionChange(val) {
      this.multipleSelection = val;
    },
    handleSelectable(row) {
      return row.taskStatus != "PROCESSING";
    },
    async download(row) {
      this.loading = true;
      const url = await this.$upload.downloadPath(
        row.downloadUrl,
        row.fileName,
        1
      );
      await activity.addAttachmentDownloadCount({ relaDownloadId: row.id });
      window.open(url);
      this.loading = false;
    }
  }
};
</script>
