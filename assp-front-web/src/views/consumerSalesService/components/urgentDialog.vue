<template>
  <el-dialog
    title="催办"
    :visible.sync="visible"
    top="25vh"
    width="500px"
    :before-close="handleClose"
  >
    <el-form :model="form" :rules="rules" ref="formRef">
      <div style="color: red">请谨慎操作，催办会影响服务商网点考核！</div>
      <el-form-item prop="urgentReason">
        <el-input
            v-model="form.urgentReason"
            type="textarea"
            placeholder="请输入催办备注"
            :rows="4"
            show-word-limit
            maxlength="300"
          >
          </el-input>
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer" style="text-align: center;">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="handleUrgent">催 办</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { defineComponent, ref, onMounted } from "@vue/composition-api";
import { Message, MessageBox } from "element-ui";
import consumerSalesService from "@/api/consumerSalesService";
export default defineComponent({
  setup(props, { emit }) {
    const form = ref({
      urgentReason: ''
    });
    const visible = ref(false);
    const formRef = ref(null);
    const orderData = ref({});
    const rules = ref({
      urgentReason: [
        { required: true, message: "请输入催办原因", trigger: "change" }
      ]
    });
    const handleClose = () => {
      visible.value = false;
      formRef.value.resetFields();
    };
    const openDialog = (data) => {
      visible.value = true;
      orderData.value = data;
    };
    const handleUrgent = () => {
      formRef.value.validate((valid) => {
        if (valid) {
          const messageHtml = `
            <div>
              <div>确认对 <span style="color: #f08519">${orderData.value.supplierName} ${orderData.value.supplierId}</span> 进行催办吗？</div>
              <div>催办会影响服务商网点考核</div>
            </div>
          `;  
          MessageBox.confirm('确定催办吗？', '系统提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning',
            dangerouslyUseHTMLString: true,
            message: messageHtml
          }).then(() => {
            consumerSalesService.urgentCollaborativeOrder({
              spCode: orderData.value.supplierId,
              no: orderData.value.supplierOrderNo,
              businessNo: orderData.value.orderNo || orderData.value.serviceTicketNo,
              remark: form.value.urgentReason
            }).then(res => {
              if (res.status && res.data.status) {
                Message.success('催办成功');
                visible.value = false;
              } else {
                MessageBox.alert(res.data.message);
              }
            });
          });
        }
      });
    };
    return {
      form,
      visible,
      rules,
      formRef,
      orderData,
      handleClose,
      openDialog,
      handleUrgent
    };
  }
});
</script>