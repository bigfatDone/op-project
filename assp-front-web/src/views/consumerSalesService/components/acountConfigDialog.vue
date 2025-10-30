<template>
  <div>
    <el-dialog
      title="新增"
      :visible.sync="visiable"
      destroy-on-close
      v-loading="loading"
      width="35%"
    >
      <el-form
        :model="accountConfig"
        ref="accountConfigForm"
        :rules="rules"
        label-width="200px"
        class="accountForm"
      >
        <el-form-item label="一级品类" prop="firCategoryName">
          <el-input
            style="width: 250px"
            v-model="accountConfig.firCategoryName"
            type="text"
            maxlength="20"
          ></el-input>
        </el-form-item>
        <el-form-item label="二级品类" prop="secCategoryName">
          <el-input
            style="width: 250px"
            v-model="accountConfig.secCategoryName"
            type="text"
            maxlength="20"
          ></el-input>
        </el-form-item>
        <el-form-item label="厚度(mm毫米)" prop="thickness">
          <el-input-number
            style="width: 150px"
            v-model="accountConfig.thickness"
            :precision="1"
            :min="0.1"
            maxlength="20"
          ></el-input-number>
        </el-form-item>
        <el-form-item label="新板改制定价(单位：元/㎡)" prop="price">
          <el-input-number
            style="width: 150px"
            v-model="accountConfig.price"
            :precision="2"
            :min="0.01"
            maxlength="20"
          ></el-input-number>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            style="width: 350px"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
            v-model="accountConfig.remark"
            maxlength="50"
            show-word-limit
          >
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-button @click="visiable = false">取消</el-button>
          <el-button type="primary" @click="handleConfig">确定</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
    <el-dialog
      title="失效"
      :visible.sync="visiableExpire"
      destroy-on-close
      v-loading="expireLoading"
      width="35%"
    >
      <el-form :model="expireConfig" ref="expireConfigForm" label-width="180px">
        <el-form-item label="备注" prop="remark">
          <el-input
            type="textarea"
            style="width: 350px"
            :rows="3"
            placeholder="请输入备注"
            v-model="expireConfig.remark"
            maxlength="50"
            show-word-limit
          >
          </el-input>
        </el-form-item>
        <el-form-item>
          <div>失效后，数据不可恢复，确认失效 ？</div>
        </el-form-item>
        <el-form-item>
          <el-button @click="visiableExpire = false">取消</el-button>
          <el-button type="primary" @click="handleExpireConfig">确定</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, ref, watch } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import { Message } from "element-ui";
import { useRouter } from "@/hooks/useVueApi";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";

export default defineComponent({
  props: {},
  setup(props, { emit }) {
    const { $refs } = proxyGetCurrentInstance();
    const visiable = ref(false);
    const loading = ref(false);
    const accountConfig = ref({
      firCategoryName: "",
      secCategoryName: "",
      thickness: undefined,
      price: undefined,
      confStatus: "AVAILABLE",
      remark: ""
    });
    let accountConfigForm = ref(null);
    const rules = {
      firCategoryName: [
        { required: true, message: "请输入一级品类", trigger: "blur" }
      ],
      secCategoryName: [
        { required: true, message: "请输入二级品类", trigger: "blur" }
      ],
      thickness: [
        { required: true, message: "请输入厚度(mm毫米)", trigger: "blur" }
      ],
      price: [
        {
          required: true,
          message: "请输入新板改制定价(单位：元/㎡)",
          trigger: "blur"
        }
      ]
    };

    const openDialog = () => {
      Object.keys(accountConfig.value).forEach(key => {
        if (key !== "confStatus") accountConfig.value[key] = undefined;
      });
      visiable.value = true;
    };
    const handleConfig = () => {
      accountConfigForm.value.validate(valid => {
        if (valid) {
          loading.value = true;
          consumerSalesService
            .gaizCostConfigAdd(accountConfig.value)
            .then(res => {
              if (res.data.status) {
                Message.success("添加配置成功");
                visiable.value = false;
                emit("updataList");
              }
            })
            .finally(() => {
              loading.value = false;
            });
        }
      });
    };

    const visiableExpire = ref(false);
    const expireConfigForm = ref(null);
    const expireData = ref({});
    const expireConfig = ref({
      id: "",
      firCategoryName: "",
      secCategoryName: "",
      thickness: "",
      price: "",
      confStatus: "",
      remark: ""
    });
    const expireLoading = ref(false);
    const openExpireDialog = data => {
      visiableExpire.value = true;
      expireData.value = Object.assign({}, data);
      Object.keys(expireConfig.value).forEach(key => {
        expireConfig.value[key] = data[key];
      });
    };
    const handleExpireConfig = () => {
      expireConfigForm.value.validate(valid => {
        if (valid) {
          expireLoading.value = true;
          expireConfig.value.confStatus = "UNAVAILABLE";
          consumerSalesService
            .gaizCostConfigModify(expireConfig.value)
            .then(res => {
              if (res.data.status) {
                Message.success("该数据已失效");
                visiableExpire.value = false;
                emit("updataList");
              }
            })
            .finally(() => {
              expireLoading.value = false;
            });
        }
      });
    };

    return {
      loading,
      visiable,
      accountConfig,
      accountConfigForm,
      rules,
      openDialog,
      handleConfig,
      visiableExpire,
      expireConfigForm,
      expireConfig,
      expireLoading,
      openExpireDialog,
      handleExpireConfig
    };
  }
});
</script>

<style lang="scss" scoped>
.accountTips {
  color: red;
}
::v-deep .accountForm .el-form-item--small.el-form-item {
  margin-bottom: 18px !important;
}
</style>
