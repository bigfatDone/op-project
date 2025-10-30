<template>
  <div class="audit-form">
    <el-form
      :model="formFiled"
      :rules="rules"
      ref="auditForm"
      label-width="120px"
      class="formFiled"
    >
      <el-row>
        <el-col :span="12">
          <el-form-item :label="`${des}按钮:`" prop="approveAction">
            <el-radio-group v-model="formFiled.approveAction">
              <el-radio label="approve">同意</el-radio>
              <el-radio label="backToStart">驳回发起</el-radio>
              <template v-if="data.status == 3">
                <el-radio label="backToConfirm">驳回业务确认</el-radio>
              </template>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态:">
            <span class="status-text">{{ statusList[data.status] }}</span>
            <el-button
              type="text"
              @click="onShowApproveList({ isCompare: true })"
              >查看{{des}}记录</el-button
            >
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="`${des}意见:`" prop="approveOpinion">
        <div class="opinion-wrap">
          <el-input
            type="textarea"
            v-model="formFiled.approveOpinion"
            maxlength="500"
            show-word-limit
          >
          </el-input>
          <div class="opinion-text">
            常用语：
            <el-button
              v-for="(text, index) in textList"
              :key="index"
              @click="onAddOpinion(text)"
              size="mini"
              >{{ text }}</el-button
            >
          </div>
        </div>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" size="small" @click="submitForm('auditForm')"
          >提交</el-button
        >
        <el-button
          type="primary"
          size="small"
          @click="onShowApproveList({ isCompare: true })"
          >查看比对</el-button
        >
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
import { Loading } from "element-ui";
import PageBus from "@/components/eipControl/bus/PageBus.js";

export default {
  name: "AuditForm",
  props: ["data"],
  components: {},
  data() {
    return {
      dialogVisible: false,
      formFiled: {
        approveAction: "",
        approveOpinion: ""
      },
      textList: ["同意", "驳回"],
      statusList: ["草稿", "待确认", "已审批", "待审批", "被驳回"],
      rules: {
        approveAction: [
          {
            required: true,
            validator: (rule, value, callback) => {
              if (value) {
                callback();
              } else {
                callback(new Error(`请选择${this.des}按钮`));
              }
            },
            trigger: "blur"
          }
        ],
        approveOpinion: [
          {
            required: true,
            validator: (rule, value, callback) => {
              if (value) {
                callback();
              } else {
                callback(new Error(`请选择${this.des}意见`));
              }
            },
            trigger: "blur"
          }
        ]
      }
    };
  },
  methods: {
    onAddOpinion(text) {
      this.formFiled.approveOpinion = text;
    },
    onShow() {
      this.dialogVisible = true;
      this.$refs["auditForm"] && this.$refs["auditForm"].resetFields();
    },
    onShowApproveList(params) {
      this.$emit("onShowApproveList", params);
    },
    handleClose() {
      this.dialogVisible = false;
    },
    submitForm(formName) {
      if (
        this.formFiled.approveAction === "approve" &&
        !this.formFiled.approveOpinion
      ) {
        this.formFiled.approveOpinion = "同意";
      }
      this.$refs[formName].validate(valid => {
        if (valid) {
          // this.$emit("submit", this.formFiled);
          const data = {
            projectId: this.$route.query.id,
            approveOpinion: this.formFiled.approveOpinion,
            approveAction: this.formFiled.approveAction
          };
          let loadingInstance = Loading.service({ fullscreen: true });
          this.$store
            .dispatch("subsidyMarketing/reviewProject", data)
            .then(res => {
              loadingInstance.close();
              if (res.status) {
                this.dialogVisible = false;
                this.$message.success(`${this.des}成功`);
                PageBus.$emit("listPage");
                this.$router.push({ name: "marketSubsidyList" }); // 返回列表页
              }
            });
        } else {
          console.log("error submit!!");
          return false;
        }
      });
    },
    resetForm(formName) {
      this.$refs[formName].resetFields();
      this.dialogVisible = false;
    }
  },
  computed: {
    des() {
      // return this.data.status == 1
      //   ? "审核"
      //   : this.data.status == 3
      //   ? "审批"
      //   : "";
      return "审批";
    }
  },
  created() {},
  mounted() {}
};
</script>

<style lang="stylus" scoped>
.opinion-wrap {
  border: 1px solid #DCDFE6;
  >>> .el-textarea__inner {
    border: none;
  }
  .opinion-text {
    background-color #f3f3f3
    padding-left 10px;
  }
}
.tips {
  text-align: center;
  color: grey;
}
.audit-form {
  border-radius: 20px;
  box-shadow: 10px -10px 25px #d9d9d9, -19px -19px 38px #ffffff;
  width:calc(100% - 200px);
  padding:0 10px;
  padding-top: 8px;
  position:fixed;
  bottom:0;
  right:0;
  background: #fff;
  z-index:100;
  .left {
    color #A30014
    text-shadow: 1px 0px 3px white;
    font-size 16px
  }
  .formFiled {
    width 100%
  }
  .status-text {
    margin-right 20px
  }
}
</style>
