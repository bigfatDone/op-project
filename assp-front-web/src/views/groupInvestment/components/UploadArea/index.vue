<template>
  <el-dialog
    width="30%"
    title="导入"
    :visible.sync="uploadVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="() => handleClose()"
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
        label="所属事业部"
        style="padding-bottom: 10px;"
        prop="belongMarketClassify"
      >
        <el-select
          v-model="form.belongMarketClassify"
          placeholder="请选择"
          clearable
          filterable
        >
          <el-option
            v-for="item in belongClassifyList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="上传文件" prop="file">
        <el-upload
          class="upload"
          :action="''"
          :auto-upload="false"
          :on-change="handleFileChange"
          :on-remove="handleFileRemove"
          :limit="1"
          accept=".xlsx,.xls"
        >
          <el-button size="mini" type="primary" :disabled="!!form.file"
            >选择文件</el-button
          >
          <div slot="tip" class="el-upload__tip">只能上传Excel文件</div>
        </el-upload>
      </el-form-item>
    </el-form>
    <div style="text-align: center;padding-top: 10px;">
      <el-button size="mini" @click="handleClose()">取消</el-button>
      <el-button type="primary" @click="handleSubmit()" size="mini"
        >确定导入</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
export default {
  props: {
    uploadVisible: {
      type: Boolean,
      default: true
    },
    belongClassifyList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      form: {
        belongMarketClassify: "",
        belongMarketClassifyName: "",
        file: null
      },
      rules: {
        belongMarketClassify: [
          { required: true, message: "请选择所属事业部", trigger: "blur" }
        ],
        file: [{ required: true, message: "请上传文件", trigger: "blur" }]
      }
    };
  },
  methods: {
    showDialog() {
      Object.assign(this.form, {
        belongMarketClassify:
          this.belongClassifyList.length == 1
            ? this.belongClassifyList[0].value
            : "",
        belongMarketClassifyName: "",
        file: null
      });
    },

    handleFileChange(file) {
      let array = file.name.split(".");
      let ext = array[array.length - 1].toLocaleLowerCase();
      if (ext != "xlsx" && ext != "xls") {
        this.$message.error("请上传xlsx或xls文件");
        return;
      }
      this.form.file = file.raw;
    },

    handleFileRemove() {
      this.form.file = null;
    },
    handleClose() {
      this.$emit("update:uploadVisible", false);
    },
    handleSubmit() {
      this.$refs.form.validate(valid => {
        if (valid) {
          const peek = this.belongClassifyList.find(
            item => item.value === this.form.belongMarketClassify
          );
          this.form.belongMarketClassifyName = peek.label;
          this.$emit("uploadSubmit", this.form);
          this.handleClose();
        }
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.upload {
  .el-upload__tip {
    color: #909399;
    font-size: 12px;
    margin-top: 7px;
  }
}
</style>
