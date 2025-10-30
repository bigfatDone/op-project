<template>
  <el-dialog
    title="请选择导出范围"
    :visible.sync="visible"
    width="500px"
    :before-close="handleClose"
  >
    <el-form :model="form" :rules="rules" label-width="120px" ref="formRef">
      <el-form-item label="单据创建时间：" prop="createTimes">
        <el-date-picker
            style="width:300px;"
            class="createTimes"
            v-model="form.createTimes"
            value-format="timestamp"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="selectedExpectTime"
          >
          </el-date-picker>
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer" style="text-align: center;">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="handleExport">导 出</el-button>
      <div style="color: #606266;font-size: 12px;margin-top: 10px;">
        只能导出200天以内的数据
      </div>
    </div>
  </el-dialog>
</template>

<script>
import { defineComponent, ref, onMounted } from "@vue/composition-api";
import { Message } from "element-ui";
export default defineComponent({
  setup(props, { emit }) {
    const form = ref({
      createTimes: []
    });
    const visible = ref(false);
    const formRef = ref(null);
    const rules = ref({
      createTimes: [
        { required: true, message: "请选择单据创建时间", trigger: "change" }
      ]
    });
    const handleClose = () => {
      visible.value = false;
      formRef.value.resetFields();
    };
    const openDialog = (createTimes) => {
      visible.value = true;
      if (createTimes) {
        form.value.createTimes = createTimes;
      } else {
        let date = new Date();
        let year = date.getFullYear();
        form.value.createTimes = [new Date(year, 0, 1).getTime(), new Date(year, 5, 1).getTime() - 1];
      }
    };
    const handleExport = () => {
      formRef.value.validate((valid) => {
        if (valid) {
          if (form.value.createTimes[1] - form.value.createTimes[0] > 200 * 24 * 60 * 60 * 1000) {
            Message.error("只能导出200天以内的数据！请调整");
            return;
          }
          emit("exportData", form.value.createTimes);
          handleClose();
        }
      });
    };
    const selectedExpectTime = val => {
      if (val !== null && form.value.createTimes[1]) {
        form.value.createTimes[1] = form.value.createTimes[1] + 86399999;
      }
    };
    return {
      form,
      visible,
      rules,
      formRef,
      handleClose,
      openDialog,
      handleExport,
      selectedExpectTime
    };
  }
});
</script>