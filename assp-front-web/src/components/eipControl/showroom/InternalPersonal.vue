<template>
  <div class="internalPersonal">
    <div class="showrommBtn">
      <el-button
        type="primary"
        :disabled="btnPermission"
        @click="addInternalData"
        >添加{{ personalCategory }}</el-button
      >
      <input
        type="file"
        accept="xlsx/xls"
        name="file"
        v-show="false"
        ref="fileToUpload"
        @change="fileSelected"
      />
      <!-- <el-button
        style="margin-left: 20px"
        type="primary"
        :disabled="btnPermission"
        @click="importExcel">导入</el-button> -->
      <el-button
        style="margin-left: 20px"
        type="primary"
        :disabled="!Boolean(tableData.inquiryData.length)"
        @click="exportExcel"
        >导出</el-button
      >
      <el-button
        style="margin-left: 20px"
        type="primary"
        @click="delectTableData"
        :disabled="btnPermission || !Boolean(tableData.selectData.length)"
        >删除</el-button
      >
      <el-input
        style="width: 250px;margin-left: 20px;border-radius: unset"
        clearable
        placeholder="输入姓名/工号关键词"
        v-model="tableDataParams.keyWords"
      >
      </el-input>
      <el-button
        style="margin-left: 20px"
        @click="selectTableData"
        type="primary"
        >查询</el-button
      >
    </div>
    <div class="showrommTable">
      <el-table
        :data="tableData.currentPageData"
        height="400px"
        border
        @selection-change="handleSelectionChange"
      >
        <el-table-column
          v-for="(item, index) in tableKeyList"
          :key="index"
          :type="item.type"
          :prop="item.prop"
          :label="item.label"
          :width="item.width"
        >
        </el-table-column>
      </el-table>
      <el-pagination
        class="tablePagination"
        @current-change="tabCurrentChange"
        :current-page="tableDataParams.pageNum"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size="tableDataParams.pageSize"
        layout="total, prev, pager, next"
        :total="tableData.inquiryData.length"
      >
      </el-pagination>
    </div>
    <div v-show="false">
      <EipUserSelector
        ref="EipUserSelector"
        v-model="aa"
        :name="showroomNodeId"
        @onConfirm="onConfirmUserSelector"
        placeholder="选择处理人"
        result-array
        append-to-body
        permission="w"
      />
    </div>
  </div>
</template>

<script>
import req from "@/request.js";
import { export_json_to_excel } from "@/excel/Export2Excel.js";
import utils from "@/hotent-ui-util.js";
import EipUserSelector from "@/components/eipControl/selector/EipUserSelector.vue";
export default {
  name: "internal-personal",
  components: {
    EipUserSelector
  },
  props: {
    showroomNodeId: String,
    businessType: Number
  },
  data() {
    return {
      tableData: {
        allData: [], // 所有数据
        inquiryData: [], // 查询数据
        currentPageData: [], // 当前页面数据
        selectData: [] // 选择数据
      },
      tableDataParams: {
        pageNum: 1,
        pageSize: 10,
        keyWords: ""
      },
      internalData: [],
      tableKeyList: [
        { prop: "allSelect", label: "全选", width: "100", type: "selection" },
        { prop: "indexId", label: "序号", width: "100", type: "index" },
        { prop: "category", label: "人员类型", width: "" },
        { prop: "account", label: "工号", width: "" }, //
        { prop: "user_name", label: "姓名", width: "" },
        { prop: "department_", label: "部门", width: "" }, //
        { prop: "phone", label: "手机号码", width: "" },
        { prop: "remark", label: "备注", width: "" }
      ],
      addDataDialog: false,
      addDataForm: {
        name: "",
        company_name: "",
        id_no: "",
        phone: "",
        remark: ""
      },
      addDataFormList: [
        { label: "姓名", key: "name" },
        { label: "公司", key: "company_name" },
        { label: "身份证号码", key: "id_no" },
        { label: "手机号码", key: "phone", type: "number" },
        { label: "备注", key: "remark", type: "textarea" }
      ],
      btnPermission: true,
      personalCategory: "内部员工",
      aa: ""
    };
  },
  mounted() {
    this.setNodePermission();
    this.tableData.allData = this.internalData;
    this.tableData.inquiryData = this.tableData.allData;
    this.tableData.currentPageData = this.tableData.inquiryData.slice(
      (this.tableDataParams.pageNum - 1) * 10,
      this.tableDataParams.pageNum * 10
    );
  },
  methods: {
    setNodePermission() {
      // nodePermission: {
      //   tabExternal: true, // 标签栏外部
      //   tabInternal: true, // 标签栏内部
      //   btnExternal: true, // 按钮外部
      //   btnInternal: true, // 按钮内部
      // }
      if (this.$route.path.includes("agentStart")) {
        this.btnPermission = true;
      } else if (this.showroomNodeId === "UserTask2") {
        this.btnPermission = false;
      }
    },
    setTableData(data) {
      this.internalData = data;
      this.tableData.allData = this.internalData;
      this.tableData.inquiryData = this.tableData.allData;
      this.tableData.currentPageData = this.tableData.inquiryData.slice(
        (this.tableDataParams.pageNum - 1) * 10,
        this.tableDataParams.pageNum * 10
      );
    },
    addInternalData() {
      this.$refs.EipUserSelector.showUcUserSelector();
    },
    onConfirmUserSelector(resultArray, name) {
      resultArray = resultArray.map(item => {
        return {
          business_type: this.businessType,
          category: this.personalCategory,
          user_id: item.id,
          user_name: item.name,
          department_id: item.departmentId,
          department_: item.departmentName,
          phone: item.mobile,
          account: item.account,
          remark: "",
          haved: false
        };
      });
      if (this.tableData.allData.length) {
        resultArray.forEach(item => {
          this.tableData.allData.forEach(it => {
            if (it.user_id === item.user_id) {
              item.haved = true;
            }
          });
        });
      }
      resultArray.forEach(item => {
        if (!item.haved) {
          delete item.haved;
          this.tableData.allData.unshift(item);
        }
      });
      // this.tableData.allData = this.internalData;
      this.tableData.inquiryData = this.tableData.allData;
      this.tableData.currentPageData = this.tableData.inquiryData.slice(
        (this.tableDataParams.pageNum - 1) * 10,
        this.tableDataParams.pageNum * 10
      );
      this.$emit("ouputInterData", this.tableData.allData);
    },
    tabCurrentChange(val) {
      this.tableDataParams.pageNum = val;
      this.tableData.currentPageData = this.tableData.inquiryData.slice(
        (this.tableDataParams.pageNum - 1) * 10,
        this.tableDataParams.pageNum * 10
      );
    },
    handleSelectionChange(val) {
      this.tableData.selectData = val;
    },
    delectTableData() {
      let delectIndex = [];
      let messageDelectIndex = [];
      this.tableData.selectData.forEach(item => {
        delectIndex.push(`${item.account}`);
        messageDelectIndex.push(`\n${item.account}`);
      });
      this.$confirm(
        `确定删除工号为${messageDelectIndex}的员工信息吗？`,
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }
      ).then(() => {
        delectIndex.forEach(item => {
          this.tableData.allData = this.tableData.allData.filter(
            x => x.account !== item
          );
        });
        this.tableData.inquiryData = this.tableData.allData;
        this.tableData.currentPageData = this.tableData.inquiryData.slice(
          (this.tableDataParams.pageNum - 1) * 10,
          this.tableDataParams.pageNum * 10
        );
        this.$emit("ouputInterData", this.tableData.allData);
      });
    },
    selectTableData() {
      this.tableDataParams.pageNum = 1;
      this.tableData.inquiryData = [];
      this.tableData.allData.forEach(item => {
        if (
          String(item.user_name).includes(this.tableDataParams.keyWords) ||
          String(item.account).includes(this.tableDataParams.keyWords)
        ) {
          this.tableData.inquiryData.push(item);
        }
      });
      this.tableData.currentPageData = this.tableData.inquiryData.slice(
        (this.tableDataParams.pageNum - 1) * 10,
        this.tableDataParams.pageNum * 10
      );
    },
    importExcel() {
      this.$refs.fileToUpload.value = "";
      this.$refs.fileToUpload.click();
    },
    fileSelected() {
      let file = this.$refs.fileToUpload.files[0];
      let array = file.name.split(".");
      let ext = array[array.length - 1].toLocaleLowerCase();
      if (ext != "xlsx" && ext != "xls") {
        this.$message.error("请上传xlsx或xls文件");
        return;
      }
      let formData = new FormData();
      formData.append("file", file);
      const loading = this.$loading({
        lock: true,
        text: "正在导入数据请稍后",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      this.importApi = `${
        window.context.portal
      }/assp/ztVisitors/v1/importExcel`;
      req.post(this.importApi, formData, "multipart/form-data").then(res => {
        loading.close();
        if (res.status === 200 && res.data.data && res.data.data.length) {
          res.data.data.forEach(item => {
            item.category = this.personalCategory;
          });
          this.tableDataParams.pageNum = 1;
          this.tableData.allData = res.data.data;
          this.tableData.inquiryData = this.tableData.allData;
          this.tableData.currentPageData = this.tableData.inquiryData.slice(
            (this.tableDataParams.pageNum - 1) * 10,
            this.tableDataParams.pageNum * 10
          );
          this.$emit("ouputInterData", this.tableData.allData);
        }
      });
    },
    exportExcel() {
      const loading = this.$loading({
        lock: true,
        text: "正在导出数据请稍后",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      let tHeader = ["工号", "姓名", "部门", "手机号码", "备注"];
      let filterVal = [
        { key: "account" },
        { key: "user_name" },
        { key: "department_" },
        { key: "phone" },
        { key: "remark" }
      ];
      let title = this.personalCategory;
      const data = this.formatJson(filterVal, this.tableData.inquiryData);
      export_json_to_excel(tHeader, data, title);
      loading.close();
    },
    formatJson(filterVal, jsonData) {
      return jsonData.map(v =>
        filterVal.map(j => {
          if (j.format) {
            return j.format(v[j.key]);
          } else {
            return v[j.key];
          }
        })
      );
    }
  }
};
</script>

<style scoped>
.internalPersonal {
  padding: 10px 0;
}
.showrommBtn {
  padding-bottom: 10px;
}
.el-form-item {
  margin-bottom: 2em;
}
.tablePagination {
  text-align: right;
}
.selectBtn {
  background-color: var(--primary-color) !important;
  color: #fff !important;
  border: 1px solid var(--primary-color) !important;
  border-radius: unset;
}
</style>
