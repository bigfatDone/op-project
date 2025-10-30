<template>
  <el-dialog
    title=""
    :visible.sync="dialogVisible"
    width="width"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div>
      <el-input type="textarea" :rows="8" v-model="fieldString"></el-input>
    </div>
    <div slot="footer">
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="handleSubmit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
export default {
  props: ["fieldConfig"],
  data() {
    return {
      dialogVisible: true,
      fieldString: ""
    };
  },
  methods: {
    handleClose() {
      this.dialogVisible = false;
      this.$emit("close");
    },
    handleSubmit() {
      this.$emit("returnValue", JSON.parse(this.fieldString));
      this.handleClose();
    }
  },
  created() {
    this.fieldString = JSON.stringify(this.fieldConfig);
  }
};
</script>
