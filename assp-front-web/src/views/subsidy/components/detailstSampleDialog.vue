<template>
  <div>
    <el-dialog
      v-loading="loading"
      title="样品表"
      :append-to-body="true"
      :visible.sync="dialogTableVisibles"
      @close="closeDialog"
      width="70%"
      destroy-on-close
    >
      <el-table :data="tableData">
        <el-table-column type="index" width="50"></el-table-column>
        <el-table-column
          property="instId"
          label="流程编号"
          width="200"
          align="center"
        ></el-table-column>
        <el-table-column
          property="orgNo"
          label="商场组织编码"
          width="150"
          align="center"
        ></el-table-column>
        <el-table-column
          property="orgName"
          label="商场名称"
          width="150"
          align="center"
        ></el-table-column>
        <el-table-column
          property="classifySalesName"
          label="所属经销部"
          width="150"
          align="center"
        ></el-table-column>
        <el-table-column
          property="shopName"
          label="店面名称"
          width="150"
          align="center"
        ></el-table-column>
        <el-table-column
          property="shopAddress"
          label="店面详细地址"
          width="250"
          align="center"
        ></el-table-column>
        <el-table-column
          property="changeDt"
          label="整改时间"
          width="200"
          align="center"
        >
          <template v-slot="{ row }">
            <div class="cell" v-if="row.changeDt">
              {{ row.changeDt | dataFormat("YYYY-MM-DD HH:mm:ss") }}
            </div>
          </template>
        </el-table-column>
        <el-table-column
          property="changeType"
          label="整改类型"
          width="200"
          align="center"
        ></el-table-column>
        <el-table-column
          property="contractNo"
          label="合同号"
          width="200"
          align="center"
        ></el-table-column>
        <el-table-column
          property="productName"
          label="产品名称"
          width="150"
          align="center"
        ></el-table-column>
        <el-table-column
          property="productSeries"
          label="产品系列"
          width="150"
          align="center"
        ></el-table-column>
      </el-table>
      <el-pagination
        @size-change="getLists()"
        @current-change="getLists()"
        :current-page.sync="params.pageBean.page"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="params.pageBean.pageSize"
        :total="params.pageBean.total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </el-dialog>
  </div>
</template>

<script>
export default {
  props: {
    instId: String,
    dialogTableVisible: Boolean
  },
  data() {
    return {
      tableData: [],
      params: {
        pageBean: {
          page: 1,
          pageSize: 20
        }
      },
      dialogTableVisibles: false,
      loading: false
    };
  },
  methods: {
    getLists() {
      this.loading = true;
      this.params.querys = [
        {
          property: "inst.ID_",
          value: this.instId,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        }
      ];
      this.$store
        .dispatch("subsidyMarketing/getRectificationDeclareSample", this.params)
        .then(res => {
          if (res.status === 200) {
            this.tableData = res.data.data.rows;
            this.params.pageBean.total = res.data.data.total;
            this.loading = false;
          }
        });
    },
    closeDialog() {
      this.$emit("update:dialogTableVisible", false);
    }
  },
  watch: {
    dialogTableVisible(val, v) {
      this.dialogTableVisibles = val;
      if (val === true) {
        this.getLists();
      }
    }
  },
  created() {}
};
</script>

<style lang="scss" scoped>
::v-deep {
  .el-pagination {
    text-align: right;
    margin-top: 20px;
  }
}
</style>
