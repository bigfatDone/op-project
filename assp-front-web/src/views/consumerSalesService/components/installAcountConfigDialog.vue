<template>
  <div>
    <el-dialog
      title="安装/保外维修结算配置"
      :visible.sync="visiable"
      destroy-on-close
      v-loading="loading"
    >
      <el-form
        :model="accountConfig"
        ref="accountConfigForm"
        :rules="rules"
        label-width="160px"
      >
        <el-form-item label="物料名称" prop="materielName">
          <el-input
            style="width: 250px"
            @click.native="openMaterial"
            v-model="accountConfig.materielName"
            placeholder="请选择物料名称"
            type="text"
            readonly="readonly"
            suffix-icon="el-icon-s-goods"
            class="material"
          ></el-input>
        </el-form-item>
        <el-form-item label="是否当前承担" prop="currentYear">
          <el-select
            style="width: 250px"
            clearable
            v-model="accountConfig.currentYear"
            placeholder="请选择"
          >
            <el-option label="是" value="1"></el-option>
            <el-option label="否" value="0"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="收益承担部门" prop="profitDepartName">
          <el-input
            style="width: 250px"
            @click.native="openBenefitDept"
            v-model="accountConfig.profitDepartName"
            placeholder="请选择收益承担部门"
            type="text"
            readonly="readonly"
            suffix-icon="el-icon-s-ticket"
            class="material"
          ></el-input>
        </el-form-item>
        <el-form-item label="承担部门组织" prop="profitOrgName">
          <span>{{ accountConfig.profitOrgName }}</span>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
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
      <k3MaterialList ref="k3MaterialList" @getData="getData"></k3MaterialList>
      <benefitDeptList
        ref="benefitDeptList"
        @getData="getBenefitDeptData"
      ></benefitDeptList>
    </el-dialog>
    <el-dialog
      title="失效结算配置"
      :visible.sync="visiableExpire"
      destroy-on-close
      v-loading="expireLoading"
    >
      <el-form
        :model="expireConfig"
        ref="expireConfigForm"
        :rules="expireRules"
        label-width="160px"
      >
        <el-form-item label="备注" prop="invalidRemark">
          <el-input
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
            v-model="expireConfig.invalidRemark"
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
import k3MaterialList from "./k3MaterialList";
import benefitDeptList from "./benefitDeptList";

export default defineComponent({
  components: {
    k3MaterialList,
    benefitDeptList
  },
  props: {},
  setup(props, { emit }) {
    const { $refs } = proxyGetCurrentInstance();
    const visiable = ref(false);
    const loading = ref(false);
    const accountConfig = ref({
      materielName: "",
      materielCode: "",
      currentYear: "",
      profitDepartName: "",
      profitDepartCode: "",
      profitOrgName: "",
      profitOrgCode: "",
      remark: ""
    });
    const k3MaterialList = ref(null);
    const benefitDeptList = ref(null);
    let accountConfigForm = ref(null);
    const rules = {
      materielName: [
        { required: true, message: "请选择物料名称", trigger: "change" }
      ],
      currentYear: [
        { required: true, message: "请选择是否当年承担", trigger: "change" }
      ],
      profitDepartName: [
        { required: true, message: "请选择收益承担部门", trigger: "change" }
      ]
    };

    const openDialog = () => {
      visiable.value = true;
    };
    const openMaterial = () => {
      k3MaterialList.value.openDialog();
    };
    const getData = val => {
      accountConfig.value.materielName = val.fName;
      accountConfig.value.materielCode = val.fNumber;
    };
    const openBenefitDept = () => {
      benefitDeptList.value.openDialog();
    };
    const getBenefitDeptData = val => {
      accountConfig.value.profitDepartName = val.fName;
      accountConfig.value.profitDepartCode = val.fNumber;
      accountConfig.value.profitOrgName = val.fUseOrgIdFName;
      accountConfig.value.profitOrgCode = val.fUseOrgIdFNumber;
    };
    const handleConfig = () => {
      accountConfigForm.value.validate(valid => {
        if (valid) {
          loading.value = true;
          consumerSalesService
            .createBpmConfList(accountConfig.value)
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
      invalidRemark: ""
    });
    const expireLoading = ref(false);
    const expireRules = {
      invalidRemark: [
        { required: true, message: "请输入失效备注", trigger: "blur" }
      ]
    };
    const openExpireDialog = data => {
      visiableExpire.value = true;
      expireData.value = Object.assign({}, data);
      expireConfig.value.id = data.id;
    };
    const handleExpireConfig = () => {
      expireConfigForm.value.validate(valid => {
        if (valid) {
          expireLoading.value = true;
          consumerSalesService
            .expireBpmConfList([expireConfig.value])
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
      k3MaterialList,
      benefitDeptList,
      accountConfigForm,
      rules,
      openDialog,
      openMaterial,
      openBenefitDept,
      getData,
      getBenefitDeptData,
      handleConfig,
      visiableExpire,
      expireConfigForm,
      expireConfig,
      expireLoading,
      expireRules,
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
</style>
