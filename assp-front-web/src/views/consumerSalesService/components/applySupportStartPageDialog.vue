<template>
  <div>
    <el-dialog
      title="申请内务支持"
      :visible.sync="visiable"
      @close="cloeseDialog"
      destroy-on-close
    >
      <el-form :model="form" ref="applySupportForm" :rules="rules">
        <el-form-item
          label="说明缘由或希望如何解决"
          prop="upgradeMsg"
          class="upgradeMsg"
        >
          <el-input
            type="textarea"
            maxlength="500"
            :rows="3"
            show-word-limit
            v-model="form.upgradeMsg"
          >
          </el-input>
        </el-form-item>
      </el-form>
      <div>集团营销内务将介入处理。</div>
      <div>是否确认继续申请？</div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="cloeseDialog">取 消</el-button>
        <el-button type="primary" @click="insideUpgrade">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, ref, watch } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import { Message } from "element-ui";

export default defineComponent({
  props: {
    applySupportStartPageDialogVisible: {
      type: Boolean,
      default: false
    }
  },
  setup(props, { emit }) {
    watch(
      () => props.applySupportStartPageDialogVisible,
      (newVal, oldVal) => {
        visiable.value = newVal;
      }
    );
    const cloeseDialog = () => {
      emit("update:applySupportStartPageDialogVisible", false);
    };
    let form = ref({
      submitType: "INNER",
      upgradeMsg: ""
    });
    let visiable = ref(false);
    let applySupportForm = ref(null);
    const rules = {
      // upgradeMsg: [
      //   { required: true, message: "请输入问题缘由", trigger: "blur" }
      // ]
    };

    const insideUpgrade = () => {
      applySupportForm.value.validate(valid => {
        if (valid) {
          sendData();
        }
      });
    };
    const sendData = () => {
      emit("sendApplySupportStartPageInfo", form.value);
      cloeseDialog();
    };
    return {
      cloeseDialog,
      form,
      insideUpgrade,
      rules,
      applySupportForm,
      visiable,
      sendData
    };
  }
});
</script>

<style lang="scss" scoped></style>
