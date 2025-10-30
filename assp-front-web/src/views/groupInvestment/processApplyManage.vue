<template>
  <div v-loading.fullscreen.lock="loading">
    <el-row
      :gutter="20"
      type="flex"
      style="margin-top: 10px;flex-wrap: wrap;margin-left: 10px;"
    >
      <el-col :span="4">
        <el-select
          style="width:100%;"
          :clearable="hasGroupInvestmentAdmin()"
          placeholder="所属事业部"
          filterable
          v-model="searchParams.belongMarketClassify"
        >
          <el-option
            v-for="item of belongClassifyList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-col>
      <el-col :span="4">
        <el-select
          style="width:100%;"
          clearable
          placeholder="流程类型"
          filterable
          v-model="searchParams.flowType"
        >
          <el-option
            v-for="item of optionsList.flowType"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-col>
      <el-col :span="4">
        <el-select
          style="width:100%;"
          clearable
          placeholder="流程状态"
          filterable
          v-model="searchParams.flowStatus"
        >
          <el-option
            v-for="item of optionsList.flowStatus"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-col>
      <el-col :span="4">
        <el-select
          style="width:100%;"
          clearable
          placeholder="是否废弃"
          filterable
          v-model="searchParams.hasCancel"
        >
          <el-option
            v-for="item of optionsList.isNumberTrue"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-col>
      <el-col :span="6">
        <el-date-picker
          style="width: 100%;"
          v-model="searchParams.time"
          type="daterange"
          value-format="timestamp"
          range-separator="至"
          start-placeholder="申请开始日期"
          end-placeholder="申请结束日期"
        >
        </el-date-picker>
      </el-col>
      <el-col :span="4">
        <el-input
          size="small"
          clearable
          style="width:100%;"
          placeholder="输入客户姓名/客户手机号码搜索"
          v-model="searchParams.searchKeyWord"
        ></el-input>
      </el-col>
      <el-col :span="4">
        <el-input
          size="small"
          clearable
          style="width:100%;"
          placeholder="输入流程编码搜索"
          v-model="searchParams.flowInstanceId"
        ></el-input>
      </el-col>
      <el-col :span="5">
          <div class="searchBar">
            <el-button
              size="small"
              icon="el-icon-search"
              type="primary"
              @click="search(true)"
              >搜索
            </el-button>
            <el-button
              style="margin-left: 20px;"
              size="small"
              type="primary"
              v-if="hasPermission('customerManage_export')"
              @click="handleExport()"
              >导出
            </el-button>
          </div>
      </el-col>
    </el-row>
    <div style="margin-top:15px">
      <op-table :data="tableData" style="height:580px;">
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
                scope.row.flowStatus == 'APPLYING' ||
                  scope.row.flowStatus == 'REJECT'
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
                  scope.row.flowType == 'QUALIFICATION_APPROVAL_PROCESS' &&
                  scope.row.currentProgress != 'COMPLETED'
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
      <el-pagination
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="pageParams.pageNo"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="pageParams.pageSize"
        :total="pageParams.total"
        style="text-align: right;"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import {
  flowType,
  flowStatus,
  isNumberTrue,
  investmentChannels
} from "./constract/dic";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { Message, MessageBox, Loading } from "element-ui";
import { useClassify } from "@/views/groupInvestment/composables/useClassify";

import { defineComponent, ref, onMounted, watch, getCurrentInstance } from "vue-demi";
import investment from "@/api/investment";
import moment from "moment"; //日期格式化插件
import useUserInfo from "@/hooks/useUserInfo";
import Permission from "@/mixins/permission.js";
import { downloadFile } from "@/helper/tool";

export default defineComponent({
  name: "processApplyManage",
  mixins: [Permission],
  setup() {
    const router = useRouter();
    const route = useRoute();
    const vm = getCurrentInstance();
    const { userId } = useUserInfo();
    const { belongClassifyList, hasGroupInvestmentAdmin } = useClassify();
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
          const peek = isNumberTrue.find(
            item => item.value == props.row.hasCancel
          );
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
        width: 150,
        template: (h, props) => {
          return h("span", props.row.currNodeName != "旧商填写转让类协议签订" ? props.row.currUserName : "");
        }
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
      belongMarketClassify: "",
      flowType: null,
      flowStatus: null,
      hasCancel: null,
      time: null,
      searchKeyWord: null,
      flowInstanceId: null
    });
    const pageParams = ref({
      pageSize: 20,
      pageNo: 1,
      total: 0
    });
    const optionsList = ref({
      flowType: flowType,
      flowStatus: flowStatus,
      isNumberTrue: isNumberTrue
    });
    watch(
      () => belongClassifyList.value,
      val => {
        if (belongClassifyList.value.length && !hasGroupInvestmentAdmin()) {
          searchParams.value.belongMarketClassify =
            belongClassifyList.value[0].value;
        }
        if (belongClassifyList.value.length) {
          search();
        }
      },
      {
        immediate: true
      }
    );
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
      const params = {
        ...searchParams.value,
        pageNo: pageParams.value.pageNo,
        pageSize: 1000
      };
      if (searchParams.value.time && searchParams.value.time.length) {
        params.createDtStart = moment(searchParams.value.time[0]).format(
          "YYYY-MM-DD HH:mm:ss"
        );
        params.createDtEnd = moment(searchParams.value.time[1]).format(
          "YYYY-MM-DD HH:mm:ss"
        );
      }
      delete params.time;
      investment
        .potentialCustomerFlowInsListAll(params)
        .then(res => {
          tableData.value = res.data.records;
          pageParams.value.total = res.data.total;
        })
        .finally(() => {
          loading.value = false;
        });
    }
    function handleExport() {
      const params = {
        ...searchParams.value,
        pageNo: pageParams.value.pageNo,
        pageSize: pageParams.value.pageSize,
        exportFileName: "流程申请明细",
        exportSheets: getExportSheets()
      };
      let loadingInstance = Loading.service({ fullscreen: true }); //开始
      investment.potentialCustomerFlowInsAllExport(params).then(res => {
        loadingInstance.close(); // 结束
        downloadFile(res, `流程申请明细${moment().format("YYYY-MM-DD")}.xlsx`);
      });
    }
    function getExportSheets() {
      return [
        {
          sheetName: "流程申请明细",
          headers: [
            {
              headerName: "流程编号",
              field: "flowInstanceId"
            },
            {
              headerName: "标题",
              field: "flowTitle"
            },
            {
              headerName: "流程类型",
              field: "flowType",
              format: {
                type: "DICT",
                enumFormat: flowType.map(i => {
                  return {
                    key: i.value,
                    value: i.label
                  };
                })
              }
            },
            {
              headerName: "状态",
              field: "flowStatus",
              format: {
                type: "DICT",
                enumFormat: flowStatus.map(i => {
                  return {
                    key: i.value,
                    value: i.label
                  };
                })
              }
            },
            {
              headerName: "是否废弃",
              field: "hasCancel",
              format: {
                type: "DICT",
                enumFormat: isNumberTrue.map(i => {
                  return {
                    key: i.value,
                    value: i.label
                  };
                })
              }
            },
            {
              headerName: "客户姓名",
              field: "customerName"
            },
            {
              headerName: "客户手机号码",
              field: "customerMobile"
            },
            {
              headerName: "所属事业部",
              field: "belongMarketClassifyName"
            },
            {
              headerName: "招商渠道",
              field: "channel",
              format: {
                type: "DICT",
                enumFormat: investmentChannels.map(i => {
                  return {
                    key: i.value,
                    value: i.label
                  };
                })
              }
            },
            {
              headerName: "品牌-品类",
              field: "brandCategoryName"
            },
            {
              headerName: "所属线别",
              field: "belongLineName"
            },
            {
              headerName: "市场级别",
              field: "marketLevelName"
            },
            {
              headerName: "所属省级",
              field: "province"
            },
            {
              headerName: "所属地级市",
              field: "city"
            },
            {
              headerName: "所属县级",
              field: "county"
            },
            {
              headerName: "当前节点",
              field: "currNodeName"
            },
            {
              headerName: "当前节点处理人",
              field: "currUserName"
            },
            {
              headerName: "申请人",
              field: "applicant"
            },
            {
              headerName: "申请时间",
              field: "applicantTime",
              format: {
                type: "TIME",
                timeFormat: "yyyy-MM-dd HH:mm:ss"
              }
            }
          ]
        }
      ];
    }
    onMounted(async () => {
      if (belongClassifyList.value.length) {
        search();
      }
    });
    return {
      searchParams,
      tableHeader,
      tableData,
      loading,
      optionsList,
      userId,
      belongClassifyList,
      pageParams,
      hasGroupInvestmentAdmin,

      search,
      handleClick,
      handleExport
    };
  }
});
</script>
<style lang="scss" scoped>
::v-deep .el-col {
  margin-bottom: 20px;
}
</style>
