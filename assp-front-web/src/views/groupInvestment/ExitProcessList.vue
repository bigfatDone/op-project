<template>
  <div class="acticity-list" v-loading="loading">
    <el-form :inline="true" :model="searchParams" class="search-form">
      <el-form-item label="事业线">
        <el-select
          style="width: 200px"
          :clearable="hasAsspAdmin()"
          placeholder="选择事业线"
          v-model="searchParams.belong_market_classify"
        >
          <el-option
            v-for="item of belongClassifyList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      
      <el-form-item label="申请类型">
        <el-select
          style="width: 200px"  
          placeholder="选择申请类型"
          v-model="searchParams.applyType"
          clearable
        >
          <el-option
            v-for="item of applyTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      
      <el-form-item label="状态">
        <el-select
          style="width: 200px"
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
      </el-form-item>
      
      <el-form-item label="申请日期">
        <el-date-picker
          v-model="searchParams.startTime"
          type="datetimerange"
          range-separator="至"
          start-placeholder="申请日期开始日期"
          end-placeholder="申请日期结束日期"
          value-format="timestamp"
          style="width: 400px"
        >
        </el-date-picker>
      </el-form-item>
      
      <el-form-item label="商场组织编码">
        <el-input
          v-model="searchParams.mall_organization_code"
          clearable
          placeholder="输入商场组织编码精准搜索"
          style="width: 200px"
        ></el-input>
      </el-form-item>
      
      <el-form-item label="商场名称">
        <el-input
          v-model="searchParams.mall_name"
          clearable
          placeholder="输入商场名称模糊搜索"
          style="width: 200px"
        ></el-input>
      </el-form-item>
      
      <el-form-item label="经营权编码">
        <el-input
          v-model="searchParams.rights_code"
          clearable
          placeholder="输入经营权编码精确搜索"
          style="width: 200px"
        ></el-input>
      </el-form-item>
      
      <el-form-item label="流程编号">
        <el-input
          v-model="searchParams.id"
          clearable
          placeholder="输入流程编号精确搜索"
          style="width: 200px"
        ></el-input>
      </el-form-item>
      
      <el-form-item>
        <el-button type="primary" @click="search">搜索</el-button>
        <el-button type="primary" @click="exportInfoList">导出</el-button>
      </el-form-item>
    </el-form>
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
                  ['APPLYING', 'REJECT'].includes(scope.row.status) && hasPermission('marketMainInfoBatchStop')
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
        @current-change="search()"
        :current-page.sync="pageParams.pageNo"
        :page-sizes="[20, 50, 100, 200, 300]"
        :page-size.sync="pageParams.pageSize"
        :total="pageParams.total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
    <SelectMallRightDialog ref="selectMallDialog" />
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
import { useClassify } from "@/views/groupInvestment/composables/useClassify";
import SelectMallRightDialog from "./components/SelectMallRightDialog.vue";
import subsidyWithWorkflow from "@/api/subsidyWithWorkflow";

export default defineComponent({
  mixins: [Permission],
  components: {
    SelectMallRightDialog
  },
  setup() {
    const selectMallDialog = ref(null);

    const router = useRouter();
    const route = useRoute();
    const { userId, isOppein, hasAuthority } = useUserInfo();
    const { tableHeader, exportTableHeader } = useApplyTable();
    const { belongClassifyList, hasAsspAdmin, hasMalladmin } = useClassify();
    watch(
      () => belongClassifyList.value,
      val => {
        if (belongClassifyList.value.length && !hasAsspAdmin()) {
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
    const searchParams = ref({
      belong_market_classify: "",
      status: "",
      startTime: [],
      mall_organization_code: "",
      mall_name: "",
      id: "",
      rights_code: ""
    });

    const applyTypeOptions = [
      { label: "遗留下单申请", value: "YLXDSCSQLC" },
      { label: "经销商信息变更信息", value: "JXSXSXBGSQLC" },
      { label: "经销商退出申请", value: "TCLC" },
    ];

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
    // 获取当前用户的事业线和线别参数，提供给工作流接口过滤使用
    async function getLinePermission(params) {
      const res = await subsidyWithWorkflow.getClassifyAuth({
        classifyList: [params]
      });
      if (res.manageLineScope === "all") {
        return [];
      }
      if (res.manageLineIdList.length > 0) {
        return res.manageLineIdList;
      } else {
        return ["-1"];
      }
    }
    // 处理工作流接口所需的参数
    async function handleParams(config = {}) {
      const formParams = { eq: {}, like: {}, in: {} };
      if (searchParams.value.belong_market_classify) {
        formParams.eq = {
          belong_market_classify: searchParams.value.belong_market_classify
        };
      } else if (!hasAsspAdmin()) {
        if (!belongClassifyList.value || belongClassifyList.value.length == 0) {
          return null;
        }
        formParams.in = {
          belong_market_classify: belongClassifyList.value.map(
            item => item.value
          )
        };
      }
      if (hasMalladmin()) {
        const line = await getLinePermission(searchParams.value.belong_market_classify);
        if (line.length > 0) {
          formParams.in.belong_line = line;
        }
      }
      if (searchParams.value.mall_organization_code) {
        formParams.eq.mall_organization_code = searchParams.value.mall_organization_code.toUpperCase();
      }
      if (searchParams.value.mall_name) {
        formParams.like.mall_name = searchParams.value.mall_name;
      }
      if (searchParams.value.rights_code) {
        formParams.eq.rights_code = searchParams.value.rights_code;
      }

      let tableName = "dyfo_market_info_base";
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

      let modelKey = [];
      if (searchParams.value.applyType) {
        if (searchParams.value.applyType === 'TCLC') {
          belongClassifyList.value.forEach(item => {
            modelKey.push(`${item.value}_${searchParams.value.applyType}_JT`);
            modelKey.push(`${item.value}_${searchParams.value.applyType}_SC`);
            modelKey.push(`${item.value}_${searchParams.value.applyType}_CONFIRM_JT`);
          });
        } else if (searchParams.value.applyType === 'JXSXSXBGSQLC') {
          modelKey.push(`${searchParams.value.applyType}_JT`);
          modelKey.push(`${searchParams.value.applyType}_SC`);
        } else {
          modelKey.push(`${searchParams.value.applyType}`);
        }
      } else {
        applyTypeOptions.forEach(item => {
          if (item.value === 'TCLC') {
            belongClassifyList.value.forEach(it => {
              modelKey.push(`${it.value}_${item.value}_JT`);
              modelKey.push(`${it.value}_${item.value}_SC`);
              modelKey.push(`${it.value}_${item.value}_CONFIRM_JT`);
            });
          } else if (item.value === 'JXSXSXBGSQLC') {
            modelKey.push(`${item.value}_JT`);
            modelKey.push(`${item.value}_SC`);
          } else {
            modelKey.push(`${item.value}`);
          }
        });
      }
      modelKey = modelKey.map(item => {
        if (item.includes('TCLC')) {
          return item.substring(0, 2) + '_' + item.substring(3);
        } else {
          return item;
        }
      });
      params.processInstanceParam.modelKey = {
        value: modelKey,
        queryType: "IN"
      };

      if (!config.noPage) {
        params.pageSize = pageParams.value.pageSize;
        params.pageNo = pageParams.value.pageNo;
      }
      return params;
    }

    // 搜索
    async function search() {
      const params = await handleParams();
      if (!params) return;
      loading.value = true;
      const res = await flowCenter.getFlowInstListByEs(params);
      loading.value = false;
      if (res.status) {
        res.data.records.forEach(item => {
          if (item.modelKey.includes('TCLC')) {
            if (!item['dyfo_market_rights_base']) {
              item['dyfo_market_rights_base'] = {};
            }
            if (item['dyfo_market_info_base']) {
              for (let key in item['dyfo_market_info_base']) {
                item['dyfo_market_rights_base'][key] = item['dyfo_market_info_base'][key];
              }
            }
          } else if (item.modelKey.includes('YLXDSCSQLC')) {
            if (!item['dyfo_market_rights_base']) {
              item['dyfo_market_rights_base'] = {};
            }
            if (item['dyfo_market_info_base']) {
              for (let key in item['dyfo_market_info_base']) {
                item['dyfo_market_rights_base'][key] = item['dyfo_market_info_base'][key];
              }
            }
          } else if (item.modelKey.includes('JXSXSXBGSQLC')) {
            if (!item['dyfo_market_rights_base']) {
              item['dyfo_market_rights_base'] = {};
            }
            if (item['dyfo_market_change_info_apply']) {
              for (let key in item['dyfo_market_change_info_apply']) {
                item['dyfo_market_rights_base'][key] = item['dyfo_market_change_info_apply'][key];
              }
            }
          }
        });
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
      params.exportFileName = "经销商退出申请明细";
      params.exportSheets = [
        {
          sheetName: "经销商退出申请明细",
          headers: exportTableHeader.value
        }
      ];
      flowCenter.exportInstListV2NoAuth(params).then(res => {
        downloadFile(res, `经销商退出申请明细.xlsx`);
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

    function openExit() {
      if (selectMallDialog.value) {
        selectMallDialog.value.openPage();
      }
    }
    onMounted(async () => {
      if (
        hasAsspAdmin() ||
        (belongClassifyList.value && belongClassifyList.value.length)
      ) {
        search();
      }
    });

    return {
      loading,
      isOppein,
      belongClassifyList,
      applyTypeOptions,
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
      selectMallDialog,
      openExit,
      handleBatchStop,
      hasAsspAdmin
    };
  }
});
</script>
