<template>
  <el-dialog
    width="60%"
    title="请选择需要分配的招商专员"
    :visible="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="handleClose"
  >
    <el-form
      :model="form"
      label-position="right"
      label-width="40px"
      ref="form"
      style="padding-right: 50px;"
    >
      <el-form-item label="">
        <el-input
          style="width: 300px;"
          v-model="form.staffName"
          placeholder="输入招商专员姓名关键词搜索"
        >
        </el-input>
        <el-button
          style="margin-left: 15px;"
          size="small"
          icon="el-icon-search"
          type="primary"
          @click="getList()"
          >搜索
        </el-button>
      </el-form-item>
    </el-form>
    <op-table :data="tableData" :maxHeight="700" v-loading="loading">
      <op-column label="序号" width="50" type="index"></op-column>
      <op-column label="招商专员姓名" prop="staffName"></op-column>
      <op-column label="招商专员工号" prop="staffNo"></op-column>
      <op-column label="招商专员手机号码" prop="staffMobile"></op-column>
      <op-column label="职位状态" prop="staffStatus">
        <template slot-scope="scope">
          <span>
            {{ filterStaffStatus(scope.row.staffStatus) }}
          </span>
        </template>
      </op-column>
      <op-column label="所属部门" prop="staffDepartment"></op-column>
      <op-column label="操作" prop="staffNo">
        <template slot-scope="scope">
          <div
            style="color:#f39d47;
            cursor: pointer;"
            @click="handleSelect(scope.row.staffNo)"
          >
            {{ form.staffNo == scope.row.staffNo ? "已选中" : "选择" }}
          </div>
        </template>
      </op-column>
    </op-table>
    <div style="text-align: center;margin-top: 20px;">
      <el-button @click="handleClose" size="small">取消</el-button>
      <el-button type="primary" @click="handleSubmit" size="small"
        >确认</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
import moment from "moment"; //日期格式化插件
import { Message, MessageBox } from "element-ui";
import investment from "@/api/investment";
import { positionStatus } from "../../constract/dic";
export default {
  props: {
    row: {
      type: Object,
      default: () => {}
    },
    rowSelect: {
      type: Array,
      default: () => {
        [];
      }
    }
  },
  data() {
    return {
      dialogVisible: true,
      form: {
        ids: [],
        id: "",
        belongMarketClassify: "",
        staffName: "",
        staffNo: ""
      },
      tableData: [],
      loading: false
    };
  },
  methods: {
    handleSelect(val) {
      if (this.form.staffNo == val) {
        this.form.staffNo = "";
      } else {
        this.form.staffNo = val;
      }
    },
    getList() {
      this.loading = true;
      const params = {
        belongMarketClassify: this.form.belongMarketClassify,
        staffName: this.form.staffName
      };
      investment
        .staffListList(params)
        .then(res => {
          this.tableData = res.data;
        })
        .finally(() => {
          this.loading = false;
        });
    },
    handleClose() {
      this.dialogVisible = false;
      this.$emit("close");
    },
    async handleSubmit() {
      if (this.form.staffNo == "") {
        Message.error("请您选择招商专员！");
        return;
      }
      const paramsData = {
        staffNo: this.form.staffNo
      };
      if (this.rowSelect && this.rowSelect.length > 0) {
        paramsData.potentialCustomerIds = this.form.ids;
      } else {
        paramsData.potentialCustomerId = this.form.id;
      }
      const res = await investment[
        this.rowSelect && this.rowSelect.length > 0
          ? "staffListBatchAssign"
          : "staffListAssign"
      ](paramsData);
      if (res.status) {
        Message.success("您已成功分配！");
        this.$emit("returnValue", this.form);
        this.handleClose();
      }
    },
    filterStaffStatus(val) {
      const peek = positionStatus.find(i => val == i.value);
      return peek ? peek.label : "";
    }
  },
  created() {
    if (this.rowSelect && this.rowSelect.length > 0) {
      this.form.ids = this.rowSelect.map(i => i.id);
      this.form.belongMarketClassify = this.rowSelect[0].belongMarketClassify;
    } else {
      this.form.id = this.row.id;
      this.form.belongMarketClassify = this.row.belongMarketClassify;
    }
    this.getList();
  }
};
</script>

<style lang="scss" scoped></style>
