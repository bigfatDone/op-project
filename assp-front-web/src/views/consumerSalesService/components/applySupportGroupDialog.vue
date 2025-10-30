<template>
  <div>
    <el-dialog
      v-loading="loading"
      title="申请其他部门支持"
      :visible.sync="dialogVisible"
      @close="cloeseDialog"
    >
      <el-form :model="form" :rules="rules" ref="applySupportGroupForm" v-form>
        <el-form-item label="内务待处理人:" label-width="140px">
          <span>{{ insideMarketHandlerName }}</span>
        </el-form-item>
        <el-form-item label="其他部门待处理人:" label-width="140px" prop="name">
          <op-user-selector
            v-model="form.name"
            :append-to-body="true"
            checked-status-key="id"
            :config="{
              account: 'form.account',
              id: form.id,
              name: 'form.name'
            }"
          />
        </el-form-item>
        <el-form-item label="说明原因:" prop="msgContent">
          <el-input
            type="textarea"
            maxlength="300"
            :rows="3"
            show-word-limit
            v-model="form.msgContent"
          >
          </el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="cloeseDialog">取 消</el-button>
        <el-button type="primary" @click="applyOtherDepartmentSupport"
          >确 定</el-button
        >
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
    applySupportGroupDialogVisible: {
      type: Boolean,
      default: false
    },
    insideMarketHandlerName: {
      type: String,
      default: ""
    },
    orderId: {
      type: String,
      default: ""
    },
    correlationFlowGetData: {
      type: Function,
      default: null
    },
    serveDetalisGetData: {
      type: Function,
      default: null
    },
    processingRecordGetData: {
      type: Function,
      default: null
    }
  },
  setup(props, { emit }) {
    watch(
      () => props.applySupportGroupDialogVisible,
      (newVal, oldVal) => {
        dialogVisible.value = newVal;
      }
    );
    const cloeseDialog = () => {
      emit("update:applySupportGroupDialogVisible", false);
    };
    let form = ref({
      account: "",
      msgContent: "",
      name: ""
    });
    let dialogVisible = ref(false);
    let loading = ref(false);
    let user = ref([]);
    const rules = {
      msgContent: [{ required: true, message: "请输入原因", trigger: "blur" }],
      name: [
        { required: true, message: "请选择其他部门处理人", trigger: "blur" },
        {
          validator: function(rule, value, callback) {
            let data = value.split(",");
            let insideMarketHandlerName = props.insideMarketHandlerName.split(
              ","
            );
            let flage = false;
            data.forEach(item => {
              if (insideMarketHandlerName.some(val => val === item)) {
                flage = true;
              }
            });
            if (flage) {
              callback(new Error("其他部门待处理人不能和内务待处理人相同"));
            } else {
              callback();
            }
          },
          trigger: "blur"
        }
      ]
    };
    const applySupportGroupForm = ref(null);
    const applyOtherDepartmentSupport = () => {
      applySupportGroupForm.value.validate(valid => {
        if (valid) {
          loading.value = true;
          let params = {
            orderId: props.orderId,
            msgContent: form.value.msgContent,
            otherDepartmentHandleAccountList: form.value.account.split(",")
          };
          consumerSalesService
            .applyOtherDepartmentSupport(params)
            .then(res => {
              if (res.status === 200 && res.data.status) {
                Message.success("操作成功");
                setTimeout(() => {
                  props.serveDetalisGetData();
                  props.correlationFlowGetData();
                  props.processingRecordGetData();
                  loading.value = false;
                  cloeseDialog();
                }, 2000);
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
      applyOtherDepartmentSupport,
      loading,
      rules,
      applySupportGroupForm,
      user
    };
  }
});
</script>

<style lang="scss" scoped></style>
