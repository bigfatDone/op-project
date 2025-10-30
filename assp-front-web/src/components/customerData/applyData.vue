<template>
  <div class="acticity-list" v-loading="loading">
    <el-row :gutter="10">
      <el-col :span="3">
        <el-select
          style="width:100%"
          :clearable="isInvestmentAdmin"
          placeholder="选择事业线"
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
      <el-col :span="3">
        <el-select
          style="width:100%"
          placeholder="选择状态"
          v-model="searchParams.status"
          clearable
        >
          <el-option
            v-for="item of flowStatusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-col>
      <el-col :span="6">
        <el-input
          v-model="searchParams.id"
          clearable
          placeholder="输入流程编号精确搜索"
        ></el-input>
      </el-col>
      <el-col :span="6">
        <el-input
          v-model="searchParams.name"
          clearable
          placeholder="输入流程标题模糊搜索"
        ></el-input>
      </el-col>
      <el-col :span="6">
        <el-date-picker
          v-model="searchParams.startTime"
          type="datetimerange"
          range-separator="至"
          start-placeholder="提交开始时间"
          end-placeholder="提交结束时间"
          value-format="timestamp"
        >
        </el-date-picker>
      </el-col>
    </el-row>
    <el-row :gutter="10" style="margin: 10px 0;">
      <el-col :span="12">
        <el-button type="primary" @click="search()">搜索</el-button>
        <el-button type="primary" @click="exportInfoList">导出</el-button>
      </el-col>
    </el-row>
    <div>
      <template>
        <op-table :data="tableData">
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
          >
          </op-column>
          <op-column label="操作" width="200" fixed="right">
            <template slot-scope="scope">
              <el-button type="text" @click="viewTask(scope.row)"
                >查看</el-button
              >
              <el-button
                type="text"
                v-if="canDealTask(scope.row)"
                @click="dealTask(scope.row)"
                >处理</el-button
              >
              <el-button
                type="text"
                v-if="
                  ['APPLYING', 'REJECT'].includes(scope.row.status) &&
                    isOppein &&
                    false
                "
                @click="handleBatchStop(scope.row)"
                >终止</el-button
              >
            </template>
          </op-column>
        </op-table>
      </template>

      <el-pagination
        @size-change="search()"
        @current-change="search(1)"
        :current-page.sync="pageParams.pageNo"
        :page-sizes="[20, 50, 100, 200, 300]"
        :page-size.sync="pageParams.pageSize"
        :total="pageParams.total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import { defineComponent, ref, computed, watch, h, onMounted } from "vue-demi";
import { Message, MessageBox } from "element-ui";
import { FLOW_CENTER_STATUS } from "@/helper/constant";
import { getFlowCenterParams } from "@/helper";
import useUserInfo from "@/hooks/useUserInfo";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import Permission from "@/mixins/permission.js";
import flowCenter from "@/api/flowCenter";

import { downloadFile } from "@/helper/tool";

import { useApplyTable } from "./composables/useApplyTable";
import { useClassify } from "./composables/useClassify";

export default defineComponent({
  mixins: [Permission],
  setup() {
    const adminList = [
      "asspGroupAdmin",
      "asspAdmin",
      "asspSysAdmin",
      "ASSP-supervisor",
      "KQDCMXYW"
    ];
    const commonUser = ["marketClassifyManager"];
    const router = useRouter();
    const route = useRoute();
    const { userId, isOppein, hasAuthority } = useUserInfo();
    const { tableHeader, exportTableHeader } = useApplyTable();
    const { belongClassifyList, hasInvestmentAdmin } = useClassify(
      adminList,
      commonUser
    );
    const isInvestmentAdmin = hasInvestmentAdmin();
    watch(
      () => belongClassifyList.value,
      val => {
        if (belongClassifyList.value.length && !isInvestmentAdmin) {
          searchParams.value.belongMarketClassify =
            belongClassifyList.value[0].value;
          search();
        }
      }
    );
    const searchParams = ref({
      belongMarketClassify: "",
      status: "",
      startTime: [],
      name: "",
      id: ""
    });

    const flowStatusOptions = Object.keys(FLOW_CENTER_STATUS).map(key => {
      return {
        label: FLOW_CENTER_STATUS[key],
        value: key
      };
    });

    const pageParams = ref({
      pageNo: 1,
      pageSize: 20,
      total: 0
    });

    // 搜索
    const loading = ref(false);
    const tableData = ref([]);
    // 处理工作流接口所需的参数
    async function handleParams(config = {}) {
      const formParams = { eq: {}, like: {}, in: {} };
      if (searchParams.value.belongMarketClassify) {
        formParams.eq = {
          belong_market_classify: searchParams.value.belongMarketClassify
        };
      } else if (!isInvestmentAdmin) {
        if (!belongClassifyList.value || belongClassifyList.value.length == 0) {
          return null;
        }
        formParams.in = {
          belong_market_classify: belongClassifyList.value.map(
            item => item.value
          )
        };
      }
      if (searchParams.value.name) {
        formParams.eq.name = searchParams.value.name;
      }

      let tableName = "dyfo_survey_stat_apply";
      const params = {
        rolePlatformType: "ASSP",
        processInstanceParam: {},
        formTableParam: [getFlowCenterParams(tableName, formParams)]
      };
      if (searchParams.value.status) {
        params.processInstanceParam.status = {
          value: [searchParams.value.status],
          queryType: "EQ"
        };
      } else {
        params.processInstanceParam.status = {
          value: Object.keys(FLOW_CENTER_STATUS).map(key => key),
          queryType: "IN"
        };
      }
      if (searchParams.value.id) {
        params.processInstanceParam.id = {
          value: [searchParams.value.id],
          queryType: "EQ"
        };
      }
      if (
        searchParams.value.startTime &&
        searchParams.value.startTime.length == 2
      ) {
        params.processInstanceParam.startTime = {
          value: searchParams.value.startTime,
          queryType: "BETWEEN"
        };
      }
      if (!isOppein) {
        params.processInstanceParam.starterUserId = {
          value: [userId.value],
          queryType: "EQ"
        };
      }

      params.processInstanceParam.modelKey = {
        value: ["SQCZKKQSJMXLC"],
        queryType: "EQ"
      };

      if (!config.noPage) {
        params.pageSize = pageParams.value.pageSize;
        params.pageNo = pageParams.value.pageNo;
      }
      return params;
    }

    // 搜索
    async function search(notSetPageNo) {
      if (!notSetPageNo) {
        pageParams.value.pageNo = 1;
      }
      const params = await handleParams();
      if (!params) return;
      loading.value = true;
      const res = await flowCenter.getFlowInstListByEs(params);
      loading.value = false;
      if (res.status) {
        tableData.value = res.data.records;
        pageParams.value.total = res.data.total;
      }
    }
    async function exportInfoList() {
      const params = await handleParams({
        noPage: true
      });
      if (!params) return;
      loading.value = true;
      params.exportFileName = "申请查看客情数据流程明细";
      params.exportSheets = [
        {
          sheetName: "申请查看客情数据流程明细",
          headers: exportTableHeader.value
        }
      ];
      flowCenter.exportInstListV2NoAuth(params).then(res => {
        downloadFile(res, `申请查看客情数据流程明细.xlsx`);
        loading.value = false;
      });
    }

    // 单个任务处理
    function canDealTask(row) {
      if (row.finished) {
        return false;
      }
      const ids = row.groupTaskId.split(";");
      if (ids.length > 1) {
        return false;
      }
      if (row.groupUserId) {
        const hasCurrentTaskUserId = row.groupUserId.indexOf(userId.value) > -1;
        return hasCurrentTaskUserId;
      } else {
        return false;
      }
    }
    const category = "ZSLC";
    function dealTask(row) {
      const ids = row.groupTaskId.split(";");
      if (ids.length > 1) {
        Message.warning("该明细同时存在多个任务，请到代办任务处理");
      } else {
        router.push({
          name: "flowTask",
          query: {
            taskId: row.groupTaskId,
            instId: row.id
          },
          params: {
            category
          }
        });
      }
    }
    function viewTask(row) {
      router.push({
        name: "applyDetail",
        query: {
          instId: row.id
        },
        params: {
          category
        }
      });
    }

    function handleBatchStop(row) {
      MessageBox.confirm("确定终止单据？", "系统提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(async () => {
        loading.value = true;
        const res = await flowCenter.listBatchStop([row.id]).catch(() => {
          loading.value = false;
        });
        if (res.status) {
          Message.success("终止成功！");
          setTimeout(() => {
            loading.value = false;
            search();
          }, 500);
        }
      });
    }

    onMounted(async () => {
      if (isInvestmentAdmin) search();
      else if (belongClassifyList.value.length > 0) {
        searchParams.value.belongMarketClassify =
          belongClassifyList.value[0].value;
        search();
      }
    });

    return {
      loading,
      isOppein,
      isInvestmentAdmin,
      belongClassifyList,
      flowStatusOptions,
      searchParams,
      pageParams,
      tableHeader,
      exportTableHeader,
      tableData,
      search,
      exportInfoList,
      canDealTask,
      dealTask,
      viewTask,
      handleBatchStop
    };
  }
});
</script>
