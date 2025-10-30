<template>
  <div>
    <el-dialog
      v-if="dialogVisible === true"
      title="系统提示"
      :visible.sync="dialogVisible"
      @close="cloeseDialog"
      append-to-body
    >
      <el-form :model="params" ref="replyForm" :rules="rules">
        <el-form-item
          label="最终处理方案:"
          label-width="120px"
          prop="processDescription"
        >
          <el-input
            v-model="params.processDescription"
            type="textarea"
            maxlength="200"
            :rows="3"
            show-word-limit
          >
          </el-input>
          <span>售服单解决后，客户将进行评价。是否确认已解决？</span>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="cloeseDialog">取 消</el-button>
        <el-button type="primary" @click="confirm">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, ref, watch } from "@vue/composition-api";

export default defineComponent({
  props: {
    processDescriptionDialogVisible: {
      type: Boolean,
      default: false
    },
    orderId: {
      type: String,
      default: ""
    },
    serverType: {
      type: String,
      default: ""
    }
  },
  setup(props, { emit }) {
    watch(
      () => props.processDescriptionDialogVisible,
      (newVal, oldVal) => {
        dialogVisible.value = newVal;
      },
      {
        deep: true
      }
    );
    const cloeseDialog = () => {
      emit("update:processDescriptionDialogVisible", false);
    };
    let form = {};

    let params = ref({
      processDescription: ""
    });
    const rules = {
      processDescription: [
        { required: true, message: "解决方案描述", trigger: "blur" }
      ]
    };
    const replyForm = ref(null);
    let dialogVisible = ref(false);
    const confirm = () => {
      replyForm.value.validate(valid => {
        if (valid) {
          emit("sentProcessDescription", params.value.processDescription);
          cloeseDialog();
        }
      });
    };
    return {
      cloeseDialog,
      form,
      params,
      confirm,
      rules,
      replyForm,
      dialogVisible
    };
  }
});
</script>

<style lang="scss" scoped></style>
