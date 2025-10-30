<template>
  <el-row>
    <el-col :span="24">
      <ht-form-item label="绑定辅助流程列表" label-width="130px">
        <el-button icon="el-icon-plus" type="primary" @click="openEdit()"
          >添加绑定辅助流程</el-button
        >
        <el-button type="text" @click="isShowTable = !isShowTable">{{
          isShowTable ? "收起列表" : "展开列表"
        }}</el-button>
      </ht-form-item>
    </el-col>
    <el-col :span="24" v-show="isShowTable">
      <ht-form-item label-width="0">
        <el-table :data="tableData" border style="width: 100%">
          <el-table-column type="index" width="50" />
          <el-table-column prop="triggerNode" label="触发节点">
          </el-table-column>
          <el-table-column prop="triggerNodeCode" label="触发节点ID">
          </el-table-column>
          <el-table-column prop="flowName" label="流程名称"> </el-table-column>
          <el-table-column prop="flowCode" label="流程key"> </el-table-column>
          <el-table-column label="是否自动触发" width="80">
            <template v-slot="{ row }">{{
              row.automatic ? "是" : "否"
            }}</template>
          </el-table-column>
          <el-table-column label="是否影响原流程" width="80">
            <template v-slot="{ row }">{{
              row.concurrency ? "是" : "否"
            }}</template>
          </el-table-column>
          <el-table-column label="操作" width="84">
            <template v-slot="{ row }">
              <el-button type="text" @click="openEdit(row)">编辑</el-button>
              <el-button type="text" @click="deleItem(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </ht-form-item>
    </el-col>
    <FlowEditSubDialog ref="editDialog" @refresh="getData" />
  </el-row>
</template>
<script>
import req from "@/request.js";
import FlowEditSubDialog from "./FlowEditSubDialog.vue";
export default {
  name: "FlowBindSubList",
  components: {
    FlowEditSubDialog
  },
  props: {
    flowSelectId: {
      type: String,
      default: ""
    }
  },
  data() {
    return {
      tableData: [{ triggerNode: "aaa" }],
      isShowTable: true
    };
  },
  created() {
    this.getData();
  },
  methods: {
    getData() {
      var query = {
        pageBean: { page: 1, pageSize: 1000 },
        querys: [
          {
            property: "flowSelectId",
            value: this.flowSelectId,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ],
        sorter: [{ property: "seqNo", direction: "ASC" }]
      };
      req.post("${portal}/assp/djRelateFlow/v1/listJson", query).then(res => {
        if (res.data && res.data.data) {
          this.tableData = res.data.data.rows;
        }
      });
    },
    openEdit(data) {
      this.$refs.editDialog.openPage(this.flowSelectId, data);
    },
    deleItem(data) {
      this.$confirm("此操作将永久删除该流程, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        req
          .remove("${portal}/assp/djRelateFlow/v1/remove?ids=" + data.id)
          .then(res => {
            if (res.data && res.data.success) {
              this.$message({
                type: "success",
                message: "删除成功!"
              });
              this.getData();
            } else {
              this.$message({
                type: "warning",
                message: res.data.message || "删除失败!"
              });
            }
          });
      });
    }
  }
};
</script>
