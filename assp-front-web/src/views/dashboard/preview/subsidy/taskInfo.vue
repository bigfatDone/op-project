<template>
  <div>
    <el-row :gutter="10">
      <el-col :span="4">
        <el-select
          style="width:100%"
          clearable
          placeholder="选择事业线"
          v-model="selection.businessOnlineId"
          @input="handleSelectChange($event, 'businessOnlineId')"
        >
          <el-option
            v-for="item of classifyList"
            name="businessOnlineId"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-col>
      <el-col :span="2" v-if="currentClassifyList.length > 1">
        <el-select
          style="width:100%"
          placeholder="选择品类"
          v-model="mergeCategoryCode"
          clearable
          @input="handleSelectChange($event, 'category')"
        >
          <el-option
            v-for="item of currentClassifyList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-col>
      <el-col :span="3">
        <el-select
          style="width:100%"
          clearable
          placeholder="选择补贴类型"
          v-model="selection.businessType"
          @input="handleSelectChange($event, 'businessType')"
        >
          <el-option
            v-for="item of subsidyTypes"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-col>
      <el-col :span="4" v-if="showYfHx">
        <el-select v-model="qufenYfHx">
          <el-option
            v-for="item in yfHxOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="3">
        <el-select
          style="width:100%"
          placeholder="选择制度年份"
          v-model="selection.year"
          clearable
          @input="handleSelectChange($event, 'year')"
        >
          <el-option
            v-for="item of yeasList"
            :key="item.year"
            :label="item.year"
            :value="item.year"
          ></el-option>
        </el-select>
      </el-col>
      <el-col :span="8">
        <span>补贴申报月份:</span>
        <el-date-picker
          v-model="applyDt"
          type="monthrange"
          range-separator="至"
          value-format="timestamp"
          start-placeholder="开始月份"
          end-placeholder="结束月份"
          :picker-options="pickerOptions"
          @change="handleDateChange"
        >
        </el-date-picker>
      </el-col>
    </el-row>
    <el-row :gutter="10" style="margin-top: 8px;">
      <el-col :span="8">
        <el-button type="primary" @click="search">查询</el-button>
        <el-button
          type="primary"
          v-if="canGetData.status && hasPermission('report_node_config')"
          @click="openNodeConfig"
          >打开节点属性配置</el-button
        >
        <el-tooltip
          class="item"
          effect="dark"
          content="导出办结单据的任务处理记录"
          placement="top"
        >
          <el-button
            type="primary"
            @click="exportTimeExcel"
            :loading="exportLoading"
            >导出任务处理记录</el-button
          >
        </el-tooltip>
        <el-button
          type="primary"
          @click="exportNodeInfoExcel"
          :loading="exportLoading"
          >导出结果</el-button
        >
      </el-col>
    </el-row>
    <el-row :gutter="10" style="margin-top: 8px;" v-if="tableData.length > 0">
      <chart-container :chartDoms="chartDoms"></chart-container>
    </el-row>
    <op-table :data="tableData" :loading="loading" style="margin: 2em 0 ;">
      <template v-for="column in tableHeaders">
        <op-column
          v-if="showStander(column)"
          :key="column.prop"
          :type="column.type"
          :width="column.width"
          :label="column.label"
          :template="column.template"
          :tooltip-template="column.tooltipTemplate"
          :header-tooltip="column.headerTooltip"
          :prop="column.prop"
          :fixed="column.fixed"
          :show-tooltip="column.showTooltip"
        >
        </op-column>
      </template>
    </op-table>

    <!-- drawer -->
    <el-drawer title="节点属性配置" :visible.sync="drawer" :with-header="false">
      <div class="drawer-container">
        <el-row :gutter="10">
          <el-col :span="6">
            <el-button type="primary" @click="saveConfig">保存</el-button>
          </el-col>
        </el-row>
        <op-table
          :data="nodeConfigData"
          :loading="loading"
          style="margin: 2em 0 ;"
        >
          <op-column prop="activityName" label="节点名称"></op-column>
          <op-column
            prop="standardFinishDay"
            label="标准完结时间（天）"
            width="160"
          >
            <template slot-scope="scope">
              <el-input v-model="scope.row.standardFinishDay"></el-input>
            </template>
          </op-column>
          <op-column label="操作" width="80">
            <template slot-scope="scope">
              <el-button type="text" @click="removeNodeConfig(scope.row)"
                >删除</el-button
              >
            </template>
          </op-column>
        </op-table>
      </div>
    </el-drawer>
  </div>
</template>
<script>
import { defineComponent, ref, computed, nextTick, onMounted } from "vue-demi";
import dashboard from "@/api/dashboard";
import { useSystemSelect } from "@/views/marketSubsidy/composables/useProject";
import { useMergeCategory } from "@/views/marketSubsidy/composables/useMergeClassify";
import Permission from "@/mixins/permission";

import * as echarts from "echarts";
import {
  NODE_COUNT_BAR,
  NODE_USE_TIME_AVERAGE_BAR,
  NODE_REJECT_COUNT_BAR
} from "../../composables/chartEl";
import { useCharts } from "../../composables/useCharts";

import { Message } from "element-ui";
import ChartContainer from "@/views/dashboard/components/ChartContainer";
import headerTooltip from "../../composables/headerTooltip";
import flowApi from "@/api/flow";
import { downloadFile } from "@/helper/tool";
export default defineComponent({
  mixins: [Permission],
  components: {
    ChartContainer
  },
  setup() {
    // 流程选择模块
    const {
      selection,
      classifyList,
      yeasList,
      allSubsidyTypes
    } = useSystemSelect();
    selection.value.businessType = 4;
    selection.value.year = "";

    const {
      mergeSelection,
      modelKeyList,
      mergeCategoryCode,
      mergeCategoryList
    } = useMergeCategory(selection);

    const currentClassifyList = computed(() => {
      const _list = mergeCategoryList.value.filter(x => !!x.value);
      _list.unshift({
        label: "全部",
        value: ""
      });
      return _list;
    });

    const subsidyTypes = computed(() => {
      const origin = [...allSubsidyTypes.value];
      // 调整补贴不在关系维护中配置，需要额外推入
      origin.push({
        label: "调整补贴",
        value: 13
      });
      return origin;
    });

    const canGetData = computed(() => {
      const hasSelect =
        !!mergeSelection.value.businessType &&
        applyDt.value &&
        applyDt.value.length > 0;
      return {
        status: hasSelect,
        message: "请选择补贴类型和申报年份"
      };
    });

    async function handleSelectChange(val, type) {
      // 因需求改成不再做联动清空
      // data.value = [];
      // if (type === "businessOnlineId") {
      //   selection.value.businessType = "";
      //   selection.value.year = "";
      //   mergeCategoryCode.value = "";
      // }
      // if (type === "category") {
      //   selection.value.year = "";
      //   selection.value.businessType = "";
      // }
      // if (type === "businessType") {
      //   selection.value.year = "";
      // }
    }

    // 申报时间区间
    const applyDt = ref([]);
    // 默认取当年
    applyDt.value = [
      new Date(new Date().getFullYear(), 0, 1).getTime(),
      new Date().getTime()
    ];
    const pickerOptions = ref({
      disabledDate(time) {
        if (applyDt.value && applyDt.value.length > 0) {
          const year = new Date(applyDt.value[0]).getFullYear();
          return time.getFullYear() !== year;
        }
        return false;
      },
      onPick({ maxDate, minDate }) {
        if (maxDate && minDate) {
          const startYear = new Date(minDate).getFullYear();
          const endYear = new Date(maxDate).getFullYear();
          if (startYear !== endYear) {
            // 如果开始日期和结束日期不在同一年，清空选择的日期范围
            Message.error("申报时间不允许跨年选择");
            nextTick(() => {
              applyDt.value = [];
            });
          }
        }
      }
    });

    // 修改选择后，结束时间是所选月份的最后一天的23:59:59
    function handleDateChange(value) {
      if (value && value.length > 0) {
        const end = new Date(value[1]);
        end.setMonth(end.getMonth() + 1);
        end.setDate(0);
        end.setHours(23);
        end.setMinutes(59);
        end.setSeconds(59);
        applyDt.value[1] = end.getTime();
      }
    }
    // 是否区分预发核销
    const qufenYfHx = ref("ALL");
    const showYfHx = computed(() => {
      return mergeSelection.value.businessType == 9;
    });
    const yfHxOptions = [
      { label: "全部", value: "ALL" },
      { label: "区分预发核销", value: "YF_HX" }
    ];

    /**
     * 列表搜索逻辑
     */
    const tableData = ref([]);
    const tableHeaders = [
      {
        label: "节点名称",
        prop: "name",
        headerTooltip: headerTooltip.nodeName,
        width: 160
      },
      {
        label: "申请单量",
        prop: "requestCount",
        headerTooltip: headerTooltip.nodeRequestCount,
        width: 90
      },
      {
        label: "完结单量",
        headerTooltip: headerTooltip.nodeDoneCount,
        prop: "doneCount",
        width: 90
      },
      {
        label: "在途单量",
        prop: "runningCount",
        headerTooltip: headerTooltip.nodeRunningCount,
        width: 90,
        template: (h, props) => {
          return props.row.runningCount || "0";
        }
      },
      {
        label: "节点停留单量",
        prop: "stayInCurrentCount",
        headerTooltip: headerTooltip.nodeStayCount,
        width: 110,
        template: (h, props) => {
          return props.row.stayInCurrentCount || "0";
        }
      },
      {
        label: "在途已处理次数",
        prop: "hasDoneButProcessStillRunningCount",
        headerTooltip: headerTooltip.nodeStayDealCount,
        width: 120,
        template: (h, props) => {
          return props.row.hasDoneButProcessStillRunningCount || "0";
        }
      },
      {
        label: "完结已处理次数",
        prop: "hasDoneAndProcessIsDoneCount",
        headerTooltip: headerTooltip.nodeDoneDealCount,
        width: 120,
        template: (h, props) => {
          return props.row.hasDoneAndProcessIsDoneCount || "0";
        }
      },
      {
        label: "存在驳回次数",
        prop: "hasRejectCount",
        headerTooltip: headerTooltip.rejectCount,
        width: 110,
        template: (h, props) => {
          return props.row.hasRejectCount || "0";
        }
      },
      {
        label: "平均节点驳回次数",
        prop: "avgRejectCount",
        headerTooltip: headerTooltip.avgRejectCount,
        width: 140,
        template: (h, props) => {
          return props.row.avgRejectCount || "0";
        }
      },
      {
        label: "平均耗时(系统)",
        prop: "avgSystemTakesTime",
        headerTooltip: headerTooltip.nodeAvgTaskTime,
        width: 80,
        template: (h, props) => {
          return props.row.avgSystemTakesTime || "0";
        }
      },
      {
        label: "平均耗时(工作日)",
        prop: "avgWorkTakesTime",
        headerTooltip: headerTooltip.nodeAvgTaskWorkTime,
        width: 90,
        template: (h, props) => {
          return props.row.avgWorkTakesTime || "0";
        }
      },
      {
        label: "标准审核时限(工作日)",
        headerTooltip: headerTooltip.standardTime,
        prop: "standardFinishDay",
        width: 100
      },
      {
        label: "节点准时率",
        prop: "onTimePercent",
        headerTooltip: headerTooltip.nodeOnTimeRate,
        width: 100,
        template: (h, props) => {
          if (props.row.onTimePercent && props.row.onTimePercent < 80) {
            return h(
              "span",
              {
                style: {
                  color: "red"
                }
              },
              props.row.onTimePercent + "%"
            );
          } else {
            return props.row.onTimePercent
              ? props.row.onTimePercent + "%"
              : "-";
          }
        }
      }
    ];
    const loading = ref(false);
    function showStander(row) {
      if (row.prop === "standardFinishDay" || row.prop === "onTimePercent") {
        return selection.value.year;
      } else {
        return true;
      }
    }

    const getTableData = async () => {
      if (!canGetData.value.status) {
        Message.warning(canGetData.value.message);
        return;
      }
      loading.value = true;
      const res = await dashboard.nodeInfoReport({
        belongClassifyType: selection.value.businessOnlineId,
        subsidyYear: mergeSelection.value.year,
        subsidyTypeCode: mergeSelection.value.businessType,
        modelKeyList: modelKeyList.value,
        applyStartDt: applyDt.value[0] || "",
        applyEndDt: applyDt.value[1] || "",
        searchType: qufenYfHx.value
      });
      defaultNodeNameList.value = res.map(x => x.name);
      tableData.value = res;
      loading.value = false;
    };

    /**
     * 图表相关逻辑
     */
    const { setBaseCountBarData } = useCharts();
    const chartDoms = ref([
      {
        title: "当前停留单数&在途已处理单数&完结已处理单数",
        el: NODE_COUNT_BAR,
        tooltips: "各事业部发起单量和完结单量柱状图。数据也可见上表。",
        span: 2
      },
      {
        title: "平均驳回次数",
        el: NODE_USE_TIME_AVERAGE_BAR,
        tooltips: "数据也可见上表",
        span: 2
      },
      {
        title: "平均耗时(工作日)",
        el: NODE_REJECT_COUNT_BAR,
        tooltips: "数据也可见上表",
        span: 2
      }
    ]);
    const nodeCountBarInst = ref(null);
    const nodeUseTimeAverageBarInst = ref(null);
    const nodeRejectCountBarInst = ref(null);

    function initChartInst() {
      if (!nodeCountBarInst.value) {
        nodeCountBarInst.value = echarts.init(
          document.getElementById(NODE_COUNT_BAR)
        );
      }
      if (!nodeUseTimeAverageBarInst.value) {
        nodeUseTimeAverageBarInst.value = echarts.init(
          document.getElementById(NODE_USE_TIME_AVERAGE_BAR)
        );
      }
      if (!nodeRejectCountBarInst.value) {
        nodeRejectCountBarInst.value = echarts.init(
          document.getElementById(NODE_REJECT_COUNT_BAR)
        );
      }
    }
    function disposeChartInst() {
      const instList = [
        nodeCountBarInst,
        nodeUseTimeAverageBarInst,
        nodeRejectCountBarInst
      ];
      instList.forEach(item => {
        if (item.value) {
          item.value.dispose();
          item.value = null;
        }
      });
    }
    async function getChartsData() {
      if (!tableData.value.length) return;
      initChartInst();
      let nodeCountBarData = [];
      let nodeUseTimeAverageBarData = [];
      let nodeRejectCountBarData = [];
      tableData.value.forEach(item => {
        nodeCountBarData.push({
          label: item.name,
          source: [
            item.stayInCurrentCount,
            item.hasDoneButProcessStillRunningCount,
            item.hasDoneAndProcessIsDoneCount
          ]
        });

        nodeUseTimeAverageBarData.push({
          label: item.name,
          source: [item.avgRejectCount]
        });

        nodeRejectCountBarData.push({
          label: item.name,
          source: [item.avgWorkTakesTime]
        });
      });
      setBaseCountBarData(nodeCountBarInst, nodeCountBarData, [
        "当前停留单数",
        "在途已处理单数",
        "完结已处理单数"
      ]);
      setBaseCountBarData(
        nodeUseTimeAverageBarInst,
        nodeUseTimeAverageBarData,
        ["平均驳回次数"]
      );
      setBaseCountBarData(nodeRejectCountBarInst, nodeRejectCountBarData, [
        "平均耗时(工作日)"
      ]);
    }

    async function search() {
      disposeChartInst();
      await getTableData();
      await getChartsData();
    }

    onMounted(() => {
      setTimeout(() => {
        search();
      }, 100);
    });
    /**
     * 节点配置相关逻辑
     */
    const drawer = ref(false);
    const defaultNodeNameList = ref([]);

    // 加载节点配置
    async function openNodeConfig() {
      const res = await dashboard.queryActivifyNodeConfig({
        pageSize: 100,
        pageNo: 1,
        subsidyYear: mergeSelection.value.year,
        subsidyTypeCode: mergeSelection.value.businessType
      });
      if (defaultNodeNameList.value.length > 0) {
        nodeConfigData.value = defaultNodeNameList.value.map(n => {
          const currentItem = res.records.find(x => x.activityName === n);
          if (currentItem) {
            return currentItem;
          } else {
            return {
              activityName: n,
              standardFinishDay: 0
            };
          }
        });
      } else {
        nodeConfigData.value = res.records;
      }

      drawer.value = true;
    }

    // 保存和更新节点配置
    async function saveConfig() {
      const list = nodeConfigData.value.map(item => {
        item.standardFinishDay = Number(item.standardFinishDay);
        return item;
      });
      const res = await dashboard.updateActivifyNodeConfig({
        subsidyYear: mergeSelection.value.year,
        subsidyTypeCode: mergeSelection.value.businessType,
        configList: list
      });
      Message.success("保存成功");
    }

    // 删除单个节点数据
    async function removeNodeConfig(row) {
      const res = await dashboard.deleteActivifyNodeConfig({
        idList: [row.id]
      });
      await openNodeConfig();
      Message.success("删除成功");
    }

    const nodeConfigData = ref([]);

    /**
     * 导出逻辑
     */
    // 导出任务处理记录
    const exportLoading = ref(false);
    async function exportTimeExcel() {
      if (
        applyDt.value.length === 0 ||
        !applyDt.value[0] ||
        !applyDt.value[1]
      ) {
        Message.warning("请选择申报时间");
        return;
      }
      exportLoading.value = true;
      const res = await flowApi.exportTime({
        category: "",
        modelKeys: modelKeyList.value,
        startTime: applyDt.value[0] || null,
        endTime: applyDt.value[1] || null,
        status: ["END"]
      });
      exportLoading.value = false;
      downloadFile(res.data, "任务处理记录.xlsx");
    }

    async function exportNodeInfoExcel() {
      if (
        applyDt.value.length === 0 ||
        !applyDt.value[0] ||
        !applyDt.value[1]
      ) {
        Message.warning("请选择申报时间");
        return;
      }
      exportLoading.value = true;
      const res = await flowApi.exportNoeInfo({
        belongClassifyType: selection.value.businessOnlineId,
        subsidyYear: mergeSelection.value.year,
        subsidyTypeCode: mergeSelection.value.businessType,
        modelKeyList: modelKeyList.value,
        applyStartDt: applyDt.value[0] || "",
        applyEndDt: applyDt.value[1] || "",
        searchType: qufenYfHx.value
      });
      exportLoading.value = false;
      downloadFile(res.data, "节点信息.xlsx");
    }

    return {
      tableData,
      tableHeaders,
      showStander,
      loading,

      selection,
      classifyList,
      yeasList,
      mergeSelection,
      mergeCategoryCode,
      currentClassifyList,
      subsidyTypes,
      canGetData,

      applyDt,
      pickerOptions,
      handleDateChange,
      qufenYfHx,
      showYfHx,
      yfHxOptions,
      handleSelectChange,
      search,

      drawer,
      defaultNodeNameList,
      nodeConfigData,
      openNodeConfig,
      saveConfig,
      removeNodeConfig,

      chartDoms,
      exportLoading,
      exportTimeExcel,
      exportNodeInfoExcel
    };
  }
});
</script>
<style lang="postcss" scoped>
.drawer-container {
  padding: 1em;
}
</style>
