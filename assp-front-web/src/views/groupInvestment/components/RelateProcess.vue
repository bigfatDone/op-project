<template>
  <div v-loading="loading">
    <div style="margin-top:15px">
      <op-table :data="tableData" v-loading="loading">
        <op-column
          v-for="column in tableHeader"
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
        <op-column label="操作" width="250" fixed="right">
          <template slot-scope="scope">
            <el-button
              type="text"
              size="small"
              @click="handleClick('view', scope.row)"
              >查看</el-button
            >
            <el-button
              type="text"
              size="small"
              v-if="
                scope.row.currUserId == userId &&
                  (scope.row.flowStatus == 'APPLYING' ||
                    scope.row.flowStatus == 'REJECT')
              "
              @click="handleClick('deal', scope.row)"
              >处理</el-button
            >
            <el-button
              type="text"
              size="small"
              v-if="
                (scope.row.flowStatus == 'APPLYING' ||
                  scope.row.flowStatus == 'REJECT') &&
                  route.query.type == 'edit' &&
                  hasPermission('intentionCustomerManage_progress_stop')
              "
              @click="handleClick('abort', scope.row)"
              >终止</el-button
            >
            <el-button
              type="text"
              size="small"
              v-if="
                scope.row.flowStatus == 'END' &&
                  scope.row.hasCancel == 0 &&
                  ['QUALIFICATION_APPROVAL_PROCESS', 'DEALER_TRANSFER_AGREEMENT_PROCESS'].includes(scope.row.flowType) &&
                  currentProgress != 'COMPLETED' &&
                  route.query.type == 'edit'
              "
              @click="handleClick('abandon', scope.row)"
              >废弃</el-button
            >
            <el-button
              v-if="scope.row.shareLinkUrl"
              type="text"
              size="small"
              @click="handleClick('copyLink', scope.row)"
              >复制链接</el-button
            >
          </template>
        </op-column>
      </op-table>
    </div>
  </div>
</template>
<script>
import {
  brandCategories,
  flowType,
  flowStatus,
  isTrue,
  investmentChannels
} from "../constract/dic";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { Message, MessageBox, Loading } from "element-ui";

import { defineComponent, ref, onMounted, watch, getCurrentInstance } from "vue-demi";
import investment from "@/api/investment";
import moment from "moment"; //日期格式化插件
import useUserInfo from "@/hooks/useUserInfo";
import Permission from "@/mixins/permission.js";

export default defineComponent({
  name: "RelateProcess",
  mixins: [Permission],
  props: {
    currentProgress: {
      type: String,
      default: ""
    }
  },
  setup() {
    const router = useRouter();
    const route = useRoute();
    const vm = getCurrentInstance();
    const { userId } = useUserInfo();
    const tableHeader = ref([
      {
        type: "index",
        label: "序号",
        width: 50
      },
      {
        prop: "flowInstanceId",
        label: "流程编号",
        width: 150
      },
      {
        prop: "flowTitle",
        label: "标题",
        width: 250
      },
      {
        prop: "flowType",
        label: "流程类型",
        width: 150,
        template: (h, props) => {
          const peek = flowType.find(item => item.value == props.row.flowType);
          return h("span", peek ? peek.label : "");
        }
      },
      {
        prop: "flowStatus",
        label: "状态",
        width: 150,
        template: (h, props) => {
          const peek = flowStatus.find(
            item => item.value == props.row.flowStatus
          );
          return h("span", peek ? peek.label : "");
        }
      },
      {
        prop: "hasCancel",
        label: "是否废弃",
        width: 150,
        template: (h, props) => {
          const peek = isTrue.find(item => item.value == props.row.hasCancel);
          return h("span", peek ? peek.label : "");
        }
      },
      {
        prop: "customerName",
        label: "客户姓名",
        width: 150
      },
      {
        prop: "customerMobile",
        label: "客户手机号码",
        width: 150
      },
      {
        prop: "belongMarketClassifyName",
        label: "所属事业部",
        width: 150
      },
      {
        prop: "channel",
        label: "招商渠道",
        width: 150,
        template: (h, props) => {
          const peek = investmentChannels.find(
            item => item.value == props.row.channel
          );
          return h("span", peek ? peek.label : "");
        }
      },
      {
        prop: "brandCategoryName",
        label: "品牌-品类",
        width: 150
      },
      {
        prop: "belongLineName",
        label: "所属线别",
        width: 150
      },
      {
        prop: "marketLevelName",
        label: "市场级别",
        width: 150
      },
      {
        prop: "province",
        label: "所属省级",
        width: 150
      },
      {
        prop: "city",
        label: "所属地级市",
        width: 150
      },
      {
        prop: "county",
        label: "所属县级",
        width: 150
      },
      {
        prop: "currNodeName",
        label: "当前节点",
        width: 150
      },
      {
        prop: "currUserName",
        label: "当前节点处理人",
        width: 150
      },
      {
        prop: "applicant",
        label: "申请人",
        width: 150
      },
      {
        prop: "applicantTime",
        label: "申请时间",
        width: 180,
        template: (h, props) => {
          return h(
            "span",
            props.row.applicantTime &&
              moment(props.row.applicantTime).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      }
    ]);
    const loading = ref(false);
    const tableData = ref([]);
    const searchParams = ref({
      potentialCustomerId: ""
    });
    const optionsList = ref({
      brandCategories: brandCategories
    });
    function handleClick(type, row) {
      if (type == "view") {
        router.push({
          name: "groupInvestmentApplyDetaildone",
          query: {
            type: "view",
            instId: row.flowInstanceId
          }
        });
      } else if (type == "deal") {
        router.push({
          name: "flowTask",
          query: {
            taskId: row.currTaskId,
            instId: row.flowInstanceId
          }
        });
      } else if (type == "abort") {
        MessageBox.confirm(
          "是否确认要终止流程，终止后不可再恢复！",
          "终止确认",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          }
        ).then(() => {
          loading.value = true;
          investment
            .processInstanceStop(row.flowInstanceId)
            .then(res => {
              if (res.status) {
                Message.success("终止成功！");
                setTimeout(() => {
                  search();
                }, 1000);
              }
            })
            .finally(() => {
              loading.value = false;
            });
        });
      } else if (type == "abandon") {
        MessageBox.confirm(
          "是否确认要废弃该流程，废弃后不可再恢复！",
          "废弃确认",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          }
        ).then(() => {
          loading.value = true;
          investment
            .potentialCustomerFlowInsModify({ id: row.id, hasCancel: "1" })
            .then(res => {
              if (res.status) {
                Message.success("废弃成功");
                search();
              }
            })
            .finally(() => {
              loading.value = false;
            });
        });
      } else if (type == "copyLink") {
        vm.proxy.$copyText(row.shareLinkUrl).then(() => {
          Message.success("链接已复制到剪贴板");
        });
      }
    }
    function search() {
      loading.value = true;
      investment
        .potentialCustomerFlowInsList(searchParams.value)
        .then(res => {
          tableData.value = res.data;
        })
        .finally(() => {
          loading.value = false;
        });
    }

    onMounted(async () => {
      searchParams.value.potentialCustomerId = route.query.id;
      search();
    });
    return {
      searchParams,
      tableHeader,
      tableData,
      loading,
      optionsList,
      userId,
      route,

      search,
      handleClick
    };
  }
});
</script>
<style lang="scss" scoped></style>
