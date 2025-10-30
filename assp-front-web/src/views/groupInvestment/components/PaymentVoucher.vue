<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="500px"
    :show-close="true"
    append-to-body
    destroy-on-close
  >
    <!-- 动态渲染凭证链接 -->
    <div v-for="(url, index) in dataUrls" :key="index" class="voucher-link">
      <a :href="url" target="_blank">凭证{{ index + 1 }}</a>
    </div>
  </el-dialog>
</template>

<script>
import { defineComponent, ref } from "vue-demi";
export default defineComponent({
  setup() {
    const dialogVisible = ref(false);
    const title = ref("付款凭证");
    const dataUrls = ref([]);

    function openDialog(type, data) {
      // 修复变量命名冲突
      let dialogTitle = type === "preview" ? "预览" : "下载";
      dialogTitle += data.feeType === "RECEIVE" ? "支付凭证" : "收据凭证";
      title.value = dialogTitle; // 正确更新响应式标题

      try {
        const receiptUrl = JSON.parse(data.receiptUrl || data.bankReceiptUrl);
        dataUrls.value =
          type === "preview"
            ? receiptUrl.previewUrl || []
            : receiptUrl.downloadUrl || [];
      } catch (e) {
        console.error("Invalid receiptUrl format:", e);
        dataUrls.value = [];
      }

      dialogVisible.value = true;
    }

    return { dialogVisible, title, dataUrls, openDialog };
  }
});
</script>

<style scoped>
.voucher-link {
  display: inline-block;
  margin: 0 20px 15px 0;
}
</style>
