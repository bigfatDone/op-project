<template>
  <el-dialog
    title="编辑模板"
    :visible="dialogVisible"
    :before-close="beforeClose"
    width="50%"
    append-to-body
  >
    <el-form>
      <ht-form-item label="别名">
        <ht-input v-model="data.alias" :disabled="true" />
      </ht-form-item>
      <ht-form-item label="模板内容">
        <ht-input
          type="textarea"
          v-model="data.template"
          :autosize="{ minRows: 25, maxRows: 25 }"
        />
      </ht-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="save" type="primary">保存</el-button>
      <el-button @click="close">返回</el-button>
    </div>
  </el-dialog>
</template>

<script>
import form from "@/api/form.js";
export default {
  props: {
    id: String
  },
  data() {
    return {
      dialogVisible: false,
      data: {}
    };
  },
  methods: {
    beforeClose() {
      this.dialogVisible = false;
    },
    handleOpen() {
      this.dialogVisible = true;
      this.$nextTick(() => {
        form.getQueryViewTemplate(this.id).then(response => {
          this.data = response;
        });
      });
    },
    save() {
      form.saveQueryViewTemplate(this.id, this.data.template).then(response => {
        if (response.state) {
          this.$message({ message: response.message, type: "success" });
          this.close();
        } else {
          this.$message.error(response.message);
        }
      });
    },
    close() {
      this.dialogVisible = false;
    }
  }
};
</script>

<style scoped></style>
