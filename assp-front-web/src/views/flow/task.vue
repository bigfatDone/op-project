<template>
  <div v-loading="loading" class="task-page" :style="{ height: calHeight }">
    <flow-container>
      <template #header>
        <flow-title
          :title="taskDetail.processInstanceName"
          :nodeName="taskDetail.taskName"
          :instId="instId"
          :taskId="taskId"
          :showTimeNotice="isShowTimeNotice(taskDetail)"
          toReader
        />
      </template>
      <template #form-content>
        <div>
          <form-content-no-title
            v-if="taskDetail"
            :formDetail="taskDetail"
            :v-bind="readOnlyProps"
          ></form-content-no-title>
          <flow-record :instId="instId" v-if="taskDetail"></flow-record>
          <sum-accumulation
            :taskDetail="taskDetail"
            ref="sumAccumulationRef"
            v-if="sumShow()"
          ></sum-accumulation>
          <apply-es-record
            :taskDetail="taskDetail"
            v-if="isShowRecord(taskDetail)"
            @paramsChange="paramsChange"
          ></apply-es-record>
          <process-es-list
            v-else-if="taskDetail && taskDetail.data.dyfo_ad_subsidy_assp_ba"
            :params="params"
            :header="tableHeader"
            :exportData="exportData"
            :showTitle="true"
            :showSearch="true"
            :immediated="true"
            :businessYear="businessYear"
            :businessType="businessType"
            @paramsChange="paramsChange"
          >
            <template v-slot:summaryButtons="{ data }">
              <el-button
                v-if="approveShow(data)"
                size="mini"
                type="primary"
                @click="handleApprove(data)"
                >审核</el-button
              >
            </template>
          </process-es-list>
          <org-sum-accumulation
            :taskDetail="taskDetail"
            ref="orgSumAccumulationRef"
            v-if="sumShow()"
          ></org-sum-accumulation>
        </div>
      </template>
      <template #form-diagram>
        <div>
          <flow-diagram :instId="instId" v-if="taskDetail"></flow-diagram>
        </div>
      </template>
      <template #footer>
        <flow-action-button-panel
          class="flow-action"
          v-if="taskDetail"
          :taskId="taskId"
          :instId="instId"
          :taskDetail="taskDetail"
          :buttonList="buttonList"
          :activityId="taskDetail.activityId"
          :nextActivityNodeList="nextActivityNodeList"
          :on-before-submit="beforeSubmit"
          :gatewayPath="taskDetail && taskDetail.formDataGateway"
          @handle-success="handleSuccess"
          @handle-back="handleRouterBack"
          @handle-error="OnError"
        >
          <template
            #customButton
            v-if="
              isShowBatchApproval &&
                (hasPermission('promotional_material_batch_pass') ||
                  hasPermission('is_batch_operate'))
            "
          >
            <BatchApprovalButton :params="batchApprovalParams" />
          </template>
        </flow-action-button-panel>
      </template>
    </flow-container>
  </div>
</template>
<script>
import miopFlowCenter from "../../api/flowCenter";
import { getOnlineFormData } from "@oppein/op-web-form";
import { getFlowCenterParams } from "@/helper";
import { FLOW_CENTER_STATUS, BPM_STATUS } from "@/helper/constant";
import ApplyEsRecord from "./components/ApplyEsRecord";
import SumAccumulation from "./components/SumAccumulation";
import OrgSumAccumulation from "./components/OrgSumAccumulation";
import { useToMobilePage } from "@/hooks/useToMobilePage.js";
import { useFlowHandler } from "@/composables/useFlowHandler.js";
import { useRoute } from "@/hooks/useVueApi.js";
import Permission from "@/mixins/permission.js";

import { defineComponent, nextTick, onMounted, ref } from "vue-demi";
import { useYXBTBeforeSubmit } from "./composables/useBeforeSubmit";
function getFormInstanceId(data) {
  let id = "";
  Object.values(data).forEach(item => {
    if (item.form_instance_id) {
      id = item.form_instance_id;
    }
    if (id) {
      return;
    }
  });
  return id;
}

export default defineComponent({
  components: { ApplyEsRecord, SumAccumulation, OrgSumAccumulation },
  mixins: [Permission],
  data() {
    return {
      taskId: "",
      procDefKey: "",
      instId: "",
      taskDetail: "",
      bizTaskDetail: "",
      buttonList: [],
      nextActivityNodeList: [],
      loading: false,
      params: {
        rolePlatformType: "ASSP",
        processInstanceParam: {
          tenantId: {
            value: ["ASSP"],
            queryType: "IN"
          }
        },
        formTableParam: [],
        pageSize: 5
      },
      batchApprovalParams: {
        rolePlatformType: "ASSP",
        processInstanceParam: {
          status: {
            value: ["APPLYING"],
            queryType: "IN"
          }
        },
        formTableParam: []
      },
      isShowBatchApproval: false,
      businessYear: "",
      businessType: "",
      tableHeader: [
        {
          label: "制度所属年份",
          prop: "dyfo_ad_subsidy_assp_ba.business_year"
        },
        {
          label: "标题",
          prop: "name"
        },
        {
          label: "流程编号",
          prop: "id"
        },
        {
          label: "审核状态",
          prop: "statusName"
        },
        {
          label: "当前节点",
          prop: "groupTaskName"
        },
        {
          label: "门店名称",
          prop: "dyfo_ad_subsidy_assp_ba.shop_name"
        },
        {
          label: "实际补贴总金额",
          prop: "dyfo_subsidy_bpm.amountMoney",
          nested: true
        },
        {
          label: "预发装修-预发补贴金额(元)",
          prop: "dyfo_subsidy_bpm_item[2].amountMoney",
          nested: true
        },
        {
          label: "BPM创建",
          prop: "dyfo_subsidy_bpm.bpmStatusName",
          nested: true
        },
        {
          label: "所属事业线",
          prop: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name",
          nested: true
        },
        {
          label: "关联活动",
          prop: "dyfo_ad_subsidy_assp_ba.activity_name",
          nested: true
        },
        {
          label: "填报提交时间",
          type: "date",
          prop: "startTime",
          width: "180"
        }
      ],
      exportData: {
        rolePlatformType: "ASSP",
        exportFileName: "商场申报记录",
        exportSheets: [
          {
            sheetName: "商场申报记录",
            headers: [
              {
                headerName: "制度所属年份",
                field: "dyfo_ad_subsidy_assp_ba.business_year"
              },
              {
                headerName: "标题",
                field: "name"
              },
              {
                headerName: "流程编号",
                field: "id"
              },
              {
                headerName: "审核状态",
                field: "status"
              },
              {
                headerName: "当前节点",
                field: "groupTaskName"
              },
              {
                headerName: "门店名称",
                field: "dyfo_ad_subsidy_assp_ba.shop_name"
              },
              {
                headerName: "实际补贴总金额",
                field: "dyfo_subsidy_bpm.amountMoney"
              },
              {
                headerName: "BPM创建",
                field: "dyfo_subsidy_bpm.bpmStatus",
                format: {
                  type: "DICT",
                  enumFormat: BPM_STATUS.map((key, index) => {
                    return {
                      value: key,
                      key: index
                    };
                  })
                }
              },
              {
                headerName: "所属事业线",
                field: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name"
              },
              {
                headerName: "关联活动",
                field: "dyfo_ad_subsidy_assp_ba.activity_name"
              },
              {
                headerName: "填报提交时间",
                field: "startTime",
                format: {
                  type: "TIME",
                  timeFormat: "yyyy-MM-dd HH:mm:ss"
                }
              }
            ]
          }
        ]
      },
      readOnlyProps: {}
    };
  },
  setup() {
    const route = useRoute();
    // 计算当前组件可以使用的高度
    const calHeight = ref("auto");
    onMounted(() => {
      nextTick(() => {
        const taskPage = document.querySelector(".task-page");
        if (!taskPage) return;
        const top = taskPage.offsetTop;
        calHeight.value = window.innerHeight - top - 16 + "px";
      });
    });
    // TODO: 如果是营销补贴，不允许在移动端审核
    useToMobilePage(
      process.env.VUE_APP_ASSP_MOBILE +
        `/flowTask?taskId=${route.query.taskId}&instId=${route.query.instId}`
    );

    const { handleRouterBack } = useFlowHandler();
    const {
      checkRuleLegal,
      isYXBT,
      isTPBT,
      isCheckTPBTSpecial,
      isMissBpm,
      checkBpmMsg,
      reportAmountError
    } = useYXBTBeforeSubmit();
    async function beforeSubmit(type, taskDetail) {
      let status = true;
      const currentDataStr = await getOnlineFormData();
      if (isYXBT(currentDataStr)) {
        if (!isTPBT(currentDataStr)) {
          status = await checkRuleLegal(type, currentDataStr);
        } else if (isCheckTPBTSpecial(type, taskDetail, currentDataStr)) {
          status = await checkRuleLegal(type, currentDataStr);
        }
        if (status && taskDetail) {
          status = !isMissBpm(type, taskDetail, currentDataStr);
        }
        if (status && taskDetail) {
          status = await checkBpmMsg(type, taskDetail, currentDataStr);
        }
        reportAmountError(type, taskDetail, currentDataStr);
      }
      return status;
    }

    return {
      calHeight,
      beforeSubmit,
      handleRouterBack
    };
  },
  async created() {
    this.taskId = this.$route.query.taskId;
    this.instId = this.$route.query.instId;
    this.procDefKey = this.$route.query.procDefKey;
    this.loading = true;
    if (this.taskId) {
      await miopFlowCenter
        .getTaskDetail({
          id: this.taskId,
          type: "PC"
        })
        .then(res => {
          this.taskDetail = res.data;
          // 适配衣柜信息反馈 暂时无更优雅处理方式
          if (this.procDefKey === "ZJYXSYBZDLCCS") {
            this.readOnlyProps = {
              readOnly: this.taskDetail.processStatus !== "REJECT"
            };
          }
          if (this.taskDetail) {
            this.buttonList = this.taskDetail.buttonList || [];
            this.nextActivityNodeList =
              this.taskDetail.nextActivityNodeList || [];
            this.getSearch();
          }
        })
        .finally(() => {
          this.loading = false;
        });
      if (this.procDefKey) {
        this.getBatchApprovalParams();
        return;
      }
      await miopFlowCenter
        .getFormAndProcessInstanceExtendInfo({ processInstanceId: this.instId })
        .then(res => {
          if (res.status) {
            this.procDefKey = res.data.processDefinitionId.split("_")[0];
            this.getBatchApprovalParams();
          }
        });
    }
  },
  methods: {
    sumShow() {
      let types = [4, 9, 10, 11, 12];
      return (
        this.taskDetail &&
        this.taskDetail.data.dyfo_ad_subsidy_assp_ba &&
        types.some(
          i =>
            i == this.taskDetail.data.dyfo_ad_subsidy_assp_ba.business_type_code
        )
      );
    },
    // 衣柜信息反馈任务详情
    // 获取详情，避免再次调用接口获取
    onLoadDetail(formHtml) {
      this.bizTaskDetail = formHtml;
      this.buttonList = formHtml.buttonList || [];
      this.nextActivityNodeList = formHtml.nextActivityNodeList || [];
      this.$forceUpdate();
    },
    handleSuccess() {
      this.$message.success("操作成功");
      this.handleRouterBack();
    },
    OnError(msg, type, data) {
      const user = sessionStorage.getItem("currentUser");
      const iUser = JSON.parse(user).attributes;
      console.log(data);
      const errMsg = iUser.orgId == "1" ? "事业部制度" : "商场";
      if (data.code == "117034") {
        this.$message.error(
          `提交失败，下一节点未配置处理人，请联系${errMsg}管理员`
        );
      } else if (data.code == "117034" || data.code == "117023") {
        this.$message.error(
          `提交失败，下一节点找不到处理人，请联系${errMsg}管理员`
        );
      } else if (data.code) {
        this.$message.error(msg);
      }
    },
    getSearch() {
      if (!this.taskDetail.data.dyfo_ad_subsidy_assp_ba) return;
      this.handleHeader();
      this.businessYear = this.taskDetail.data.dyfo_ad_subsidy_assp_ba.business_year;
      this.businessType = this.taskDetail.data.dyfo_ad_subsidy_assp_ba.business_type;
      let baSearchParams = {
        business_year: this.taskDetail.data.dyfo_ad_subsidy_assp_ba
          .business_year,
        belong_classify_type: this.taskDetail.data.dyfo_ad_subsidy_assp_ba
          .belong_classify_type,
        org_code: this.taskDetail.data.dyfo_ad_subsidy_assp_ba.org_code
      };
      let basic = getFlowCenterParams(
        "dyfo_ad_subsidy_assp_ba",
        baSearchParams
      );
      // let tybasic = getFlowCenterParams("dyfo_general_subsidy_apply_info_biz", {
      //   org_code: "S005559"
      // });
      this.params.formTableParam.push(basic);
      // this.params.formTableParam.push(tybasic);
      this.params.processInstanceParam.status = {
        value: Object.keys(FLOW_CENTER_STATUS).map(key => key),
        queryType: "IN"
      };
      this.exportData.formTableParam = this.params.formTableParam;
      this.exportData.processInstanceParam = this.params.processInstanceParam;
    },
    getBatchApprovalParams() {
      this.isShowBatchApproval = false;
      // 促销物料
      if (this.taskDetail.data.promo_materials_fill_ba) {
        this.isShowBatchApproval = true;
        this.batchApprovalParams.processInstanceParam.groupUserId = {
          value: [this.$currentUser.currentUser().userId],
          queryType: "LIKE"
        };
        this.batchApprovalParams.processInstanceParam.groupUserId = {
          value: [this.$currentUser.currentUser().userId],
          queryType: "LIKE"
        };
        this.batchApprovalParams.processInstanceParam.modelKey = {
          value: [this.procDefKey],
          queryType: "IN"
        };
        let basic = getFlowCenterParams("promo_materials_fill_ba", {
          belong_classify_type: this.taskDetail.data.promo_materials_fill_ba
            .belong_classify_type
        });
        this.batchApprovalParams.formTableParam.push(basic);
      } else if (this.taskDetail.data.dyfo_ad_subsidy_assp_ba) {
        // 营销补贴
        this.isShowBatchApproval = true;
        this.batchApprovalParams.tyBt = false;
        this.batchApprovalParams.processInstanceParam.groupUserId = {
          value: [this.$currentUser.currentUser().userId],
          queryType: "LIKE"
        };
        this.batchApprovalParams.processInstanceParam.modelKey = {
          value: [this.procDefKey],
          queryType: "IN"
        };
        this.batchApprovalParams.processInstanceParam.groupTaskName = {
          value: ["财务审批", "财务审核", "事业部负责人批准"],
          queryType: "IN"
        };
        let basic = getFlowCenterParams(
          "dyfo_ad_subsidy_assp_ba",
          {
            belong_classify_type: [
              "OP-ZJM0",
              "OP-YC0",
              "OP-GD0",
              "OP-YG0",
              "OP-CG0",
              "OP-DJG1",
              "OP-MM0",
              "OP-WY0",
              "OB-OBL1",
              "OP-GC0",
              "OP-JSMC0",
              "OP-WM1",
              "OP-GF1",
              "OP-RZ0",
              "OP-DJG-RH1",
              "OP-BNS0",
              "OP-JTGG"
            ]
          },
          "IN"
        );
        this.batchApprovalParams.formTableParam.push(basic);
      }
    },
    handleApprove(data) {
      let userId = JSON.parse(sessionStorage.getItem("currentUser")).id;
      let ids = data.groupUserId.split(",");
      if (ids.some(item => item === userId)) {
        this.$router.push({
          name: "groupTask",
          query: {
            taskId: data.groupTaskId,
            instId: data.id
          }
        });
      }
    },
    handleHeader() {
      if (
        this.taskDetail.data.dyfo_ad_subsidy_assp_ba &&
        this.taskDetail.data.dyfo_ad_subsidy_assp_ba.business_type_code == "9"
      ) {
        this.tableHeader = [
          {
            label: "制度所属年份",
            prop: "dyfo_ad_subsidy_assp_ba.business_year"
          },
          {
            label: "标题",
            prop: "name"
          },
          {
            label: "流程编号",
            prop: "id"
          },
          {
            label: "审核状态",
            prop: "statusName"
          },
          {
            label: "当前节点",
            prop: "groupTaskName"
          },
          {
            label: "门店名称",
            prop: "dyfo_ad_subsidy_assp_ba.shop_name"
          },
          {
            label: "预发装修-预发补贴金额(元)",
            prop: "dyfo_subsidy_bpm_item[2].amountMoney",
            nested: true
          },
          {
            label: "预发样品-预发补贴金额(元)",
            prop: "dyfo_subsidy_bpm_item[0].amountMoney",
            nested: true
          },
          {
            label: "核销装修-核销需发补贴金额(元)",
            prop: "dyfo_subsidy_bpm_item[3].amountMoney",
            nested: true
          },
          {
            label: "核销样品-核销需发补贴金额(元)",
            prop: "dyfo_subsidy_bpm_item[1].amountMoney",
            nested: true
          },
          {
            label: "实际补贴总金额",
            prop: "dyfo_subsidy_bpm.amountMoney",
            nested: true
          },
          {
            label: "BPM创建",
            prop: "dyfo_subsidy_bpm.bpmStatusName",
            nested: true
          },
          {
            label: "所属事业线",
            prop: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name",
            nested: true
          },
          {
            label: "关联活动",
            prop: "dyfo_ad_subsidy_assp_ba.activity_name",
            nested: true
          },
          {
            label: "填报提交时间",
            type: "date",
            prop: "startTime",
            width: "180"
          }
        ];
      } else if (
        this.taskDetail.data.dyfo_ad_subsidy_assp_ba &&
        this.taskDetail.data.dyfo_ad_subsidy_assp_ba.business_type_code == "13"
      ) {
        this.tableHeader = [
          {
            label: "制度所属年份",
            prop: "dyfo_ad_subsidy_assp_ba.business_year"
          },
          {
            label: "标题",
            prop: "name"
          },
          {
            label: "流程编号",
            prop: "id"
          },
          {
            label: "审核状态",
            prop: "statusName"
          },
          {
            label: "当前节点",
            prop: "groupTaskName"
          },
          {
            label: "门店名称",
            prop: "dyfo_ad_subsidy_assp_ba.shop_name"
          },
          {
            label: "实际补贴总金额",
            prop: "dyfo_tzdbt_biz.he_ji_bu_tie_jin_er",
            nested: true
          },
          {
            label: "BPM创建",
            prop: "dyfo_subsidy_bpm.bpmStatusName",
            nested: true
          },
          {
            label: "所属事业线",
            prop: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name",
            nested: true
          },
          {
            label: "关联活动",
            prop: "dyfo_ad_subsidy_assp_ba.activity_name",
            nested: true
          },
          {
            label: "填报提交时间",
            type: "date",
            prop: "startTime",
            width: "180"
          }
        ];
      } else {
        this.tableHeader = [
          {
            label: "制度所属年份",
            prop: "dyfo_ad_subsidy_assp_ba.business_year"
          },
          {
            label: "标题",
            prop: "name"
          },
          {
            label: "流程编号",
            prop: "id"
          },
          {
            label: "审核状态",
            prop: "statusName"
          },
          {
            label: "当前节点",
            prop: "groupTaskName"
          },
          {
            label: "门店名称",
            prop: "dyfo_ad_subsidy_assp_ba.shop_name"
          },
          {
            label: "实际补贴总金额",
            prop: "dyfo_subsidy_bpm.amountMoney",
            nested: true
          },
          {
            label: "BPM创建",
            prop: "dyfo_subsidy_bpm.bpmStatusName",
            nested: true
          },
          {
            label: "所属事业线",
            prop: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name",
            nested: true
          },
          {
            label: "关联活动",
            prop: "dyfo_ad_subsidy_assp_ba.activity_name",
            nested: true
          },
          {
            label: "填报提交时间",
            type: "date",
            prop: "startTime",
            width: "180"
          }
        ];
      }
    },
    approveShow(data) {
      let userId = JSON.parse(sessionStorage.getItem("currentUser")).id;
      let ids = data.groupUserId.split(",");
      return (
        ids.some(item => item === userId) && data.groupTaskId.indexOf(";") == -1
      );
    },
    isShowTimeNotice(taskDetail) {
      return (
        taskDetail &&
        taskDetail.data.dyfo_ad_subsidy_assp_ba &&
        taskDetail.data.dyfo_ad_subsidy_assp_ba.business_type == "广告补贴" &&
        taskDetail.data.dyfo_ad_subsidy_assp_ba.business_year == "2023"
      );
    },
    isShowRecord(taskDetail) {
      return (
        taskDetail &&
        taskDetail.data.dyfo_ad_subsidy_assp_ba &&
        taskDetail.data.dyfo_ad_subsidy_assp_ba.business_type_code == "11"
      );
    },
    paramsChange(params) {
      this.$refs.sumAccumulationRef &&
        this.$refs.sumAccumulationRef.paramsChange(params);
      this.$refs.orgSumAccumulationRef &&
        this.$refs.orgSumAccumulationRef.paramsChange(params);
    }
  },
  computed: {
    widthLength() {
      // 如果是在Iframe内，宽度给100%
      if (
        window.self !== window.top ||
        this.$route.query.display === "single"
      ) {
        return {
          width: "100%"
        };
      } else {
        return {
          width: "calc(100% - 192px) !important"
        };
      }
    }
  }
});
</script>
<style lang="scss">
.task-page {
  padding: 0px 8px;
}
</style>
