<template>
  <!-- 弹出层 -->
  <el-dialog title="系统提示" :visible.sync="showRuleChangeDialog" width="60%">
    <div>
      <p>{{ message }}</p>
      <p>请按制度要求的规则进行填报，点击"查看规则"详见后台维护的规则。</p>
    </div>
    <div slot="footer">
      <el-button type="primary" @click="cancelChange" plain>我知道了</el-button>
      <el-button type="primary" @click="viewRule">查看规则</el-button>
    </div>
  </el-dialog>
</template>
<script>
import { defineComponent, ref } from "vue-demi";
export default defineComponent({
  props: {
    formInstanceId: {
      type: String,
      default: ""
    },
    message: {
      type: String,
      default: ""
    }
  },
  setup(props, { emit }) {
    const showRuleChangeDialog = ref(true);

    function cancelChange() {
      emit("returnValue", false);
      closeDialog();
    }

    function acceptChange() {
      emit("returnValue", true);
      closeDialog();
    }

    function viewRule() {
      window.open(
        process.env.VUE_APP_PUMA_FRONT +
          `/form-center/rule-view-list?formInstanceId=${props.formInstanceId}`
      );
    }
    function closeDialog() {
      showRuleChangeDialog.value = false;
      emit("close");
    }

    return {
      showRuleChangeDialog,

      cancelChange,
      acceptChange,
      viewRule
    };
  }
});
</script>
