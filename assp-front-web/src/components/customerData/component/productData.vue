<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    :modal="false"
    custom-class="right-dialog"
    @close="handleClose"
    :close-on-click-modal="false"
  >
    <div class="dialog-content">
      <el-form label-width="180px" label-position="left">
        <el-form-item
          v-for="(item, index) in heads"
          :key="index"
          :label="`${item.name}`"
        >
          <span class="custom-content">{{ data[item.colKey] }}</span>
        </el-form-item>
      </el-form>
    </div>
  </el-dialog>
</template>

<script>
export default {
  data() {
    return {
      data: {},
      heads: [],
      title: "",
      dialogVisible: false
    };
  },
  methods: {
    openDialog(data, title) {
      const dataWarp = data
        ? typeof data === "string"
          ? JSON.parse(data)
          : data
        : {};
      this.data = dataWarp.data || {};
      this.heads = dataWarp.heads || [];
      this.title = title;
      this.dialogVisible = true;
    },
    handleClose() {
      console.log("弹窗已关闭");
    }
  }
};
</script>

<style lang="scss" scoped>
// 自定义弹窗样式
::v-deep .right-dialog {
  position: fixed;
  right: 0;
  top: 0 !important;
  margin: 0 !important;
  height: 100vh;
  width: 600px;
  max-width: none;
  border-radius: 0;
  animation: slide-right 0.3s;

  .el-dialog__header {
    border-bottom: 1px solid #eee;
    padding: 15px 20px;
  }

  .el-dialog__body {
    padding: 10px;
    height: calc(100vh - 56px); // 减去 header 高度
    overflow-y: auto;
  }

  .dialog-title {
    font-size: 16px;
    font-weight: 600;
  }

  .close-btn {
    position: absolute;
    right: 20px;
    top: 15px;
    font-size: 24px;
    padding: 0;
  }
  .el-form-item {
    padding-left: 10px;
  }
  .el-form-item:hover {
    background-color: #eee;
  }
}
.custom-content {
  color: #000;
}

@keyframes slide-right {
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
}
</style>
