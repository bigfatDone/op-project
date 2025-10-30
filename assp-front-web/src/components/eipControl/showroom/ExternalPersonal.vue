<template>
  <div class="externalPersonal">
    <div class="showrommBtn">
      <el-button
        type="primary"
        :disabled="btnPermission"
        @click="addDataDialog = true"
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
      <el-button
        style="margin-left: 20px"
        type="primary"
        :disabled="btnPermission"
        @click="getImportTemplate()"
        >获取导入模板</el-button
      >
      <el-button
        style="margin-left: 20px"
        type="primary"
        :disabled="btnPermission"
        @click="importExcel"
        >导入</el-button
      >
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
        placeholder="输入姓名/身份证号码/手机号关键词"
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
    <el-dialog
      :title="`添加${personalCategory}`"
      :visible.sync="addDataDialog"
      :close-on-click-modal="false"
      :before-close="closeAddDataDialog"
      width="500px"
    >
      <el-form
        :model="addDataForm"
        :rules="addDataRules"
        ref="addDataForm"
        label-width="100px"
      >
        <el-form-item
          v-for="(item, index) in addDataFormList"
          :key="index"
          :label="item.label"
          :prop="item.key"
        >
          <el-input
            clearable
            :type="item.type"
            placeholder="请填写"
            v-model="addDataForm[item.key]"
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="toAddData('addDataForm', true)"
            >确认添加</el-button
          >
          <el-button type="primary" @click="toAddData('addDataForm', false)"
            >继续添加</el-button
          >
        </el-form-item>
      </el-form>
    </el-dialog>
    <el-dialog title="温馨提示" :visible.sync="exportErrorDialog" width="500px">
      <div class="exportErrorDialog">{{ exportErrorMsg }}</div>
    </el-dialog>
  </div>
</template>

<script>
import req from "@/request.js";
import { export_json_to_excel } from "@/excel/Export2Excel.js";
import { mapState } from "vuex";
export default {
  name: "external-personal",
  props: {
    showroomNodeId: String,
    businessType: Number
  },
  data() {
    let sfzhmValidator = (rule, value, callback) => {
      let reg = /^[1-9]\d{7}((0\d)|(1[0-2]))(([0|1|2]\d)|3[0-1])\d{3}$|^[1-9]\d{5}[1-9]\d{3}((0\d)|(1[0-2]))(([0|1|2]\d)|3[0-1])\d{3}([0-9]|X)$/;
      if (!reg.test(value)) {
        callback(new Error("请输入正确的身份证号码"));
      } else {
        callback();
      }
    };
    let sjhmValidator = (rule, value, callback) => {
      let reg = /^1[3456789]\d{9}$/;
      if (!reg.test(value)) {
        callback(new Error("请输入正确的手机号码"));
      } else {
        callback();
      }
    };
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
      externalData: [],
      tableKeyList: [
        { prop: "allSelect", label: "全选", width: "100", type: "selection" },
        { prop: "indexId", label: "序号", width: "100", type: "index" },
        { prop: "category", label: "人员类型", width: "" },
        { prop: "name", label: "姓名", width: "" },
        { prop: "company_name", label: "公司", width: "" },
        { prop: "id_no", label: "身份证号码", width: "" },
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
      addDataRules: {
        name: [{ required: true, message: "请输入姓名", trigger: "blur" }],
        id_no: [
          { required: true, message: "请输入身份证号码", trigger: "blur" },
          { validator: sfzhmValidator, trigger: "blur" }
        ],
        phone: [
          { required: true, message: "请输入手机号码", trigger: "blur" },
          { validator: sjhmValidator, trigger: "blur" }
        ]
      },
      addDataFormList: [
        { label: "姓名", key: "name" },
        { label: "公司", key: "company_name" },
        { label: "身份证号码", key: "id_no" },
        { label: "手机号码", key: "phone", type: "number" },
        { label: "备注", key: "remark", type: "textarea" }
      ],
      btnPermission: true,
      personalCategory: "外部员工",
      exportErrorDialog: false,
      exportErrorMsg: ""
    };
  },
  computed: {
    ...mapState({
      nodeStatus: state => state.storeProcess.nodeStatus
    })
  },
  mounted() {
    this.setNodePermission();
    this.tableData.allData = this.externalData;
    this.tableData.inquiryData = this.tableData.allData;
    this.tableData.currentPageData = this.tableData.inquiryData.slice(
      (this.tableDataParams.pageNum - 1) * 10,
      this.tableDataParams.pageNum * 10
    );
  },
  methods: {
    setNodePermission() {
      if (
        this.$route.path.includes("agentStart") ||
        this.nodeStatus === "draft"
      ) {
        this.btnPermission = false;
      } else if (this.showroomNodeId === "UserTask2") {
        this.btnPermission = true;
      }
    },
    setTableData(data) {
      this.externalData = data;
      this.tableData.allData = this.externalData;
      this.tableData.inquiryData = this.tableData.allData;
      this.tableData.currentPageData = this.tableData.inquiryData.slice(
        (this.tableDataParams.pageNum - 1) * 10,
        this.tableDataParams.pageNum * 10
      );
    },
    closeAddDataDialog() {
      this.addDataDialog = false;
      this.$refs.addDataForm.resetFields();
    },
    toAddData(ref, isCloseDialog) {
      this.$refs[ref].validate(valid => {
        if (valid) {
          this.validateIdNo().then(() => {
            this.addDataDialog = !isCloseDialog;
            this.addDataForm.category = this.personalCategory;
            this.addDataForm.business_type = this.businessType;
            const addDataForm = Object.assign({}, this.addDataForm);
            this.tableData.allData.unshift(addDataForm);
            this.tableData.inquiryData = this.tableData.allData;
            this.tableData.currentPageData = this.tableData.inquiryData.slice(
              (this.tableDataParams.pageNum - 1) * 10,
              this.tableDataParams.pageNum * 10
            );
            this.$emit("ouputExterData", this.tableData.allData);
            this.$refs.addDataForm.resetFields();
          });
        } else {
          return false;
        }
      });
    },
    validateIdNo() {
      return new Promise((resolve, reject) => {
        if (this.tableData.allData.length) {
          let validateIdNoArr = [];
          this.tableData.allData.forEach((item, index) => {
            if (this.addDataForm.id_no === item.id_no) {
              validateIdNoArr.push(index + 1);
            }
          });
          if (validateIdNoArr.length) {
            this.$message("与表里的身份证号重复，请勿重复添加！");
            reject(false);
          } else {
            resolve(true);
          }
        } else {
          resolve(true);
        }
      });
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
        messageDelectIndex.push(`\n${item.id_no}`);
        delectIndex.push(`${item.id_no}`);
      });
      this.$confirm(
        `确定删除身份证号码为${messageDelectIndex}的员工信息吗？`,
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }
      ).then(() => {
        delectIndex.forEach(item => {
          this.tableData.allData = this.tableData.allData.filter(
            x => x.id_no !== item
          );
        });
        this.tableData.inquiryData = this.tableData.allData;
        this.tableData.currentPageData = this.tableData.inquiryData.slice(
          (this.tableDataParams.pageNum - 1) * 10,
          this.tableDataParams.pageNum * 10
        );
        this.$emit("ouputExterData", this.tableData.allData);
      });
    },
    selectTableData() {
      this.tableDataParams.pageNum = 1;
      this.tableData.inquiryData = [];
      this.tableData.allData.forEach(item => {
        if (
          String(item.name).includes(this.tableDataParams.keyWords) ||
          String(item.id_no).includes(this.tableDataParams.keyWords) ||
          String(item.phone).includes(this.tableDataParams.keyWords)
        ) {
          this.tableData.inquiryData.push(item);
        }
      });
      this.tableData.currentPageData = this.tableData.inquiryData.slice(
        (this.tableDataParams.pageNum - 1) * 10,
        this.tableDataParams.pageNum * 10
      );
    },
    getImportTemplate() {
      const eleLink = document.createElement("a");
      eleLink.download = "外部员工导入模板.xlsx";
      eleLink.style.display = "none";
      eleLink.href = `${window.context.oss}/ASSP/templateFiles/外部员工导入模板.xlsx`;
      document.body.appendChild(eleLink);
      eleLink.click();
      document.body.removeChild(eleLink);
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
      this.importApi = `${window.context.portal}/assp/ztVisitors/v1/importExcel`;
      req.post(this.importApi, formData, "multipart/form-data").then(res => {
        loading.close();
        if (
          res.status === 200 &&
          res.data.status &&
          res.data.data &&
          res.data.data.length
        ) {
          res.data.data.forEach(item => {
            item.category = this.personalCategory;
            item.business_type = this.businessType;
          });
          this.tableDataParams.pageNum = 1;
          let repeatIdNo = [];
          let repeatIdNoMsg = [];
          res.data.data.forEach(item => {
            this.tableData.allData.forEach(it => {
              if (item.id_no === it.id_no) {
                repeatIdNo.push(item.id_no);
                repeatIdNoMsg.push(`\n${item.id_no}`);
                // res.data.data = res.data.data.filter(x => x.id_no !== item.id_no)
              }
            });
          });
          if (repeatIdNoMsg.length) {
            this.$confirm(
              `导入表中身份证号为${repeatIdNoMsg}的与现有表中身份证号重复，确认导入后将把现有表重复的替换为导入表里的内容。`,
              "提示",
              {
                confirmButtonText: "确定并导入",
                cancelButtonText: "取消",
                type: "warning"
              }
            ).then(() => {
              repeatIdNo.forEach(item => {
                this.tableData.allData = this.tableData.allData.filter(
                  x => x.id_no !== item
                );
              });
              let allData = [];
              allData = res.data.data.concat(this.tableData.allData);
              this.tableData.allData = allData;
              this.tableData.inquiryData = this.tableData.allData;
              this.tableData.currentPageData = this.tableData.inquiryData.slice(
                (this.tableDataParams.pageNum - 1) * 10,
                this.tableDataParams.pageNum * 10
              );
              this.$emit("ouputExterData", this.tableData.allData);
            });
          } else {
            let allData = [];
            allData = res.data.data.concat(this.tableData.allData);
            this.tableData.allData = allData;
            this.tableData.inquiryData = this.tableData.allData;
            this.tableData.currentPageData = this.tableData.inquiryData.slice(
              (this.tableDataParams.pageNum - 1) * 10,
              this.tableDataParams.pageNum * 10
            );
            this.$emit("ouputExterData", this.tableData.allData);
          }
        } else if (res.status === 200 && !res.data.status) {
          this.exportErrorDialog = true;
          this.exportErrorMsg = res.data.message;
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
      let tHeader = ["姓名", "公司", "身份证号码", "手机号码", "备注"];
      let filterVal = [
        { key: "name" },
        { key: "company_name" },
        { key: "id_no" },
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
.externalPersonal {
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
.exportErrorDialog {
  white-space: pre-line;
  line-height: 1.5;
  max-height: 400px;
  overflow-x: hidden;
  overflow-y: scroll;
}
</style>
