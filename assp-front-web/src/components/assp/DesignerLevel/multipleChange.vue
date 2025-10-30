<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    @close="resetForm()"
    width="716px"
  >
    <el-form
      :model="formData"
      :rules="rules"
      ref="formData"
      label-width="100px"
      class="demo-formData"
    >
      <el-form-item label="调整等级" prop="level">
        <el-select v-model="formData.level" placeholder="请选择调整等级">
          <el-option
            v-for="(item, index) in levels"
            :label="item.value"
            :value="item.key"
            :key="index"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="调整原因" prop="reason">
        <el-input
          type="textarea"
          maxlength="200"
          :autosize="{ minRows: 5, maxRows: 8 }"
          placeholder="请输入调整原因"
          v-model="formData.reason"
          show-word-limit
        >
        </el-input>
      </el-form-item>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button @click="resetForm()">取 消</el-button>
      <el-button type="primary" @click="submitForm()">确 定</el-button>
    </span>
  </el-dialog>
</template>
<script>
import designerLevel from "@/api/designerLevel";
export default {
  props: {
    levels: {
      type: Array,
      default() {
        return [];
      }
    }
  },
  data() {
    return {
      dialogVisible: false,
      formData: {
        level: "",
        reason: ""
      },
      oriLevel: "",
      title: "调整设计师等级",
      type: 0,
      rules: {
        level: [
          { required: true, message: "请选择调整等级", trigger: "change" }
        ],
        reason: [{ required: true, message: "请输入调整原因", trigger: "blur" }]
      },
      ids: []
    };
  },
  methods: {
    openPage(type, data) {
      if (type == 1) {
        this.title = "批量调整设计师分级";
        this.oriLevel = "";
        this.ids = data.map(item => {
          return item.id;
        });
      } else {
        this.title = "调整设计师等级";
        this.oriLevel = data.level;
        this.ids = [data.id];
      }
      this.type = type;
      this.dialogVisible = true;
    },
    submitForm() {
      this.$refs.formData.validate(valid => {
        if (valid) {
          if (this.oriLevel == this.formData.level) {
            this.$message({
              message: "请选择不同的等级",
              type: "warning"
            });
          } else {
            this.updatedata();
          }
        } else {
          this.$message.warning("填写信息有误，请检查！");
          return false;
        }
      });
    },
    updatedata() {
      const loading = this.$loading({
        lock: true,
        text: "调整中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      let params = {
        adjustRank: this.formData.level,
        adjustReason: this.formData.reason,
        reportIdList: this.ids
      };
      designerLevel
        .adjustLevel(params)
        .then(res => {
          if (res.status) {
            this.$message.success("调整成功!");
            this.dialogVisible = false;
            this.$emit("refresh");
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    resetForm() {
      this.$refs.formData.resetFields();
      this.dialogVisible = false;
    }
  }
};
</script>
