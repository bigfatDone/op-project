<template>
  <el-dialog
    width="30%"
    title="新增分销号码"
    :visible.sync="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="() => handleClose(false)"
  >
    <el-form
      :model="form"
      label-position="right"
      label-width="130px"
      ref="form"
      :rules="rules"
      style="padding-right: 50px;"
    >
      <el-form-item
        label="分销商号码"
        style="padding-bottom: 10px;"
        prop="distributorNumber"
      >
        <el-input
          placeholder="请输入分销商手机号码"
          v-model="form.distributorNumber"
        >
        </el-input>
      </el-form-item>
      <el-form-item
        label="分销商名称"
        style="padding-bottom: 10px;"
        prop="distributorName"
      >
        <el-input placeholder="请输入分销商名称" v-model="form.distributorName">
        </el-input>
      </el-form-item>
      <el-form-item
        label="商场编码"
        style="padding-bottom: 10px;"
        prop="orgNo"
        v-if="!isEmbed"
      >
        <el-input placeholder="请输入商场编码" v-model="form.orgNo"> </el-input>
      </el-form-item>
    </el-form>
    <div style="text-align: center;">
      <el-button size="mini" @click="handleClose(false)">取消</el-button>
      <el-button type="primary" size="mini" @click="handleSubmit(false)"
        >确定</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
import subsidyMarketing from "@/api/subsidyMarketing";
export default {
  props: {
    isEmbed: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      dialogVisible: false,
      form: {
        distributorNumber: "",
        distributorName: "",
        orgNo: ""
      },
      rules: {
        distributorNumber: [
          {
            required: true,
            message: "请输入分销商手机号码",
            pattern: /1[3-9]\d{9}/,
            trigger: "blur"
          }
        ],
        distributorName: [
          { required: true, message: "请输入分销商名称", trigger: "blur" }
        ],
        orgNo: [{ required: true, message: "请输入商场编码", trigger: "blur" }]
      }
    };
  },
  methods: {
    showDialog() {
      this.dialogVisible = true;
      const user = sessionStorage.getItem("currentUser");
      const iUser = JSON.parse(user);
      if (this.isEmbed && iUser.attributes) {
        this.form.orgNo = iUser.attributes.departmentNo;
      }
    },
    handleClose() {
      this.form = {
        distributorNumber: "",
        distributorName: "",
        orgNo: ""
      };
      this.dialogVisible = false;
    },
    handleSubmit() {
      this.$refs.form.validate(async valid => {
        if (valid) {
          const res = await subsidyMarketing.getmarketDetail({
            pageNo: 1,
            pageSize: 20,
            no: this.form.orgNo
          });
          if (res.data.status && res.data.data.records.length > 0) {
            const formData = {
              distributorNumber: this.form.distributorNumber,
              distributorName: this.form.distributorName,
              orgNo: this.form.orgNo,
              orgName: res.data.data.records[0].name,
              orgId: res.data.data.records[0].orgId
            };
            this.$emit("handleDataEmit", formData);
            this.handleClose();
          } else {
            this.$message.error(`${this.form.orgNo}商场编码不正确，请修改`);
          }
        }
      });
    }
  }
};
</script>

<style lang="scss" scoped></style>
