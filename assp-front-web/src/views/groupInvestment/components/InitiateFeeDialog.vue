<template>
  <el-dialog
    title="发起费用"
    :visible.sync="dialogVisible"
    width="400px"
    :append-to-body="true"
    v-loading="loading"
  >
    <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
      <el-form-item label="费用类型" prop="feeType">
        <el-select
          v-model="form.feeType"
          @change="form.feeName = ''"
          placeholder="请选择费用类型"
        >
          <el-option
            v-for="item in feeTypes"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="费用名称" prop="feeName">
        <el-select v-model="form.feeName" placeholder="请选择费用名称">
          <el-option
            v-for="name in feeNames[form.feeType]"
            :key="name"
            :label="name"
            :value="name"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="dialogVisible = false">返回</el-button>
        <el-button type="primary" @click="submitForm">发起</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script>
import { defineComponent, ref, reactive } from "vue-demi";
import investment from "@/api/investment";
import { feeTypes, feeNames } from "../constract/dic";
import { Message } from "element-ui";

export default defineComponent({
  name: "InitiateFeeDialog",
  props: {
    scopeRow: {
      type: Object,
      default: () => ({})
    }
  },
  setup(props) {
    const dialogVisible = ref(false);
    const loading = ref(false);
    const formRef = ref(null);

    const form = reactive({
      feeType: "",
      feeName: ""
    });

    const rules = {
      feeType: [
        { required: true, message: "请选择费用类型", trigger: "change" }
      ],
      feeName: [
        { required: true, message: "请选择费用名称", trigger: "change" }
      ]
    };
    const openDialog = () => {
      if (formRef.value) {
        formRef.value.resetFields();
      }
      dialogVisible.value = true;
    };
    const submitForm = async () => {
      if (!formRef.value) return;
      formRef.value.validate(async valid => {
        if (valid) {
          loading.value = true;
          investment
            .feeOrderCreate({
              businessId: props.scopeRow.id,
              feeType: form.feeType,
              feeName: form.feeName
              // title:
              //   form.feeType === "RECEIVE"
              //     ? `${props.scopeRow.customerName}客户开具${form.feeName}收据申请`
              //     : `${props.scopeRow.customerName}客户支付${form.feeName}凭证申请`,
              // documentType: "电子收据",
              // documentBusinessType: "电子收据"
            })
            .then(rep => {
              if (rep.code === "100000" && rep.data.status) {
                Message.success("发起成功");
                dialogVisible.value = false;
                let urlParam =
                  form.feeType === "RECEIVE"
                    ? `pkg_code=ReceiptWriteOut&Sys=ASSP&Title=${props.scopeRow.customerName}客户开具${form.feeName}收据申请&ApplyID=${rep.data.data.id}`
                    : `pkg_code=PayWarrantForRefundNewBPM&Sys=ASSP&Title=${props.scopeRow.customerName}客户支付${form.feeName}凭证申请&ApplyID=${rep.data.data.id}`;
                window.open(
                  `${window.context.oa}/2016LBPM/CW/FY/BPMWorkStartForUser.aspx?${urlParam}&SystemCode=orgurl`,
                  "_blank"
                ); //2016LBPM/CW/FY/BPMWorkStartForUser.aspx?pkg_code=ReceiptWriteOut&Sys=ASSP&Title=
                //2016LBPM/CW/FY/BPMWorkStartForUser.aspx?pkg_code=PayWarrantForRefundNewBPM&Sys=ASSP&Title=
              }
            })
            .finally(() => {
              loading.value = false; // 结束
            });
        }
      });
    };

    return {
      dialogVisible,
      loading,
      form,
      rules,
      formRef,
      feeTypes,
      feeNames,
      submitForm,
      openDialog
    };
  }
});
</script>

<style scoped>
.dialog-footer {
  display: block;
  text-align: center;
}
</style>
