<template>
  <el-dialog
    width="60%"
    :modal="false"
    title="查看审批记录"
    :visible.sync="dialogVisible"
  >
    <el-table :data="list" v-loading="loading">
      <el-table-column type="index" label="序号" width="55"></el-table-column>
      <el-table-column property="versionNo" label="版本号"></el-table-column>
      <el-table-column property="creator" label="操作人"></el-table-column>
      <el-table-column
        property="approveOpinion"
        label="处理意见"
        :show-overflow-tooltip="true"
        width="250"
      ></el-table-column>
      <el-table-column property="approveAction" label="处理情况" width="200">
        <template slot-scope="scope">
          <span v-if="scope.row.approveAction === 'approve'">同意</span>
          <span v-else-if="scope.row.approveAction === 'backToStart'"
            >驳回发起</span
          >
          <span v-else-if="scope.row.approveAction === 'backToConfirm'"
            >驳回业务确认</span
          >
          <span v-else-if="scope.row.approveAction === 'reject'">驳回</span>
          <span v-else>提交审核</span>
        </template></el-table-column
      >
      <el-table-column property="createDt" label="操作时间"></el-table-column>
      <el-table-column
        property="attachment"
        label="制度凭证附件"
        width="150"
        align="center"
      >
        <template slot-scope="scope">
          <el-button
            type="text"
            @click="handleViewAtt(scope.row)"
            v-if="isAttacment(scope.row)"
            >查看</el-button
          >
        </template></el-table-column
      >
      <el-table-column
        property="operate"
        label="操作"
        width="150"
        v-if="isCompare"
      >
        <template slot-scope="scope">
          <el-button type="text" @click="handleClickJump(scope.row)"
            >查看比对</el-button
          >
        </template></el-table-column
      >
    </el-table>
  </el-dialog>
</template>
<script>
import ViewAttachment from "@/views/marketSubsidy/components/ViewAttachment";
export default {
  name: "ApproveList",
  data() {
    return {
      dialogVisible: false,
      id: "",
      loading: false,
      list: [],
      type: "", // 单个 或者 全部
      isCompare: false
    };
  },
  components: {},
  methods: {
    onShow(data) {
      this.dialogVisible = true;
      this.id = data.id;
      this.type = data.type;
      this.isCompare = data.isCompare;
      this.getApproveListById();
    },
    handleClose() {
      this.dialogVisible = false;
    },
    getApproveListById() {
      const params = { id: this.id };
      this.loading = true;
      this.$store
        .dispatch(
          `subsidyMarketing/${
            this.type == "one" ? "getApproveListById" : "getAllApproveListById"
          }`,
          params
        )
        .then(res => {
          this.loading = false;
          if (res.status) {
            this.list = res.data.data;
          }
        })
        .catch(err => {
          this.loading = false;
          this.$message.error("接口请求异常");
        });
    },
    handleClickJump(row) {
      const { projectId, formKey } = row;
      let query = { projectId, formKey };
      this.$router.push({
        name: `marketSubsidyVersionDiff`,
        query
      });
    },
    isAttacment(row) {
      if (row.attachment && row.attachment.length > 10) {
        return true;
      }
      return false;
    },
    async handleViewAtt(row) {
      let remarks = await ViewAttachment({
        attachment: JSON.parse(row.attachment).map(item => {
          item.isDelete = false;
          return item;
        })
      });
    }
  },
  created() {},
  mounted() {}
};
</script>

<style lang="stylus" scoped>
.tips {
  text-align: center;
  color: grey;
}
</style>
