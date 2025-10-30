<template>
  <el-dialog
    :title="title"
    :append-to-body="appendToBody"
    :visible.sync="dialogVisible"
    :before-close="handleClose"
    width="500px"
  >
    <ht-table
      @load="loadData"
      :data="data"
      :pageResult="pageResult"
      :showCustomColumn="false"
      :showExport="false"
      :selection="true"
      ref="chartTable"
    >
      <ht-table-column prop="id" label="ID" :sortable="true" />
      <ht-table-column prop="name" label="名称" :sortable="true" />
    </ht-table>

    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="onConfirm">确定</el-button>
    </div>
  </el-dialog>
</template>
<script>
const htSysTypeTree = () => import("@/components/common/HtSysTypeTree.vue");
import req from "@/request.js";
export default {
  name: "eip-chart-dialog",
  components: {},
  props: {
    chartType: {
      type: Number
    },
    appendToBody: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      pageResult: {
        page: 1,
        pageSize: 50,
        total: 0
      },
      data: [],
      dialogVisible: false,
      selectedNode: null
    };
  },
  computed: {
    title: function() {
      return this.chartType == 1 ? "统计报表选择器" : "自定义图表选择器";
    }
  },
  methods: {
    handleCurrentChange() {
      alert("jj");
    },
    loadData(param, cb) {
      let url = "";
      if (this.chartType == 2) {
        url = window.context.form + "/form/customChart/v1/list";
      } else {
        url =
          window.context.bpmRunTime +
          "/runtime/report/v1/listJson?isPublic=true";
      }
      req
        .post(url, param)
        .then(response => {
          this.data = response.data.rows;
          this.pageResult = {
            page: response.page,
            pageSize: response.pageSize,
            total: response.total
          };
        })
        .finally(() => cb && cb());
    },
    showDialog() {
      this.dialogVisible = true;
      this.loadData();
    },
    handleClose() {
      this.dialogVisible = false;
    },
    handleNodeClick(node) {
      this.selectedNode = node;
    },
    onConfirm() {
      let selectedList = this.$refs.chartTable.$refs.htTable.selection;
      if (selectedList.length != 1) {
        this.$message({ message: "请选择一项!", type: "warning" });
        return;
      }
      this.$emit("onConfirm", {
        id: selectedList[0].id,
        name: selectedList[0].name
      });
      this.dialogVisible = false;
    }
  }
};
</script>

<style lang="scss" scoped>
>>> .el-dialog {
  width: 300px;
  height: 500px;
}
>>> .el-dialog__header {
  border-bottom: 1px solid darkgrey;
}
>>> .el-dialog__body {
  padding: 0px;
  height: 380px;
}
>>> .el-dialog__footer {
  position: absolute;
  text-align: center;
  bottom: 0px;
  left: 0px;
  right: 0px;
}
</style>
