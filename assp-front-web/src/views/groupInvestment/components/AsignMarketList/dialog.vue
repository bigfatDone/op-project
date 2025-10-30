<template>
  <el-dialog
    width="60%"
    title="请选择商场"
    :visible="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="handleClose"
    v-loading.lock="loading"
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
          v-model="form.orgLegalPersonName"
          placeholder="输入法人姓名关键词搜索"
          @keyup.enter="handleSearch"
        >
        </el-input>
        <el-button
          style="margin-left: 15px;"
          size="small"
          icon="el-icon-search"
          type="primary"
          @click="handleSearch()"
          >搜索
        </el-button>
      </el-form-item>
    </el-form>
    <op-table :data="tableData" :maxHeight="700">
      <op-column label="序号" width="50" type="index"></op-column>
      <op-column label="商场名称" prop="orgName" width="150"></op-column>
      <op-column label="商场简称" prop="orgSimpleName" width="150"></op-column>
      <op-column label="商场组织编码" prop="orgNo" width="100"></op-column>
      <op-column
        label="经销商性质"
        prop="orgAgentNatureName"
        width="100"
      ></op-column>
      <op-column
        label="经销商类型"
        prop="orgAgentTypeName"
        width="100"
      ></op-column>
      <op-column
        label="行政区划"
        prop="orgRegionPidsName"
        width="200"
      ></op-column>
      <op-column label="地址详情信息" prop="orgAddress" width="200"></op-column>
      <op-column
        label="法人姓名"
        prop="orgLegalPersonName"
        width="150"
      ></op-column>
      <op-column
        label="法人身份证号"
        prop="orgLegalPersonIdcard"
        width="220"
      ></op-column>
      <op-column
        label="手机号码"
        prop="orgLegalPersonTel"
        width="120"
      ></op-column>
      <op-column label="操作" prop="orgId" fixed="right">
        <template slot-scope="scope">
          <div
            style="color:#f39d47;
            cursor: pointer;"
            @click="handleSelect(scope.row)"
          >
            {{ form.id == scope.row.orgId ? "已选中" : "选择" }}
          </div>
        </template>
      </op-column>
    </op-table>
    <el-pagination
      @size-change="handlePageSizeChange"
      @current-change="handlePageChange"
      :current-page="pagination.current"
      :page-sizes="[10, 20, 50, 100]"
      :page-size="pagination.size"
      layout="total, sizes, prev, pager, next, jumper"
      :total="pagination.total"
      style="text-align: right; margin-top: 15px;"
    >
    </el-pagination>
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
import UC from "@/api/uc";
export default {
  props: {
    id: {
      type: String,
      default: ""
    }
  },
  data() {
    return {
      dialogVisible: true,
      form: {
        orgLegalPersonName: "",
        id: "",
        row: null
      },
      tableData: [],
      loading: false,
      pagination: {
        current: 1,
        size: 10,
        total: 0
      }
    };
  },
  methods: {
    handleSelect(row) {
      if (this.form.id == row.orgId) {
        this.form.id = "";
        this.form.row = null;
      } else {
        this.form.id = row.orgId;
        this.form.row = row;
      }
    },
    handleSearch() {
      this.pagination.current = 1;
      this.getList();
    },
    getList() {
      this.loading = true;
      const params = {
        orgForbiddenStatusList: [0, 1],
        orgAgentNature: "FORMAL",
        orgLegalPersonName: this.form.orgLegalPersonName,
        pageNo: this.pagination.current,
        pageSize: this.pagination.size
      };
      UC.selectOrgRightPageListByCon(params)
        .then(res => {
          this.tableData = res.data.records || [];
          this.pagination.total = res.data.total || 0;
        })
        .finally(() => {
          this.loading = false;
        });
    },
    handlePageChange(current) {
      this.pagination.current = current;
      this.getList();
    },
    handlePageSizeChange(size) {
      this.pagination.size = size;
      this.pagination.current = 1;
      this.getList();
    },
    handleClose() {
      this.dialogVisible = false;
      this.$emit("close");
    },
    async handleSubmit() {
      if (!this.form.id) {
        Message.error("请选择商场！");
        return;
      }
      const paramsData = {
        dealerId: this.id,
        orgId: this.form.row.orgId,
        orgNo: this.form.row.orgNo,
        marketManageRightId: this.form.row.orgMarketManageRightId,
        orgCreateDate: this.form.row.orgCreateDate
      };
      const res = await investment.dealerChooseMarket(paramsData);
      if (res.status) {
        Message.success("您已处理成功！");
        this.$emit("returnValue");
        this.handleClose();
      }
    }
  },
  created() {
    this.getList();
  }
};
</script>

<style lang="scss" scoped></style>
