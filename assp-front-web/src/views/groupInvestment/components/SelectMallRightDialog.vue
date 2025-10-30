<template>
  <el-dialog
    title="请选择商场"
    :visible.sync="dialogVisible"
    append-to-body
    fullscreen
    destroy-on-close
  >
    <SelectMallRight :applyInfo="applyInfo" />
  </el-dialog>
</template>

<script>
import { defineComponent, ref } from "vue-demi";
import SelectMallRight from "./SelectMallRight.vue";

export default defineComponent({
  name: "SelectMallRightDialog",
  components: { SelectMallRight },
  setup() {
    // 控制弹窗显示
    const dialogVisible = ref(false);
    const applyInfo = ref({});
    // 提供给父组件的打开弹窗方法
    const openPage = (data) => {
      dialogVisible.value = true;
      applyInfo.value = data;
    };
    return {
      dialogVisible,
      openPage,
      applyInfo
    };
  }
});
</script>

<style scoped>
/* 可以添加样式 */
</style>
