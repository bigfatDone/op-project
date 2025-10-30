<template>
  <el-dialog
    class="online-form-dialog"
    :visible.sync="dialogVisible"
    width="80%"
    @close="handleCancel"
    :close-on-click-modal="false"
  >
    <div>该申请存在规则不符的情况,且没有选择特批，确定提交吗？</div>
    <div v-if="html">
      <online-form
        ref="onlineForm"
        :html="html"
        :data="data"
        :permission="permission"
        :initFillData="true"
        :isView="true"
      />
    </div>
    <div class="btn-area">
      <el-button type="primary" @click="handleSave">提交</el-button>
      <el-button @click="handleCancel">取消</el-button>
    </div>
  </el-dialog>
</template>
<script>
import { setRuleErrorMsg } from "@oppein/op-web-form";
import flowCenter from "@/api/flowCenter";
export default {
  props: ["taskId", "formData", "errorInfo"],
  data() {
    return {
      dialogVisible: false,
      data: null,
      html: null,
      permission: null
    };
  },
  methods: {
    handleSave() {
      this.$emit("returnValue");
    },
    handleCancel() {
      this.dialogVisible = false;
      this.$emit("close");
    }
  },
  created() {
    flowCenter.getDetailByTaskId(this.taskId).then(res => {
      this.html = res.formHtml;
      const _permission = res.permission;
      for (let table in _permission.fields) {
        const bodef = _permission.fields[table];
        if (bodef) {
          for (var fname in bodef) {
            bodef[fname] = "r";
          }
        }
        _permission.fields[table] = bodef;
      }
      this.permission = _permission;
      if (this.permission) {
        this.permission.table = {};
        for (let key in this.permission.fields) {
          this.permission.table[key] = {
            add: true,
            del: true,
            hidden: false,
            required: false
          };
        }
      }
      this.data = this.formData;
    });
    this.dialogVisible = true;
  },
  mounted() {
    setTimeout(() => {
      setRuleErrorMsg(this.errorInfo);
    }, 500);
  }
};
</script>
<style lang="scss">
.online-form-dialog{
  .flow-action {
    position: fixed;
    bottom: 0;
    right: 0;
    width: calc(100% - 180px) !important;
  }
}
</style>
