<template>
  <el-dialog
    width="35%"
    title="编辑审核人"
    :visible="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="handleClose"
  >
    <el-row style="marginTop: 10px;">
      <el-col :span="4" class="edit-approce-label-style">
        业务审核：
      </el-col>
      <el-col :span="18">
        <eip-user-selector
          class="user-input"
          :appendToBody="true"
          v-model="user.businessApprover"
          :canConfirm="true"
          :config="{ id: 'user.businessApproverId' }"
        />
      </el-col>
    </el-row>
    <div style="text-align: center;margin-top: 40px;">
      <el-button @click="handleClose" size="mini">取消</el-button>
      <el-button type="primary" @click="handleSubmit" size="mini"
        >确定</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
import subsidyMarketing from "@/api/subsidyMarketing";
export default {
  props: ["approveUser", "id"],
  data() {
    return {
      dialogVisible: true,
      user: {
        businessApprover: "",
        businessApproverId: ""
      }
    };
  },
  mounted() {
    if (this.approveUser) {
      if (
        this.approveUser.businessApproverId &&
        this.approveUser.businessApproverId.length > 0
      ) {
        this.user.businessApprover = this.approveUser.businessApprover;
        this.user.businessApproverId = this.approveUser.businessApproverId;
      }
    }
  },
  methods: {
    handleClose() {
      this.dialogVisible = false;
      this.$emit("close");
    },
    async handleSubmit() {
      const res = await subsidyMarketing.saveApprover({
        ...this.user,
        id: this.id
      });
      this.$emit("returnValue", { isEdit: true });
      this.handleClose();
    }
  }
};
</script>
<style lang="postcss">
.edit-approce-label-style {
  text-align: right;
  padding-right: 8px;
  padding-top: 5px;
}
</style>
