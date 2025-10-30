<template>
  <div>
    <el-dialog
      v-loading="loading"
      title="更改执行人"
      :visible.sync="dialogVisible"
      @close="cloeseDialog"
    >
      <el-form :model="form" :rules="rules" ref="changeHandlerForm" v-form>
        <el-form-item label="执行人:" label-width="140px" prop="businessName">
          <op-user-selector
            v-model="form.businessName"
            :append-to-body="true"
            checked-status-key="id"
            single
            :config="{
              id: 'form.businessId',
              name: 'form.businessName'
            }"
          />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="cloeseDialog">取 消</el-button>
        <el-button type="primary" @click="confirm()">确 定</el-button>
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
    changeTaskHandlerDialogVisible: {
      type: Boolean,
      default: false
    },
    taskIds: {
      type: Array,
      default: []
    },
    search: {
      type: Function,
      default: null
    }
  },
  setup(props, { emit }) {
    watch(
      () => props.changeTaskHandlerDialogVisible,
      (newVal, oldVal) => {
        dialogVisible.value = newVal;
      }
    );
    const cloeseDialog = () => {
      emit("update:changeTaskHandlerDialogVisible", false);
    };
    let form = ref({
      businessName: "",
      businessId: ""
    });
    let dialogVisible = ref(false);
    let loading = ref(false);
    const rules = {
      businessName: [
        { required: true, message: "请选择执行人", trigger: "blur" }
      ]
    };
    const changeHandlerForm = ref(null);
    const confirm = () => {
      changeHandlerForm.value.validate(valid => {
        if (valid) {
          loading.value = true;
          let params = {
            ...form.value,
            ids: props.taskIds
          };
          consumerSalesService
            .changeInsideHandler(params)
            .then(res => {
              if (res.status === 200 && res.data.status) {
                Message.success("操作成功");
                setTimeout(() => {
                  props.search();
                  loading.value = false;
                  cloeseDialog();
                }, 2000);
              } else {
                loading.value = false;
              }
            })
            .finally(() => {});
        }
      });
    };

    return {
      cloeseDialog,
      form,
      dialogVisible,
      confirm,
      loading,
      rules,
      changeHandlerForm
    };
  }
});
</script>

<style lang="scss" scoped></style>
