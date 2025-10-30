<template>
  <div>
    <el-dialog
      title="申请内务支持"
      :visible.sync="visiable"
      @close="cloeseDialog"
      destroy-on-close
    >
      <el-form :model="form" ref="applySupportForm" :rules="rules">
        <el-form-item label="说明缘由或希望如何解决" prop="msgContent">
          <el-input
            type="textarea"
            maxlength="500"
            :rows="3"
            show-word-limit
            v-model="form.msgContent"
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
import { Message, MessageBox } from "element-ui";

export default defineComponent({
  props: {
    applySupportDialogVisible: {
      type: Boolean,
      default: false
    },
    orderId: {
      type: String,
      default: ""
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
      () => props.applySupportDialogVisible,
      (newVal, oldVal) => {
        visiable.value = newVal;
      }
    );
    const cloeseDialog = () => {
      emit("update:applySupportDialogVisible", false);
    };
    let form = ref({});
    let visiable = ref(false);
    let applySupportForm = ref(null);
    const rules = {
      // msgContent: [
      //   { required: true, message: "请输入问题缘由", trigger: "blur" }
      // ]
    };

    const insideUpgrade = () => {
      applySupportForm.value.validate(valid => {
        if (valid) {
          let params = {
            orderId: props.orderId,
            msgContent: form.value.msgContent
          };
          consumerSalesService
            .insideUpgrade(params)
            .then(res => {
              if (res.status === 200 && res.data.status) {
                setTimeout(() => {
                  Message.success("操作成功");
                  cloeseDialog();
                  props.serveDetalisGetData();
                  props.processingRecordGetData();
                  let innerUsers = res.data.data
                    .map(item => item.name)
                    .join(",");
                  if (innerUsers.length) {
                    MessageBox.alert(
                      `集团人员: ${innerUsers} 已收到待办，请等待其处理~`,
                      "提交至集团",
                      {
                        dangerouslyUseHTMLString: true,
                        confirmButtonText: "我知道了"
                      }
                    );
                  }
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
      insideUpgrade,
      rules,
      applySupportForm,
      visiable
    };
  }
});
</script>

<style lang="scss" scoped></style>
