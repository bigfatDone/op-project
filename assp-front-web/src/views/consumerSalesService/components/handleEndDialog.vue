<template>
  <el-dialog
    v-if="dialogVisible === true"
    title="完结"
    :visible.sync="dialogVisible"
    @close="cloeseDialog"
    append-to-body
    width="420px"
  >
    <el-input
      v-model="comment"
      placeholder="请输入完结备注"
      rows="4"
      maxlength="300"
      show-word-limit
      type="textarea"
    />
    <div class="tipText">您输入的完结备注，客户和经销商都能看到此内容。</div>
    <div class="tipText">完结后此单不能做任何操作也不能回复，确认继续?</div>
    <div slot="footer" class="dialog-footer">
      <el-button @click="cloeseDialog">取 消</el-button>
      <el-button type="primary" @click="submitComment">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import { defineComponent, ref } from "@vue/composition-api";
import { Message } from "element-ui";
export default defineComponent({
  setup(props, { emit }) {
    const dialogVisible = ref(false);
    const comment = ref("");
    let orderData = {};
    const openPage = data => {
      comment.value = "";
      orderData = data;
      dialogVisible.value = true;
    };
    const submitComment = () => {
      if (!comment.value) {
        Message.warning("请输入完结备注");
        return;
      }
      emit("submitComment", comment.value);
      cloeseDialog();
    };
    const cloeseDialog = () => {
      dialogVisible.value = false;
    };
    return {
      openPage,
      comment,
      submitComment,
      cloeseDialog,
      dialogVisible
    };
  }
});
</script>
<style scoped>
.tipText {
  font-size: 12px;
  color: #888;
  line-height: 22px;
}
</style>
