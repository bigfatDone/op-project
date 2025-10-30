<template>
  <el-container class="fullheight" style="border: 1px solid #eee">
    <ht-aside-tree cat-id="13" @node-click="handleNodeClick" />
    <el-container>
      <el-main>
        <ht-table
          @load="loadData"
          :data="data"
          :pageResult="pageResult"
          :selection="true"
          :show-export="false"
          :show-custom-column="false"
          quick-search-props="name,alias"
          ref="table"
          @select="tableSelect"
          @select-all="tableSelect"
        >
          <template v-slot:toolbar>
            <el-button-group>
              <el-button size="small" @click="addChart" icon="el-icon-plus"
                >添加</el-button
              >
              <ht-delete-button :url="deleteUrl" :htTable="$refs.table"
                >删除
              </ht-delete-button>
              <el-button size="small" @click="importForm" icon="el-icon-back"
                >导入</el-button
              >
              <el-button size="small" @click="handExport" icon="el-icon-right"
                >导出</el-button
              >
            </el-button-group>
          </template>
          <ht-table-column
            type="index"
            width="50"
            align="center"
            label="序号"
          />
          <ht-table-column
            prop="name"
            label="名称"
            :sortable="true"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="scope">
              <el-link
                type="primary"
                @click="edit(scope.row.id)"
                title="查看详情"
                >{{ scope.row.name }}</el-link
              >
            </template>
          </ht-table-column>
          <ht-table-column prop="alias" label="别名" />
          <ht-table-column
            prop="data_source"
            label="数据源"
            :filters="dataSource"
          >
            <template v-slot="{ row }">
              <el-tag type="success" v-if="row.dataSource === 'local'"
                >本地</el-tag
              >
              <el-tag v-else>外部</el-tag>
            </template>
          </ht-table-column>
          <ht-table-column
            prop="query_method"
            label="查询方式"
            :filters="queryMethodList"
          >
            <template v-slot="{ row }">
              <el-tag v-if="row.queryMethod === 'table'">数据库表</el-tag>
              <el-tag
                type="success"
                v-else-if="
                  row.queryMethod === 'Interface' ||
                  row.queryMethod === 'interface'
                "
                >自定义接口</el-tag
              >
              <el-tag type="info" v-else-if="row.queryMethod === 'sql'"
                >自定义sql</el-tag
              >
              <el-tag type="danger" v-else-if="row.queryMethod === 'form'"
                >表单</el-tag
              >
              <el-tag type="warning" v-else-if="row.queryMethod === 'flow'"
                >流程</el-tag
              >
            </template>
          </ht-table-column>
        </ht-table>
        <el-dialog
          width="1040px"
          top="8vh"
          title="新增通用报表"
          :visible="dialogVisible"
          :before-close="handleClose"
          :close-on-click-modal="false"
          append-to-body
        >
          <new-chart-dialog
            v-if="dialogVisible"
            :dataSource="dataSource"
            :queryMethodList="queryMethodList"
            :closeDialog="closeAddDialog"
            isDialog
          />
        </el-dialog>
        <edit-chart-dialog
          ref="reportSetting"
          :dataSource="dataSource"
          :queryMethodList="queryMethodList"
          :refreshList="closeAddDialog"
        />
      </el-main>
    </el-container>
    <el-dialog
      title="导入通用报表"
      :visible.sync="importDialogVisible"
      width="40%"
      top="30vh"
      :close-on-click-modal="false"
      v-if="importDialogVisible"
    >
      <div style="height: 150px; padding-left: 20px">
        <el-upload
          style="display: inline-block"
          :action="imporCheckUrl"
          :on-success="hadleUploadResult"
          :on-error="hadleUploadResult"
          :headers="uploadHeaders"
          :on-exceed="onExceed"
          with-credentials
          accept=".zip"
          :before-upload="beforeUpload"
          :limit="1"
          :data="{ isCheck: true }"
          :auto-upload="false"
          ref="upload"
        >
          <el-button size="small" icon="el-icon-upload">选择报表</el-button>
        </el-upload>
        <eip-sys-type-selector
          placeholder="请选择分类"
          cat-id="13"
          v-model="formTypeSelectorCatName"
          :sys-type-id.sync="formTypeSelectorCatId"
          :validate="{ required: true }"
        />
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button
          type="primary"
          @click="submitImport"
          element-loading-text="拼命导入中"
          v-loading.fullscreen.lock="fullscreenLoading"
          >确 定</el-button
        >
        <el-button @click="importDialogVisible = false">取 消</el-button>
      </span>
    </el-dialog>
  </el-container>
</template>

<script>
import { mapState } from "vuex";
import form from "@/api/form.js";
import req from "@/request.js";
import { AuthParams } from "@/helper/constant.js";
import newChartDialog from "./generalChart/newChartDialog.vue";
import editChartDialog from "./generalChart/editChartDialog.vue";
const EipSysTypeSelector = () =>
  import("@/components/selector/EipSysTypeSelector.vue");
const htAsideTree = () => import("@/components/common/HtAsideTree.vue");
export default {
  components: {
    htAsideTree,
    EipSysTypeSelector,
    newChartDialog,
    editChartDialog
  },
  computed: {
    ...mapState({
      uploadHeaders: function (mapState) {
        return { Authorization: "Bearer " + mapState.login.currentUser.token };
      },
      imporCheckUrl: function (mapState) {
        return (
          window.context.portal +
          "/assp/generalReport/v1/importConfig?categoryId=" +
          this.formTypeSelectorCatId +
          "&" +
          AuthParams
        );
      }
    })
  },
  data() {
    return {
      data: [],
      pageResult: {
        page: 0,
        pageSize: 50,
        total: 0
      },
      typeIdQuery: null,
      selectedId: "",
      deleteUrl: window.context.portal + "/assp/generalReport/v1/remove",
      dialogVisible: false,
      dataSource: [
        { text: "本地", value: "local" },
        { text: "外部", value: "external" }
      ],
      queryMethodList: [
        {
          text: "数据库表",
          value: "table"
        },
        {
          text: "自定义接口",
          value: "interface"
        },
        {
          text: "自定义sql",
          value: "sql"
        },
        {
          text: "表单",
          value: "form"
        },
        {
          text: "流程",
          value: "flow"
        }
      ],
      updateTableData: [],
      importDialogVisible: false,
      formTypeSelectorCatId: "",
      formTypeSelectorCatName: "",
      fullscreenLoading: false
    };
  },
  methods: {
    hadleUploadResult(response, file, fileList) {
      this.fullscreenLoading = false;
      let this_ = this;
      if (response.status) {
        this_.handleImportSuccess();
      } else {
        this.$message.error(response.message || "导入失败，请重新尝试");
      }
    },
    handleImportSuccess() {
      this.$message.success("通用报表导入成功");
      this.importDialogVisible = false;
      this.$refs.table.load();
      this.$refs.upload.clearFiles();
    },
    beforeUpload(file) {
      if (!file.name.endsWith(".zip")) {
        this.$message.warning("只能导入zip文件!");
        return false;
      }
      this.imporActionUrl = this.imporCheckUrl;
      this.fullscreenLoading = true;
    },
    onExceed(file) {
      this.$message.warning("只能选择一个zip文件!");
    },
    submitImport() {
      if (
        !this.$refs.upload.uploadFiles ||
        this.$refs.upload.uploadFiles.length == 0
      ) {
        this.$message.warning("请选择要导入的表单!");
        return false;
      }
      if (!this.formTypeSelectorCatId) {
        this.$message.warning("请选择要导入的分类!");
        return false;
      }
      this.$refs.upload.submit();
    },
    handExport() {
      if (this.updateTableData.length == 0) {
        this.$message.warning("请选择至少一项记录");
        return;
      }
      let ids = [];
      for (let item of this.updateTableData) {
        ids.push(item["id"]);
      }
      if (ids.length == 0) {
        this.$message.warning("请选择至少一项记录");
        return;
      }
      let url = "${portal}/assp/generalReport/v1/exportConfig?id=" + ids;
      // document.location.href = url;
      req.download(url, `${ids}.zip`);
    },
    //表格选中数据
    tableSelect(selection) {
      this.updateTableData = selection;
    },
    loadData(param, cb) {
      let _param = {};
      _param = { ..._param, ...param };
      if (this.typeIdQuery) {
        _param.querys
          ? _param.querys.push(this.typeIdQuery)
          : (_param.querys = [this.typeIdQuery]);
      }
      form
        .getGeneralReport(_param)
        .then(response => {
          if (response && response.data && response.data.total) {
            let data = response.data;
            this.pageResult = {
              page: data.page,
              pageSize: data.pageSize,
              total: data.total
            };
            this.data = data.rows;
          } else {
            this.$message.warning(
              response && response.message
                ? response.message
                : "通用报表数据获取失败"
            );
            this.pageResult = {
              page: 0,
              pageSize: this.pageResult.pageSize,
              total: 0
            };
            this.data = [];
          }
        })
        .finally(() => {
          cb();
        });
    },
    handleNodeClick(node) {
      if (!node.id || node.id == "13") {
        this.typeIdQuery = null;
      } else {
        this.typeIdQuery = {
          property: "categoryId",
          value: node.id,
          group: "categoryId",
          operation: "EQUAL",
          relation: "AND"
        };
      }
      this.$refs.table.load();
    },
    addChart() {
      this.dialogVisible = true;
    },
    edit(id) {
      this.fullscreenLoading = true;
      form
        .detailGeneralReport(id)
        .then(res => {
          this.$refs.reportSetting.handleOpen(res.data);
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    afterSave() {
      this.$refs.table.load();
    },
    handleClose() {
      this.dialogVisible = false;
    },
    closeAddDialog(isrefresh, backId) {
      this.dialogVisible = false;
      if (isrefresh) {
        this.$refs.table.load();
        backId && this.edit(backId);
      }
    },
    importForm() {
      this.$confirm(
        `开发者你好，如果本次将要导入的是已存在的报表，请确保已与此报表的<span style="color:red;">最后修改人</span>沟通，是否可以直接导入覆盖旧版本，是否继续?`,
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          dangerouslyUseHTMLString: true,
          type: "warning"
        }
      )
        .then(() => {
          this.importDialogVisible = true;
          this.formTypeSelectorCatId = "";
          this.formTypeSelectorCatName = "";
        })
        .catch(() => {});
    }
  }
};
</script>

<style scoped></style>
