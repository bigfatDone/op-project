<template>
  <div>
    <el-dialog
      title="请选择受益/承担部门"
      :visible.sync="dialogVisible"
      width="1000px"
      :before-close="handleClose"
    >
      <el-form ref="form" label-width="100px" @submit.native.prevent>
        <el-row>
          <el-col :span="16">
            <el-form-item label="名称">
              <el-input
                style="width: 60%;"
                size="mini"
                v-model="keyword"
                placeholder="请输入名称关键字"
                clearable
                @keyup.enter.native="search"
              ></el-input>
              <el-button style="margin-left: 20px;" size="mini" @click="search"
                >搜 索</el-button
              >
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-table
        :data="tableList"
        border
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column align="center" width="50">
          <template slot-scope="scope">
            <el-radio
              :label="scope.row.fNumber"
              v-model="selectItem"
              class="textRadio"
              >&nbsp;
            </el-radio>
          </template>
        </el-table-column>
        <el-table-column
          type="index"
          width="50"
          align="center"
          label="序号"
        ></el-table-column>
        <el-table-column
          prop="fName"
          label="收益承担部门名称"
        ></el-table-column>
        <el-table-column
          prop="fNumber"
          label="收益承担部门编码"
        ></el-table-column>
        <el-table-column
          prop="fUseOrgIdFName"
          label="收益承担部门组织名称"
        ></el-table-column>
        <el-table-column
          prop="fUseOrgIdFNumber"
          label="收益承担部门组织编码"
        ></el-table-column>
      </el-table>
      <div class="pageBean">
        <el-pagination
          @current-change="handleCurrentChange"
          @size-change="handleSizeChange"
          :current-page="pageBean.pageNo"
          :page-size="pageBean.pageSize"
          :page-sizes="[5, 10, 20]"
          layout="sizes, prev, slot, next"
          prev-text="上一页"
          next-text="下一页"
        >
          <template>
            <span style="color: var(--primary-color);lineHeight: 2;text-align: center;">{{
              pageBean.pageNo
            }}</span>
          </template>
        </el-pagination>
      </div>
      <span slot="footer">
        <div class="dialog-footer">
          <el-button size="mini" @click="handleClose">取 消</el-button>
          <el-button size="mini" type="primary" @click="onSubmit"
            >确 定</el-button
          >
        </div>
      </span>
    </el-dialog>
  </div>
</template>
<script>
export default {
  props: ["tableList", "loading", "pageBean"],
  data() {
    return {
      dialogVisible: false,
      keyword: null,
      selectItem: "", // 选中下标
      index: null
    };
  },
  methods: {
    onShow(select, index) {
      this.keyword = null;
      this.dialogVisible = true;
      this.index = index;
      this.selectItem = select ? select : "";
    },
    search() {
      this.$emit("getK3DepartmentList", {
        keyword: this.keyword,
        index: this.index
      });
    },
    // 处理翻页
    handleCurrentChange(val) {
      this.$emit(
        "updated:pageBean",
        Object.assign(this.pageBean, { pageNo: val })
      );
      this.$emit("getK3DepartmentList", {
        keyword: this.keyword,
        pageBean: this.pageBean,
        index: this.index
      });
    },
    // 单页数量控制
    handleSizeChange(val) {
      this.$emit(
        "updated:pageBean",
        Object.assign(this.pageBean, { pageSize: val })
      );
      this.$emit("getK3DepartmentList", {
        keyword: this.keyword,
        pageBean: this.pageBean,
        index: this.index
      });
    },
    onSubmit() {
      if (this.selectItem == "") {
        this.$message.warning("请选择受益/承担部门!");
        return;
      }
      this.$emit("onBenefitDepChange", this.selectItem, this.index);
      this.handleClose();
    },
    handleClose() {
      this.dialogVisible = false;
      this.selectItem = "";
    }
  }
};
</script>
<style lang="scss" scoped>
.dialog-footer {
  text-align: center !important;
}
.pageBean {
  margin-top: 15px;
  display: flex;
  justify-content: right;
}
</style>
