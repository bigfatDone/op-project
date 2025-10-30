<template>
  <el-dialog
    title="扣款信息确认"
    :visible.sync="bpmDialogVisible"
    @close="cloeseDialog"
    width="900px"
    v-loading="loading"
    append-to-body
  >
    <el-form
      :model="form"
      label-position="right"
      label-width="160px"
      ref="formForm"
      :rules="rules"
      style="padding-right: 50px;"
      v-if="bpmDialogVisible"
      v-form
    >
      <span class="labeldesc">
        以当前信息同步给BPM【商场费用补贴申请单】
      </span>
      <el-row>
        <el-col :span="12">
          <el-form-item label="经办人" prop="applyPersonName">
            <op-user-selector
              v-if="!readonly"
              v-model="form.applyPersonName"
              :append-to-body="true"
              checked-status-key="id"
              single
              :config="{
                id: 'form.applyPersonId',
                name: 'form.applyPersonName',
                account: 'form.applyPersonNo',
                departmentSuperName: 'form.applyDeptName'
              }"
              @onConfirm="onConfirm"
            />
            <span v-else>{{ form.applyPersonName }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="经办人工号" prop="applyPersonNo">
            {{ form.applyPersonNo }}
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="经办部门" prop="applyDeptName">
            {{ form.applyDeptName }}
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="申请日期" prop="applyDate">
            <el-date-picker
              style="width: 250px"
              v-model="form.applyDate"
              type="date"
              format="yyyy-MM-dd"
              value-format="timestamp"
              :disabled="readonly"
            ></el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="单据类型" prop="bpmType">
            <el-select
              style="width: 250px"
              v-model="form.bpmType"
              placeholder="请选择"
              clearable
              disabled
            >
              <el-option label="费用单" value="CHARGE"> </el-option>
              <el-option label="补贴单" value="SUBSIDY"> </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="当年承担" prop="currentYear">
            <el-select
              style="width: 250px"
              v-model="form.currentYear"
              placeholder="请选择"
              clearable
              filterable
              :disabled="readonly"
            >
              <el-option label="否" :value="0"> </el-option>
              <el-option label="是" :value="1"> </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="物料名称" prop="materielName">
            <el-input
              style="width: 250px"
              @click.native="openMaterial"
              v-model="form.materielName"
              placeholder="请选择物料名称"
              type="text"
              :disabled="readonly"
              suffix-icon="el-icon-s-goods"
              class="material"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="物料编码" prop="materielCode">
            {{ form.materielCode }}
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="9">
          <el-form-item label="经销商需付金额(元)" prop="bpmAmount">
            <el-input-number
              style="width: 180px"
              v-model="form.bpmAmount"
              :max="999999999999999"
              :min="-999999999999999"
              :disabled="readonly"
            ></el-input-number>
          </el-form-item>
        </el-col>
        <el-col :span="15">
          <span class="labeldesc"
            >"①以上金额若为0，则系统不触发扣经销商款；②若为正数，则扣经销商款；③若为负数，系统不做支付，需您另外走财务单支付。"</span
          >
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="K3账户名称" prop="k3Name">
            <K3SelectDialog
              style="width: 250px"
              :currentK3="form.k3Name"
              :detailData="form"
              @getK3Data="getK3Data"
              :isDisabled="readonly"
            ></K3SelectDialog>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="K3账户编码">
            {{ form.k3Code }}
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="收益承担部门" prop="profitDepartName">
            <el-input
              style="width: 250px"
              @click.native="openBenefitDept"
              v-model="form.profitDepartName"
              placeholder="请选择收益承担部门"
              type="text"
              readonly="readonly"
              suffix-icon="el-icon-s-ticket"
              class="material"
              :disabled="readonly"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="收益承担部门编码" prop="profitDepartCode">
            {{ form.profitDepartCode }}
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="承担部门组织" prop="profitOrgName">
            {{ form.profitOrgName }}
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="承担部门组织编码" prop="profitOrgCode">
            {{ form.profitOrgCode }}
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="通用摘要" prop="commonSummary">
            <el-input
              type="textarea"
              :rows="3"
              style="width: 250px"
              maxlength="100"
              v-model="form.commonSummary"
              show-word-limit
              :disabled="readonly"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="个性化摘要" prop="individualSummary">
            <el-input
              type="textarea"
              :rows="3"
              style="width: 250px"
              maxlength="100"
              v-model="form.individualSummary"
              show-word-limit
              :disabled="readonly"
            ></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <span class="labeldesc">
        外部服务商师傅与客户预约上门后，系统将自动从K3账户扣款~
      </span>
    </el-form>
    <div style="text-align: center;margin-top: 20px;">
      <el-button @click="cloeseDialog">取消</el-button>
      <el-button type="primary" @click="submit">
        确定
      </el-button>
    </div>
    <k3MaterialList ref="k3MaterialList" @getData="getData"></k3MaterialList>
    <benefitDeptList
      ref="benefitDeptList"
      @getData="getBenefitDeptData"
    ></benefitDeptList>
  </el-dialog>
</template>

<script>
import { defineComponent, ref, onMounted, watch } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import k3MaterialList from "@/views/consumerSalesService/components/k3MaterialList";
import K3SelectDialog from "@/views/consumerSalesService/components/k3SelectDialog";
import benefitDeptList from "@/views/consumerSalesService/components/benefitDeptList";
import utils from "@/utils.js";
import CurrentUser from "@/currentUser.js";
export default defineComponent({
  components: {
    k3MaterialList,
    benefitDeptList,
    K3SelectDialog
  },
  props: {
    readonly: {
      type: Boolean,
      default: false
    }
  },
  setup(props, { emit }) {
    const loading = ref(false);
    const form = ref({});
    const bpmDialogVisible = ref(false);
    const rules = {
      applyPersonName: [
        { required: true, message: "请输入经办人", trigger: "blur" }
      ],
      applyDate: [
        { required: true, message: "请选择申请日期", trigger: "change" }
      ],
      currentYear: [
        { required: true, message: "请选择当年承担", trigger: "change" }
      ],
      materielName: [
        { required: true, message: "请选择物料名称", trigger: "change" }
      ],
      k3Name: [
        { required: true, message: "请选择K3账户名称", trigger: "change" }
      ],
      profitDepartName: [
        { required: true, message: "请选择收益承担部门", trigger: "change" }
      ],
      commonSummary: [
        { required: true, message: "请输入通用摘要", trigger: "blur" }
      ],
      individualSummary: [
        { required: true, message: "请输入个性化摘要", trigger: "blur" }
      ],
      bpmAmount: [
        { required: true, message: "请输入经销商需付金额", trigger: "blur" }
      ],
      fuheRemark: [
        { required: true, message: "请输入复核备注", trigger: "blur" }
      ]
    };
    const initData = formData => {
      form.value.bpmAmount = formData.distributorOrderFee;
      form.value.k3Code = formData.k3Code;
      form.value.k3Name = formData.k3Name;
      form.value.orgId = formData.orgId;
      form.value.scCode = formData.scCode;
      if (!props.readonly) form.value.businessId = formData.id;
      const currentTime = new Date();
      let applyDate = utils.formatDate(currentTime);
      form.value.applyDate = currentTime.getTime();
      let summary = `经销商付费：${applyDate.substring(
        0,
        4
      )}年${applyDate.substring(5, 7)}月${
        formData.belongMarketClassifyName
      }安装费`;
      form.value.commonSummary = summary;
      form.value.individualSummary = summary;
      const currentUser = CurrentUser.currentUser();
      if (currentUser) {
        form.value.applyPersonName = currentUser.fullname;
        form.value.applyPersonNo = currentUser.account;
        form.value.applyPersonId = currentUser.userId;
        form.value.applyDeptName = currentUser.attributes.departmentName;
        form.value.applyDeptCode = currentUser.attributes.departmentId;
      }
      bpmDialogVisible.value = true;
    };
    const openPage = formData => {
      loading.value = true;
      consumerSalesService
        .bpmBuinessConfigValid()
        .then(res => {
          if (res.status && res.data.data) {
            form.value = res.data.data;
            initData(formData);
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const cloeseDialog = () => {
      bpmDialogVisible.value = false;
    };
    const formForm = ref(null);
    const handleSubmit = () => {
      let formData = utils.deepClone(form.value);
      formData.applyDate = utils.formatDate(formData.applyDate);
      emit("submitBpm", formData);
      cloeseDialog();
    };
    const submit = () => {
      if (props.readonly) {
        handleSubmit();
        return;
      }
      formForm.value.validate(valid => {
        valid && handleSubmit();
      });
    };
    const onConfirm = user => {
      console.log(user);
    };
    const k3MaterialList = ref(null);
    const benefitDeptList = ref(null);
    const openMaterial = () => {
      k3MaterialList.value.openDialog();
    };
    const getData = val => {
      form.value.materielName = val.fName;
      form.value.materielCode = val.fNumber;
    };
    const getK3Data = row => {
      form.value.k3Code = row.orgK3Code;
      form.value.k3Name = row.orgK3Name;
      form.value.orgId = row.orgId;
    };
    const openBenefitDept = () => {
      benefitDeptList.value.openDialog();
    };
    const getBenefitDeptData = val => {
      form.value.profitDepartName = val.fName;
      form.value.profitDepartCode = val.fNumber;
      form.value.profitOrgName = val.fUseOrgIdFName;
      form.value.profitOrgCode = val.fUseOrgIdFNumber;
    };
    return {
      openPage,
      cloeseDialog,
      formForm,
      submit,
      loading,
      form,
      rules,
      onConfirm,
      openMaterial,
      k3MaterialList,
      benefitDeptList,
      bpmDialogVisible,
      getData,
      getK3Data,
      openBenefitDept,
      getBenefitDeptData
    };
  }
});
</script>
<style lang="scss" scoped>
.labeldesc {
  display: inline-block;
  width: 480px;
  padding-left: 50px;
  color: #d9001b;
}
</style>
