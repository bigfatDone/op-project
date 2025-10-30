<template>
  <el-dialog
    width="75%"
    title="编辑跟进记录"
    :visible="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="handleClose"
  >
    <el-form
      :model="params"
      label-position="right"
      label-width="140px"
      ref="form"
    >
      <el-row>
        <el-col :span="20">
          <el-form-item label="跟进状态：" prop="status">
            <el-radio-group v-model="params.status">
              <el-radio
                v-for="item in followStatus"
                :label="item.value"
                :key="item.value"
                >{{ item.label }}</el-radio
              >
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="22" style="margin: 10px 4.1%;">
          <op-table
            :data="params.followRecordInfoList"
            :maxHeight="300"
            style="width: 100%;"
          >
            <op-column
              v-for="column in recordHeader"
              :key="column.prop"
              :type="column.type"
              :width="column.width"
              :label="column.label"
              :template="column.template"
              :tooltip-template="column.tooltipTemplate"
              :prop="column.prop"
              :fixed="column.fixed"
              :show-tooltip="column.showTooltip"
              :nested="column.nested"
            ></op-column>
          </op-table>
          <el-button
            style="margin-top: 15px;"
            size="mini"
            icon="el-icon-plus"
            type="primary"
            @click="handleRecordAdd"
            >新增
          </el-button>
        </el-col>
      </el-row>
    </el-form>
    <div style="text-align: center;margin-top: 20px;">
      <el-button @click="handleClose" size="small">取消</el-button>
      <el-button type="primary" @click="handleSubmit" size="small"
        >确认</el-button
      >
    </div>
    <add-record-info
      ref="addRecordInfo"
      @handleRecordEmit="handleRecordEmit"
    ></add-record-info>
  </el-dialog>
</template>
<script>
import moment from "moment"; //日期格式化插件
import { Message, MessageBox } from "element-ui";
import investment from "@/api/investment";
import { defineComponent, ref, onMounted, watch } from "vue-demi";
import { followStatus, followType } from "../../constract/dic";
import AddRecordInfo from "../AddRecordInfo";
export default defineComponent({
  props: {
    row: {
      type: Object,
      default: () => {}
    }
  },
  components: {
    AddRecordInfo
  },
  setup(props, { emit }) {
    // 权限配置映射
    const permissionMap = ref({});
    const permissionConfig = ref([]);
    const dialogVisible = ref(true);
    const loading = ref(false);
    const addRecordInfo = ref(null);
    const params = ref({
      currentProgress: null,
      hasSysAgency: null,
      hasCustomerIntend: null,
      hasEarnestMoney: null,
      intentDepositAmount: undefined,
      intentDepositAttment: [],
      sourceChannel: null,
      hasMeeting: null,
      intendedProvince: null,
      intendedProvinceCode: null,
      intendedCity: null,
      intendedCityCode: null,
      intendedCounty: null,
      intendedCountyCode: null,
      intendedBrandCategoryNames: [],
      intendedBrandCategoryCodes: [],
      customerName: null,
      customerMobile: null,
      gender: null,
      educationalQualifications: null,
      maritalStatus: null,
      ethnic: null,
      birthDate: null,
      age: null,
      idCard: null,
      email: null,
      houseProvince: null,
      houseProvinceCode: null,
      houseCity: null,
      houseCityCode: null,
      houseCounty: null,
      houseCountyCode: null,
      address: null,
      belongMarketClassify: null,
      channel: null,
      hasDecorationCompany: null,
      hasCompetitiveProductAgents: null,
      currentBrand: null,
      currentCategory: null,
      customCooperateBrand: null,
      cooperatePrice: undefined,
      currentShopArea: undefined,
      currentTurnover: undefined,
      teamSituation: null,
      remark: null,
      companyName: null,
      companyAddress: null,
      companyModel: null,
      legalPersonName: null,
      legalPersonRela: null,
      stockRightRatio: undefined,
      businessAge: undefined,
      employeeNum: undefined,
      shopNum: undefined,
      shopAreaSum: undefined,
      shopAddress: null,
      shopRentSituation: null,
      workBusinessHis: [],
      previousYearTransferredSales: null,
      currentYearSalesAtTransfer: null,
      localMarketAnalysis: null,
      previousYearGdpDesc: null,
      previousYearPopulation: undefined,
      houseDeliveryDesc: null,
      shoppingMallDesc: null,
      largeBusinessPerformance: null,
      competitorLayoutAndSales: null,
      localDecorationCompanies: null,
      decorationCompanyName: null,
      localRanking: undefined,
      completedHouseholds: undefined,
      storeArea: undefined,
      averageOrderValue: undefined,
      franchiseType: null,
      companyApplication: null,
      applicationCompanyName: null,
      applicationCompanyEstablishmentDate: null,
      applicationCompanyAddress: null,
      franchiseMode: null,
      cooperationPeopleCount: undefined,
      personalShareRatio: undefined,
      plannedInvestment: undefined,
      annualSalesPlan: undefined,
      potentialStoreLayoutList: [],
      potentialAdvertisingList: [],
      voluntaryCompetitorTerminationDate: null,
      idCardFront: [],
      idCardBack: [],
      educationCertificate: [],
      personalAssetProof: [],
      creditReport: [],
      taxRecords: [],
      leaseContractOrPropertyProof: [],
      businessLicense: [],
      franchiseeFairnessCommitment: [],
      otherSupportMaterialsInternal: [],
      otherSupportMaterialsCustomer: [],
      status: null,
      followRecordInfoList: []
    });
    const recordHeader = ref([
      {
        type: "index",
        label: "序号",
        width: 50
      },
      {
        prop: "followDt",
        label: "跟进日期",
        template: (h, props) => {
          return h("span", moment(props.row.followDt).format("YYYY-MM-DD"));
        }
      },
      {
        prop: "type",
        label: "跟进形式",
        template: (h, props) => {
          const peek = followType.find(item => item.value == props.row.type);
          return h("span", peek ? peek.label : "");
        }
      },
      {
        prop: "situationDesc",
        label: "跟进情况描述"
      },
      {
        prop: "nextStep",
        label: "下一步计划"
      },
      {
        prop: "nextStepRemindDt",
        label: "下一步跟进计划提醒",
        template: (h, props) => {
          return h(
            "span",
            props.row.nextStepRemindDt &&
              moment(props.row.nextStepRemindDt).format("YYYY-MM-DD")
          );
        }
      },
      {
        prop: "followPersonName",
        label: "跟进人"
      },
      {
        prop: "followPersonNo",
        label: "跟进人工号"
      },
      {
        prop: "createDt",
        label: "跟进记录时间",
        template: (h, props) => {
          return h(
            "span",
            props.row.createDt &&
              moment(props.row.createDt).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      }
    ]);
    function handleClose() {
      emit("close");
    }
    async function handleSubmit() {
      let paramsData = JSON.parse(JSON.stringify(params.value));
      paramsData.workBusinessHis = JSON.stringify(params.value.workBusinessHis);
      paramsData.intendedBrandCategoryNames = paramsData.intendedBrandCategoryNames.join(
        ","
      );
      paramsData.intendedBrandCategoryCodes = paramsData.intendedBrandCategoryCodes.join(
        ","
      );
      loading.value = true;
      const res = await investment.intendedCustomerModify(paramsData);
      if (res.status) {
        Message.success("编辑跟进记录成功");
        loading.value = false;
        emit("returnValue");
        handleClose();
      }
    }
    function handleRecordAdd(form) {
      addRecordInfo.value.showDialog({
        permissionMap: permissionMap.value
      });
    }
    function handleRecordEmit(form) {
      params.value.followRecordInfoList.push({
        ...form
      });
    }
    async function getDetails() {
      loading.value = true;
      params.value.regionInfo = {};
      params.value.assignCO = {};
      const res = await investment.intendedCustomerDetail({
        id: props.row.id
      });
      if (res.status) {
        params.value.id = "";
        Object.keys(params.value).forEach(key => {
          if (res.data[key] !== undefined && res.data[key] !== null) {
            params.value[key] = res.data[key];
          }
          if (
            [
              "birthDate",
              "applicationCompanyEstablishmentDate",
              "voluntaryCompetitorTerminationDate"
            ].includes(key) &&
            params.value[key]
          ) {
            params.value[key] = moment(params.value[key]).format(
              "YYYY-MM-DD HH:mm:ss"
            );
          }
          // 工作、经商信息
          if (key == "workBusinessHis") {
            if (typeof params.value[key] === "string") {
              if (params.value[key].indexOf("[") == -1) {
                params.value[key] = [];
              } else {
                params.value[key] = JSON.parse(params.value[key]);
              }
            } else {
              params.value[key] = params.value[key] || [];
            }
          }
          if (key == "potentialStoreLayoutList" && params.value[key]) {
            params.value[key].forEach(item => {
              Object.keys(item).forEach(k => {
                if (
                  [
                    "openingOrRenovationDeadline",
                    "displayDesignDeadline",
                    "sampleCompletionDeadline"
                  ].includes(k) &&
                  item[k]
                ) {
                  item[k] = moment(item[k]).format("YYYY-MM-DD HH:mm:ss");
                }
              });
            });
          }
          // 跟进记录
          if (key == "followRecordInfoList" && res.data.followRecordCOList) {
            params.value[key] = res.data.followRecordCOList;
          }
          if (key == "intendedProvinceCode" && params.value[key]) {
            params.value[key] = String(params.value[key]);
          }
          if (key == "intendedCityCode" && params.value[key]) {
            params.value[key] = String(params.value[key]);
          }
          if (key == "intendedCountyCode" && params.value[key]) {
            params.value[key] = String(params.value[key]);
          }
          if (key == "houseProvinceCode" && params.value[key]) {
            params.value[key] = String(params.value[key]);
          }
          if (key == "houseCityCode" && params.value[key]) {
            params.value[key] = String(params.value[key]);
          }
          if (key == "houseCountyCode" && params.value[key]) {
            params.value[key] = String(params.value[key]);
          }
          if (
            key == "intendedBrandCategoryNames" &&
            params.value[key] &&
            !Array.isArray(params.value[key])
          ) {
            params.value[key] = params.value[key].split(",");
          }
          if (
            key == "intendedBrandCategoryCodes" &&
            params.value[key] &&
            !Array.isArray(params.value[key])
          ) {
            params.value[key] = params.value[key].split(",");
          }
          if (key == "status" && res.data.currentFollowStatus) {
            params.value[key] = res.data.currentFollowStatus;
          }
        });
        if (params.value.regionInfo) {
          params.value.channel = params.value.regionInfo.channel;
        }
        await getDetailConfig();
        setTimeout(() => {
          loading.value = false;
        }, 500);
      }
    }
    async function getDetailConfig() {
      loading.value = true;
      const paramsData = {
        pageNo: 1,
        pageSize: 10,
        belongMarketClassify: params.value.regionInfo.belongMarketClassify
      };
      const res = await investment.pageFindByCriteria(paramsData);
      if (res.status && res.data.records.length) {
        permissionConfig.value = JSON.parse(res.data.records[0].confJson);
        permissionConfig.value.forEach(item => {
          permissionMap.value[item.key] = item;
        });
      } else {
        permissionConfig.value = [];
        permissionMap.value = {};
      }
      loading.value = false;
    }
    onMounted(async () => {
      await getDetails();
    });
    return {
      dialogVisible,
      loading,
      recordHeader,
      params,
      addRecordInfo,
      followStatus,
      handleSubmit,
      handleClose,
      handleRecordAdd,
      handleRecordEmit
    };
  }
});
</script>

<style lang="scss" scoped></style>
