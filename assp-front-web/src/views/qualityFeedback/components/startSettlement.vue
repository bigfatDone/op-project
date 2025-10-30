<template>
  <el-dialog
    width="50%"
    title="发起结算"
    :visible.sync="visiable"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="() => handleClose(false)"
    v-loading="loading"
  >
    <el-form
      :model="form"
      label-position="right"
      label-width="160px"
      ref="formForm"
      :rules="rules"
      style="padding-right: 50px;"
    >
      <el-row>
        <el-col :span="12">
          <el-form-item label="经办人" prop="applyPersonName">
            <el-input
              style="width: 100%"
              v-model="form.applyPersonName"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="经办人工号" prop="applyPersonNo">
            <el-input
              style="width: 100%"
              v-model="form.applyPersonNo"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="经办部门" prop="applyDeptName">
            <el-input
              style="width: 100%"
              v-model="form.applyDeptName"
              disabled
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="申请日期" prop="applyDate">
            <el-date-picker
              style="width: 100%"
              v-model="form.applyDate"
              type="date"
              format="yyyy-MM-dd"
              value-format="timestamp"
            ></el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="单据类型" prop="billType">
            <el-select
              style="width: 100%"
              v-model="form.billType"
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
          <el-form-item label="当年承担" prop="specialBear">
            <el-select
              style="width: 100%"
              v-model="form.specialBear"
              placeholder="请选择"
              clearable
              filterable
            >
              <el-option label="否" value="0"> </el-option>
              <el-option label="是" value="1"> </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="物料名称" prop="materielName">
            <!-- <el-input
              style="width: 100%"
              @click.native="openMaterial"
              v-model="form.materielName"
              placeholder="请选择物料名称"
              type="text"
              readonly="readonly"
              suffix-icon="el-icon-s-goods"
              class="material"
            ></el-input> -->
            <el-input
              style="width: 100%"
              v-model="form.materielName"
              disabled
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="物料编码" prop="materielCode">
            <el-input
              style="width: 100%"
              v-model="form.materielCode"
              disabled
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="K3账户名称" prop="storeName">
            <K3SelectDialog
              style="width: 100%"
              :currentK3="form.storeName"
              :detailData="{
                orgId: form.orgId,
                storeCode: form.storeCode,
                storeName: form.storeName
              }"
              width="100%"
              @getK3Data="getK3Data"
            ></K3SelectDialog>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="K3账户编码">
            <el-input
              style="width: 100%"
              v-model="form.storeCode"
              disabled
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="收益承担部门" prop="profitDepartName">
            <el-input
              style="width: 100%"
              @click.native="openBenefitDept"
              v-model="form.profitDepartName"
              placeholder="请选择收益承担部门"
              type="text"
              readonly="readonly"
              suffix-icon="el-icon-s-ticket"
              class="material"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="收益承担部门编码" prop="profitDepartCode">
            <el-input
              style="width: 100%"
              v-model="form.profitDepartCode"
              disabled
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="承担部门组织" prop="profitOrgName">
            <el-input
              style="width: 100%"
              v-model="form.profitOrgName"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="承担部门组织编码" prop="profitOrgCode">
            <el-input
              style="width: 100%"
              v-model="form.profitOrgCode"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="通用摘要" prop="comment">
            <el-input
              type="textarea"
              :rows="4"
              style="width: 100%"
              maxlength="100"
              v-model="form.comment"
              show-word-limit
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="个性化摘要" prop="personalizedSummary">
            <el-input
              type="textarea"
              :rows="4"
              style="width: 100%"
              maxlength="100"
              v-model="form.personalizedSummary"
              show-word-limit
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item
            label="经销商需付金额(元)"
            prop="bendanJinxiaoshanPrice"
          >
            <el-input-number
              style="width: 100%"
              v-model="form.bendanJinxiaoshanPrice"
              :max="999999999999999"
              :min="-999999999999999"
              :precision="2"
            ></el-input-number>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="复核备注" prop="fuheRemark">
            <el-input
              type="textarea"
              :rows="3"
              style="width: 100%"
              maxlength="500"
              v-model="form.fuheRemark"
              show-word-limit
            ></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div style="text-align: center;" v-if="visiable">
      <el-button size="mini" @click="visiable = false">取消</el-button>
      <el-tooltip
        effect="dark"
        content="点击则按制度规定定价计算金额"
        placement="top-start"
      >
        <el-button
          type="primary"
          @click.stop="handleAcount"
          icon="el-icon-question"
          size="mini"
          >执行计算金额</el-button
        >
      </el-tooltip>
      <el-button type="primary" @click="handleConfig" size="mini"
        >确认</el-button
      >
    </div>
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
import miopFlowCenter from "@/api/flowCenter";
import { Message, MessageBox } from "element-ui";
import { useRouter } from "@/hooks/useVueApi";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";
import k3MaterialList from "@/views/consumerSalesService/components/k3MaterialList";
import benefitDeptList from "@/views/consumerSalesService/components/benefitDeptList";
import useUserInfo from "@/hooks/useUserInfo";
import K3SelectDialog from "@/views/consumerSalesService/components/k3SelectDialog";
import moment from "moment"; //日期格式化插件

export default defineComponent({
  components: {
    k3MaterialList,
    benefitDeptList,
    K3SelectDialog
  },
  props: {},
  setup(props, { emit }) {
    const { $refs } = proxyGetCurrentInstance();
    const { account, userName, attributes } = useUserInfo();
    const visiable = ref(false);
    const loading = ref(false);
    const form = ref({
      orgId: "",
      applyPersonName: "",
      applyPersonNo: "",
      applyDeptName: "",
      applyDeptCode: "",
      applyDate: "",
      billType: "CHARGE",
      specialBear: "",
      materielName: "订单改制费用",
      materielCode: "G8006070077",
      storeName: "",
      storeCode: "",
      profitDepartName: "",
      profitDepartCode: "",
      profitOrgName: "",
      profitOrgCode: "",
      comment: "",
      personalizedSummary: "",
      bendanJinxiaoshanPrice: undefined,
      fuheRemark: ""
    });
    const rowData = ref({});
    const k3MaterialList = ref(null);
    const benefitDeptList = ref(null);
    let formForm = ref(null);
    const rules = {
      applyPersonName: [
        { required: true, message: "请输入经办人", trigger: "blur" }
      ],
      applyPersonNo: [
        { required: true, message: "请输入经办人工号", trigger: "blur" }
      ],
      applyDate: [
        { required: true, message: "请选择申请日期", trigger: "change" }
      ],
      specialBear: [
        { required: true, message: "请选择当年承担", trigger: "change" }
      ],
      materielName: [
        { required: true, message: "请选择物料名称", trigger: "change" }
      ],
      storeName: [
        { required: true, message: "请选择K3账户名称", trigger: "change" }
      ],
      profitDepartName: [
        { required: true, message: "请选择收益承担部门", trigger: "change" }
      ],
      comment: [{ required: true, message: "请输入通用摘要", trigger: "blur" }],
      personalizedSummary: [
        { required: true, message: "请输入个性化摘要", trigger: "blur" }
      ],
      bendanJinxiaoshanPrice: [
        { required: true, message: "请输入经销商需付金额", trigger: "blur" }
      ],
      fuheRemark: [
        { required: true, message: "请输入复核备注", trigger: "blur" }
      ]
    };

    const pageType = ref(0);
    const handleClose = () => {
      visiable.value = false;
    };
    const openDialog = row => {
      Object.keys(form.value).forEach(key => {
        form.value[key] = "";
        if (key == "bendanJinxiaoshanPrice") form.value[key] = undefined;
      });
      rowData.value = row;
      let settlementDataStr = sessionStorage.getItem("settlementData");
      if (settlementDataStr) {
        let settlementData = JSON.parse(settlementDataStr);
        form.value = { ...form.value, ...settlementData };
      }
      form.value.storeName = row.dyfo_gaiz_apply_ba.k3_customer_name;
      form.value.storeCode = row.dyfo_gaiz_apply_ba.k3_customer_code;
      form.value.orgId = row.dyfo_gaiz_apply_ba.org_id;
      form.value.applyPersonName = userName.value;
      form.value.applyPersonNo = account.value;
      form.value.applyDeptName = attributes.value.departmentName;
      form.value.applyDeptCode = attributes.value.departmentNo;
      form.value.applyDate = Date.now();
      form.value.materielName = "订单改制费用";
      form.value.materielCode = "G8006070077";
      form.value.billType = "CHARGE";
      form.value.comment = `${moment().format("YYYY")}年${moment().format(
        "MM"
      )}月${row.dyfo_gaiz_apply_ba.belong_market_classify_name}快速改制费-${
        row.name
      }`;
      form.value.personalizedSummary = `${moment().format(
        "YYYY"
      )}年${moment().format("MM")}月${
        row.dyfo_gaiz_apply_ba.belong_market_classify_name
      }快速改制费`;
      getGaiZhiList();
      visiable.value = true;
    };
    const openMaterial = () => {
      k3MaterialList.value.openDialog();
    };
    const getData = val => {
      form.value.materielName = val.fName;
      form.value.materielCode = val.fNumber;
    };
    const getK3Data = row => {
      form.value.storeCode = row.orgK3Code;
      form.value.storeName = row.orgK3Name;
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
    const handleAcount = async () => {
      loading.value = true;
      const detailRes = await miopFlowCenter.getInstDataDetail({
        id: rowData.value.id,
        type: "PC"
      });
      const boData = detailRes.data.data;
      let manualApprove = false;
      consumerSalesService
        .gaizCostConfigGet({
          confStatus: "AVAILABLE",
          pageSize: 500,
          pageNo: 1
        })
        .then(res => {
          if (res.status === 200 && res.data.status && res.data.data) {
            let totalFee = 0;
            const records = res.data.data.records;
            boData.dyfo_gaiz_apply_ba.sub_dyfo_gaiz_apply_item.forEach(item => {
              if (item.gaiz_method_confirm == "直接开料，在新板上改制") {
                let peek = records.find(i => {
                  return (
                    item.fir_category_name == i.firCategoryName &&
                    item.sec_category_name == i.secCategoryName &&
                    item.new_board_height == i.thickness
                  );
                });
                if (peek) {
                  totalFee +=
                    item.new_board_length *
                    item.new_board_width *
                    0.000001 *
                    peek.price *
                    (item.board_amount || 1);
                } else {
                  manualApprove = true;
                }
              } else if (
                item.gaiz_method_confirm == "用问题板改制，送回改制点"
              ) {
                totalFee += 15 * (item.board_amount || 1);
              }
            });
            if (manualApprove) {
              Message.warning(
                "板件行记录存在制度规定外的内容，系统算不出来金额，请人工核算金额"
              );
            } else {
              MessageBox.confirm(
                `本单经销商需付金额 <span style='color:rgb(245, 154, 35)'>${totalFee.toFixed(
                  2
                )}</span> 元，请您复核，无误可填入。`,
                "系统计算结果",
                {
                  dangerouslyUseHTMLString: true,
                  confirmButtonText: "我知道了",
                  cancelButtonText: "无误，填入",
                  closeOnClickModal: false,
                  showClose: false
                }
              ).catch(e => {
                if (e == "cancel") {
                  form.value.bendanJinxiaoshanPrice = totalFee.toFixed(2);
                }
              });
            }
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const handleConfig = () => {
      formForm.value.validate(valid => {
        if (valid) {
          loading.value = true;
          const params = {
            businessKey: rowData.value.businessKey,
            id: rowData.value.id,
            bendanJinxiaoshanPrice: form.value.bendanJinxiaoshanPrice,
            fuheRemark: form.value.fuheRemark,
            transferChargeCmd: {
              ...form.value
            }
          };
          delete params.transferChargeCmd.orgId;
          delete params.transferChargeCmd.bendanJinxiaoshanPrice;
          delete params.transferChargeCmd.fuheRemark;
          consumerSalesService
            .gaizApplyTriggerSettlement(params)
            .then(res => {
              if (res.data.status) {
                let settlementData = {
                  specialBear: form.value.specialBear,
                  materielName: form.value.materielName,
                  materielCode: form.value.materielCode,
                  profitDepartName: form.value.profitDepartName,
                  profitDepartCode: form.value.profitDepartCode
                };
                sessionStorage.setItem(
                  "settlementData",
                  JSON.stringify(settlementData)
                );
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
    const getGaiZhiList = () => {
      loading.value = true;
      consumerSalesService
        .gaizBpmBusinessConfigGet({
          pageNo: 1,
          pageSize: 500
        })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            let list = res.data.data.records;
            list.forEach(item => {
              if (
                item.businessEntity ==
                  rowData.value.dyfo_gaiz_apply_ba.gaiz_addr &&
                item.workshopName ==
                  rowData.value.dyfo_gaiz_apply_ba.worksho_name &&
                item.workshopCode ==
                  rowData.value.dyfo_gaiz_apply_ba.worksho_code &&
                item.status == "AVAILABLE"
              ) {
                form.value.billType = item.bpmType;
                form.value.specialBear = String(item.currentYear);
                form.value.materielName = item.materielName || "订单改制费用";
                form.value.materielCode = item.materielCode || "G8006070077";
                form.value.profitDepartName = item.profitDepartName;
                form.value.profitDepartCode = item.profitDepartCode;
                form.value.profitOrgName = item.profitOrgName;
                form.value.profitOrgCode = item.profitOrgCode;
              }
            });
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    return {
      loading,
      visiable,
      form,
      k3MaterialList,
      benefitDeptList,
      formForm,
      rules,
      openDialog,
      openMaterial,
      openBenefitDept,
      getData,
      getBenefitDeptData,
      handleConfig,
      pageType,
      getK3Data,
      handleAcount,
      handleClose
    };
  }
});
</script>

<style lang="scss" scoped></style>
