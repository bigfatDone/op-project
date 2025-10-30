<template>
  <div class="done">
    <div class="form-box">
      <template v-if="procDefKey === 'ZJYXSYBZDLCCS'">
        <form-content v-if="taskDetail" :formDetail="taskDetail" toReader>
          >
          <time-notice
            slot="timeNotice"
            :instId="instId"
            :task-detail="taskDetail"
            v-if="isShowTimeNotice(taskDetail)"
          ></time-notice>
        </form-content>
      </template>
      <template v-else>
        <template v-if="taskId">
          <form-content :taskId="taskId" :readOnly="true" :showMsg="true">
            <template #headLeft>
              <el-button class="form-box__back" @click="back">返回</el-button>
            </template>
          </form-content>
        </template>
        <template v-else-if="instId">
          <form-content
            :instId="instId"
            v-if="taskDetail"
            :readOnly="true"
            :showMsg="true"
          >
            <template #headLeft>
              <el-button class="form-box__back" @click="back">返回</el-button>
            </template>
            <time-notice
              slot="timeNotice"
              :instId="instId"
              :task-detail="taskDetail"
              v-if="isShowTimeNotice(taskDetail)"
            ></time-notice>
          </form-content>
        </template>
      </template>
    </div>
    <flow-record :instId="instId" v-if="isGroup"></flow-record>
    <flow-diagram :instId="instId"></flow-diagram>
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
<script>
import miopFlowCenter from "../../api/flowCenter";
import req from "@/request";
import { getFlowCenterParams } from "@/helper";
import { FLOW_CENTER_STATUS, BPM_STATUS } from "@/helper/constant";
import ApplyEsRecord from "./components/ApplyEsRecord";
import SumAccumulation from "./components/SumAccumulation";
import OrgSumAccumulation from "./components/OrgSumAccumulation";
export default {
  components: { ApplyEsRecord, SumAccumulation, OrgSumAccumulation },
  data() {
    return {
      instId: "",
      procDefKey: "",
      taskId: "",
      isGroup: true,
      loading: false,
      taskDetail: null,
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
      businessYear: "",
      businessType: "",
      tableHeader: [],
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
      }
    };
  },
  async created() {
    this.instId = this.$route.query.instId;
    this.procDefKey = this.$route.query.procDefKey;
    this.taskId = this.$route.query.taskId;
    let user = JSON.parse(sessionStorage.getItem("currentUser"));
    this.isGroup = user.attributes.orgId == "1";

    if (this.procDefKey && this.procDefKey === "ZJYXSYBZDLCCS") {
      this.loading = true;
      await this.getActivityInstanceTaskDetail();
    } else {
      miopFlowCenter
        .getInstDataDetail({
          id: this.instId,
          type: "PC"
        })
        .then(res => {
          this.taskDetail = res.data;
          if (this.taskDetail && this.taskDetail.data.dyfo_ad_subsidy_assp_ba) {
            // 营销补贴逻辑
            this.getSearch();
          }
        })
        .finally(() => {
          this.loading = false;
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
    getSearch() {
      this.handleHeader();
      this.businessYear = this.taskDetail.data.dyfo_ad_subsidy_assp_ba.business_year;
      this.businessType = this.taskDetail.data.dyfo_ad_subsidy_assp_ba.business_type;
      let baSearchParams = {
        business_year: this.taskDetail.data.dyfo_ad_subsidy_assp_ba
          .business_year,
        belong_classify_type: this.taskDetail.data.dyfo_ad_subsidy_assp_ba
          .belong_classify_type,
        org_code: this.taskDetail.data.dyfo_ad_subsidy_assp_ba.org_code,
        business_type: this.taskDetail.data.dyfo_ad_subsidy_assp_ba
          .business_type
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
    isShowRecord(taskDetail) {
      return (
        taskDetail &&
        taskDetail.data.dyfo_ad_subsidy_assp_ba &&
        taskDetail.data.dyfo_ad_subsidy_assp_ba.business_type_code == "11"
      );
    },
    isShowTimeNotice(taskDetail) {
      const isAd =
        taskDetail &&
        taskDetail.data.dyfo_ad_subsidy_assp_ba &&
        taskDetail.data.dyfo_ad_subsidy_assp_ba.business_type == "广告补贴" &&
        taskDetail.data.dyfo_ad_subsidy_assp_ba.business_year == "2023";
      return (
        isAd && ["APPLYING", "END", "STOP"].includes(taskDetail.processStatus)
      );
    },
    // 衣柜信息反馈任务详情
    async getActivityInstanceTaskDetail() {
      const infoFeedback = req.getContext().infoFeedback;
      const resp = await req
        .post(infoFeedback + "/activityInstance/taskDetail", {
          taskId: this.taskId,
          clientType: "PC"
        })
        .then(res => res.data)
        .catch(e => e)
        .finally(() => {
          this.loading = false;
        });
      if (resp && resp.status) {
        this.taskDetail = resp.data;
      }
    },
    back() {
      this.$router.go(-1);
    },
    paramsChange(params) {
      this.$refs.sumAccumulationRef &&
        this.$refs.sumAccumulationRef.paramsChange(params);
      this.$refs.orgSumAccumulationRef &&
        this.$refs.orgSumAccumulationRef.paramsChange(params);
    }
  }
};
</script>
<style scope>
.done {
  margin-top: -20px;
}
.form-box {
  position: relative;
}
.form-box__back {
  margin-right: 10px;
}
</style>
