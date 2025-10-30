<template>
  <div>
    <el-dialog
      title="产品同步至外部服务商"
      :visible.sync="visiable"
      destroy-on-close
      v-loading="loading"
    >
      <el-form
        :model="goodsConfig"
        ref="goodsConfigForm"
        :rules="rules"
        label-width="160px"
      >
        <el-form-item>产品目前外部服务商为“匠多多” </el-form-item>
        <el-form-item label="产品名称" prop="skuName">
          <el-input
            style="width: 250px"
            @click.native="openProductName"
            v-model="goodsConfig.skuName"
            placeholder="请选择产品名称"
            type="text"
            readonly="readonly"
            suffix-icon="el-icon-search"
            class="material"
          >
          </el-input>
          <div style="color: #999; line-height: 20px">
            请输入跟【产商品】一致的产品名称，型号+产品名称，如“OP-L1006宝马银多功能落地晾衣架”
          </div>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleConfig"
            >同步至外部服务商</el-button
          >
        </el-form-item>
      </el-form>
      <productionModelDialog
        :productionModelDialogVisible.sync="productionModelDialogVisible"
        otherCategory="WYBZP"
        @sendProductionModelInfo="sendProductionModelInfo"
      ></productionModelDialog>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, ref, nextTick } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import { Message } from "element-ui";
import productionModelDialog from "@/views/consumerSalesService/components/productionModelDialog";

export default defineComponent({
  components: {
    productionModelDialog
  },
  props: {},
  setup(props, { emit }) {
    const visiable = ref(false);
    const loading = ref(false);
    const goodsConfig = ref({
      skuName: "",
      skuCode: "",
      serviceCode: "JDD"
    });
    const productionModelDialogVisible = ref(false);
    let goodsConfigForm = ref(null);
    const rules = {
      skuName: [
        { required: true, message: "请选择产品名称", trigger: "change" }
      ]
    };

    const openDialog = () => {
      visiable.value = true;
      nextTick(() => {});
    };
    const openProductName = () => {
      productionModelDialogVisible.value = true;
    };
    const handleConfig = () => {
      goodsConfigForm.value.validate(valid => {
        if (valid) {
          handleSyncGoods();
        }
      });
    };
    const handleSyncGoods = () => {
      loading.value = true;
      let ajaxParams = [];
      let serviceType = [1, 2];
      serviceType.forEach(item => {
        ajaxParams.push({ ...goodsConfig.value, serviceType: item });
      });
      consumerSalesService
        .syncSupplierServiceGoods(ajaxParams)
        .then(res => {
          if (res.data.status) {
            Message.success("产品同步成功");
            goodsConfigForm.value.resetFields();
          }
        })
        .finally(() => {
          visiable.value = false;
          loading.value = false;
        });
    };
    const sendProductionModelInfo = data => {
      goodsConfig.value.skuName = data.productName;
      goodsConfig.value.skuCode = data.productModel;
    };

    return {
      visiable,
      goodsConfig,
      productionModelDialogVisible,
      goodsConfigForm,
      rules,
      loading,
      openDialog,
      openProductName,
      handleConfig,
      sendProductionModelInfo
    };
  }
});
</script>

<style lang="scss" scoped>
.accountTips {
  color: red;
}
</style>
