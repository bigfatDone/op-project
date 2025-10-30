<template>
  <el-dialog
    title="选择导出的附件字段"
    :visible.sync="dialogVisible"
    width="60%"
    :before-close="handleClose"
    append-to-body
  >
    <el-container>
      <el-container>
        <el-main>
          <el-table
            :data="data"
            ref="multipleTable"
            @selection-change="handleSelectionChange"
            stripe
            border
            v-loading="loading"
            style="width: 100%"
          >
            <el-table-column type="selection" width="55"> </el-table-column>
            <el-table-column
              type="index"
              label="序号"
              width="50"
            ></el-table-column>
            <el-table-column prop="desc" label="表单字段"> </el-table-column>
            <el-table-column
              prop="modelDesc"
              label="模型字段"
            ></el-table-column>
          </el-table>
        </el-main>
      </el-container>
      <el-aside width="200px">
        <el-tag v-for="item in multipleSelection" :key="item.name" class="tag">
          {{ item.desc }}
        </el-tag>
      </el-aside>
    </el-container>
    <template #footer>
      <el-button style="margin-left: auto" @click="handleClose">取消</el-button>
      <el-button type="primary" @click="confirm">确定</el-button>
    </template>
  </el-dialog>
</template>

<script>
import asspFlow from "@/api/flow";
import miopFlowCenter from "@/api/flowCenter";
export default {
  name: "FieldsSelectDialog",
  data() {
    return {
      dialogVisible: false,
      loading: false,
      searchParams: {},
      data: [],
      multipleSelection: [],
      qry: {}
    };
  },

  methods: {
    show(row, qry) {
      this.searchParams = row;
      this.qry = qry;
      this.dialogVisible = true;
      this.getTable();
    },
    handleSelectionChange(val) {
      this.multipleSelection = val;
    },
    handleClose() {
      this.dialogVisible = false;
      this.data = [];
      this.multipleSelection = [];
    },
    async getTable() {
      this.loading = true;
      let formKey;
      const shopParams = {
        groupRelation: "AND",
        params: {},
        querys: [
          {
            property: "YEAR",
            value: this.searchParams.business_year,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          },
          {
            property: "TYPE",
            value: 1,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          },
          {
            property: "businessType",
            value: this.searchParams.business_type,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          },
          {
            property: "businessOnlineId",
            value: this.searchParams.belong_classify_type,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ]
      };
      const shopData = await miopFlowCenter.shopFlowSelectList(shopParams);
      if (shopData.rows && shopData.rows.length == 1) {
        formKey = shopData.rows[0].flowFormKey;
      }
      const res = await asspFlow.listFormAttachmentFields({ formKey });
      let { status, data } = res;
      if (status) {
        this.data = data.data;
      }
      this.loading = false;
    },
    async confirm() {
      this.loading = true;
      const downloadParams = {
        qry: this.qry,
        fields: this.multipleSelection.map(item => {
          delete item.modelDesc;
          return item;
        })
      };
      const data = await asspFlow.attachmentDownload(downloadParams);
      this.loading = false;
      this.handleClose();
      if (data.data.status) {
        this.$message.success(
          "任务正在下载，请在【集团营销补贴 - 附件下载管理】查看"
        );
        window.open(
          `${process.env.VUE_APP_ASSP_FRONT}/marketSubsidyFieldsList`
        );
      }
    }
  }
};
</script>

<style scoped>
.tag {
  margin: 6px;
  display: block;
}
</style>
