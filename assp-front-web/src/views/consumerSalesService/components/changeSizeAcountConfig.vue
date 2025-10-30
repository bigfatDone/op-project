<template>
  <el-dialog
    :title="`${pageType ? '编辑' : '添加'}结算配置`"
    :visible.sync="visiable"
    destroy-on-close
    v-loading="loading"
    width="45%"
    class="changeSizeAcountConfig"
  >
    <el-form
      :model="accountConfig"
      ref="accountConfigForm"
      :rules="rules"
      label-width="160px"
    >
      <el-form-item label="所属业务" prop="businessType">
        <el-select
          style="width: 250px"
          v-model="accountConfig.businessType"
          placeholder="请选择"
        >
          <el-option label="快速改制" value="快速改制"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="业务主体" prop="businessEntity">
        <el-input
          placeholder="请输入业务主体"
          v-model="accountConfig.businessEntity"
          maxlength="50"
          show-word-limit
        >
        </el-input>
      </el-form-item>
      <el-form-item label="生产车间" prop="workshopName">
        <el-input
          placeholder="请输入生产车间"
          v-model="accountConfig.workshopName"
          maxlength="50"
          show-word-limit
        >
        </el-input>
      </el-form-item>
      <el-form-item label="车间编码" prop="workshopCode">
        <el-input
          placeholder="请输入车间编码"
          v-model="accountConfig.workshopCode"
          maxlength="50"
          show-word-limit
        >
        </el-input>
      </el-form-item>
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
          <el-option label="是" :value="1"></el-option>
          <el-option label="否" :value="0"></el-option>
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
      <el-form-item label="收益承担部门编码" prop="profitDepartCode">
        <span>{{ accountConfig.profitDepartCode }}</span>
      </el-form-item>
      <el-form-item label="承担部门组织" prop="profitOrgName">
        <el-input
          placeholder="请输入承担部门组织"
          v-model="accountConfig.profitOrgName"
          maxlength="50"
          show-word-limit
        >
        </el-input>
      </el-form-item>
      <el-form-item label="承担部门组织编码" prop="profitOrgCode">
        <el-input
          placeholder="请输入承担部门组织编码"
          v-model="accountConfig.profitOrgCode"
          maxlength="50"
          show-word-limit
        >
        </el-input>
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
        <el-button @click="visiable = false" style="margin-left: 30%;"
          >取消</el-button
        >
        <el-button type="primary" @click="handleConfig">确定</el-button>
      </el-form-item>
    </el-form>
    <k3MaterialList ref="k3MaterialList" @getData="getData"></k3MaterialList>
    <benefitDeptList
      ref="benefitDeptList"
      @getData="getBenefitDeptData"
    ></benefitDeptList>
  </el-dialog>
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
      workshopName: "",
      workshopCode: "",
      materielName: "",
      materielCode: "",
      currentYear: "",
      profitDepartName: "",
      profitDepartCode: "",
      profitOrgName: "",
      profitOrgCode: "",
      remark: "",
      bpmType: "CHARGE",
      status: "AVAILABLE",
      businessType: "快速改制",
      businessEntity: ""
    });
    const k3MaterialList = ref(null);
    const benefitDeptList = ref(null);
    let accountConfigForm = ref(null);
    const rules = {
      businessType: [
        { required: true, message: "请选择所属业务", trigger: "change" }
      ],
      businessEntity: [
        { required: true, message: "请输入业务主体", trigger: "blur" }
      ],
      workshopName: [
        { required: true, message: "请输入生产车间", trigger: "blur" }
      ],
      workshopCode: [
        { required: true, message: "请输入车间编码", trigger: "blur" }
      ],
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

    const pageType = ref(0);
    const openDialog = row => {
      if (row) {
        accountConfig.value = row;
        pageType.value = 1;
      } else {
        pageType.value = 0;
        accountConfig.value = {
          workshopName: "",
          workshopCode: "",
          materielName: "",
          materielCode: "",
          currentYear: "",
          profitDepartName: "",
          profitDepartCode: "",
          profitOrgName: "",
          profitOrgCode: "",
          remark: "",
          bpmType: "CHARGE",
          status: "AVAILABLE",
          businessType: "快速改制",
          businessEntity: ""
        };
      }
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
          let functionName = pageType.value
            ? "gaizBpmBusinessConfigModify"
            : "gaizBpmBusinessConfigCreate";
          consumerSalesService[functionName](accountConfig.value)
            .then(res => {
              if (res.data.status) {
                Message.success("保存成功");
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
      pageType
    };
  }
});
</script>

<style lang="scss" scoped>
.accountTips {
  color: red;
}
::v-deep {
  .el-form-item--small.el-form-item {
    margin-bottom: 18px !important;
  }
}
</style>
