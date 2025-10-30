<template>
  <div class="acticity-list" v-loading="loading">
    <el-row :gutter="10">
      <el-col :span="3">
        <el-select
          :disabled="isDisabled"
          style="width:100%"
          clearable
          placeholder="选择事业线"
          v-model="selection.classifyCode"
        >
          <el-option
            v-for="item of classifyList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-col>
      <el-col :span="3">
        <el-select
          :disabled="isDisabled"
          style="width:100%"
          clearable
          placeholder="选择填报类型"
          v-model="selection.businessType"
        >
          <el-option
            v-for="item of subsidyTypes"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-col>
      <el-col :span="4">
        <el-select
          :disabled="isDisabled"
          style="width:100%"
          clearable
          placeholder="选择所属流程"
          v-model="selection.modelKey"
        >
          <el-option
            v-for="item of processKeys"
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
        <el-date-picker
          v-model="searchParams.startTime"
          type="datetimerange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="timestamp"
        >
        </el-date-picker>
      </el-col>
      <el-col :span="5">
        <el-input
          v-model="searchParams.id"
          clearable
          placeholder="输入编号精确查询"
        ></el-input>
      </el-col>
    </el-row>
    <el-row :gutter="10" style="margin: 1em 0;">
      <el-col :span="6">
        <el-input
          v-model="searchParams.name"
          clearable
          placeholder="输入标题关键字查询"
        ></el-input>
      </el-col>
      <el-col :span="3">
        <el-button type="primary" @click="search">搜索</el-button>
        <el-button type="primary" size="small" @click="exportInfoList"
          >导出</el-button
        >
      </el-col>
      <el-col :span="6">
        <span class="isAll">批量操作：</span>
        <!-- <el-tooltip
          effect="dark"
          content="当前处理人为当前账号，才能批量审批"
          placement="top"
        > -->
        <el-switch
          @change="handleBatchOperateChange"
          v-model="batchOperate"
          active-text="是"
          inactive-text="否"
        >
        </el-switch>
        <!-- </el-tooltip> -->
        <el-button
          type="primary"
          size="mini"
          style="margin-left: 20px;"
          :disabled="!canBatch"
          v-if="
            hasPermission('promotional_material_batch_pass') &&
              selection.businessType == 6 &&
              batchOperate
          "
          @click="handleBatchDeal"
          >批量通过</el-button
        >
        <el-button
          type="primary"
          size="mini"
          style="margin-left: 20px;"
          :disabled="!canBatch"
          v-if="
            hasPermission('promotional_material_batch_stop') &&
              selection.businessType == 2 &&
              batchOperate
          "
          @click="handleBatchStop(true)"
          >批量终止</el-button
        >
      </el-col>
    </el-row>
    <div>
      <template>
        <op-table
          @selection-change="handleSelectionChange"
          :data="tableData"
          :table-id="selection.modelKey"
          route-name-id
        >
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
          <op-column
            label="操作"
            width="200"
            fixed="right"
            init-displayed-column
          >
            <template slot-scope="scope">
              <el-button
                type="text"
                v-if="canDealTask(scope.row)"
                @click="dealTask(scope.row)"
                >处理</el-button
              >
              <el-button
                type="text"
                v-if="
                  hasPermission('promotional_material_batch_stop') &&
                    ['APPLYING', 'REJECT'].includes(scope.row.status)
                "
                @click="handleBatchStop(false, scope.row)"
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
  </div>
</template>
<script>
import { defineComponent, ref, computed, watch, h, onMounted } from "vue-demi";
import { Message, MessageBox } from "element-ui";
import { FLOW_CENTER_STATUS } from "@/helper/constant";
import { getFlowCenterParams } from "@/helper";
import useUserInfo from "@/hooks/useUserInfo";
import { useRouter, useRoute } from "@/hooks/useVueApi";

import subsidyWithWorkflow from "@/api/subsidyWithWorkflow";
import flowCenter from "@/api/flowCenter";

import { downloadFile } from "@/helper/tool";
import { classifyMapType } from "./constract/applyClassifyMap";

import { useApplyTable } from "./composables/useApplyTable";
import { useApplyExport } from "./composables/useApplyExport";
import Permission from "@/mixins/permission.js";
const REASON = [
  {
    label: "撤店",
    value: "pull_store"
  },
  {
    label: "装修中",
    value: "being_decorated"
  },
  {
    label: "转让中",
    value: "transfer"
  },
  {
    label: "其他活动",
    value: "other_activities"
  }
];

export default defineComponent({
  mixins: [Permission],
  setup() {
    const router = useRouter();
    const route = useRoute();
    const { userId, allBelongClassify } = useUserInfo();
    const {
      promoTableHeader,
      cdTableHeader,
      bbTableHeader,
      zjbbTableHeader,
      zytgnbbTableHeader,
      getDefaultColumns,
      setDefaultColumns
    } = useApplyTable();
    const { getPromoExportHeaders, getCdExportHeaders, getCommonExportHeaders } = useApplyExport();
    // 流程相关选择
    // TODO: 这里要改成从接口获取关系维护
    const classifyList = computed(() => {
      const list = [
        {
          label: "欧派营销第一事业部",
          value: "OP-YG0"
        },
        {
          label: "欧派营销第二事业部",
          value: "OP-CG0"
        },
        {
          label: "欧派营销第三事业部",
          value: "OP-DJG1"
        },
        {
          label: "欧铂尼门类事业部",
          value: "OP-MM0"
        },
        {
          label: "欧派营销广东事业部",
          value: "OP-GD0"
        },
        {
          label: "欧铂丽事业部",
          value: "OB-OBL1"
        },
        {
          label: "广州分公司营销线",
          value: "OP-GF1"
        },
        {
          label: "东莞直营营销线",
          value: "OP-DG0"
        }
      ];

      if (
        allBelongClassify.value.length > 0 &&
        !allBelongClassify.value.includes("OP-YXZNBM")
      ) {
        return list.filter(item =>
          allBelongClassify.value.includes(item.value)
        );
      } else {
        return list;
      }
    });
    let isDisabled = ref(false);
    const selection = ref({
      classifyCode: "",
      businessType: "",
      modelKey: ""
    });
    const subsidyTypes = computed(() => {
      const uniqueTypes = new Set();
      return classifyMapType
        .filter(i => i.value === selection.value.classifyCode)
        .map(i => {
          return {
            label: i.typeName,
            value: i.type
          };
        })
        .filter(item => {
          if (!uniqueTypes.has(item.value)) {
            uniqueTypes.add(item.value);
            return true;
          }
          return false;
        });
    });
    const processKeys = computed(() => {
      return classifyMapType
        .filter(
          i =>
            i.value === selection.value.classifyCode &&
            i.type === selection.value.businessType
        )
        .map(i => {
          return {
            label: i.flowDefName,
            value: i.modelKey
          };
        });
    });
    const flowStatusOptions = Object.keys(FLOW_CENTER_STATUS).map(key => {
      return {
        label: FLOW_CENTER_STATUS[key],
        value: key
      };
    });

    // 搜索参数
    const searchParams = ref({
      id: "",
      name: "",
      status: "",
      startTime: []
    });
    const pageParams = ref({
      pageNo: 1,
      pageSize: 20,
      total: 0
    });

    // 搜索
    const loading = ref(false);
    const tableData = ref([]);
    const tableHeader = ref([]);
    watch(
      () => selection.value.classifyCode,
      val => {
        if (!isDisabled.value) {
          selection.value.businessType = "";
        }
      }
    );
    watch(
      () => selection.value.businessType,
      val => {
        if (!isDisabled.value) {
          selection.value.modelKey = "";
        }
      }
    );
    watch(
      () => selection.value.modelKey,
      val => {
        if (["ZQNGBB"].includes(selection.value.modelKey)) {
          tableHeader.value = bbTableHeader.value;
        } else if (["ZJBB"].includes(selection.value.modelKey)) {
          tableHeader.value = zjbbTableHeader.value;
        } else if (["ZYTGNGBBLC"].includes(selection.value.modelKey)) {
          tableHeader.value = zytgnbbTableHeader.value;
        } else if (selection.value.businessType == 2 && val) {
          tableHeader.value = cdTableHeader.value;
        } else if (selection.value.businessType == 6 && val) {
          tableHeader.value = promoTableHeader.value;
        } else {
          tableHeader.value = getDefaultColumns();
        }
        setDefaultColumns(val);
      },
      { immediate: true }
    );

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
      let formParams = {
        in: {}
      };
      if (selection.value.classifyCode) {
        formParams.belong_classify_type = selection.value.classifyCode;
      } else {
        formParams.in = {
          belong_classify_type: classifyList.value.reduce((prev, cur) => {
            prev.push(cur.value);
            return prev;
          }, [])
        };
      }

      const line = await getLinePermission(formParams.belong_classify_type);
      if (line.length > 0) {
        formParams.in.belong_classify = line;
      }
      formParams.eq = {};
      // if (selection.value.businessType) {
      //   formParams.eq.business_type_code = selection.value.businessType + "";
      // }
      if (route.query.id) {
        formParams.eq.activity_id = route.query.id;
      }
      // promo_materials_fill_ba
      let tableName = "promo_materials_fill_ba";
      let tableObj = classifyMapType.find(
        item => item.modelKey === selection.value.modelKey
      );
      if (tableObj && tableObj.tableName) {
        tableName = tableObj.tableName;
      }
      const params = {
        rolePlatformType: "ASSP",
        processInstanceParam: {},
        formTableParam: [
          getFlowCenterParams(tableName, formParams)
        ]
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
      if (searchParams.value.name) {
        params.processInstanceParam.name = {
          value: [searchParams.value.name],
          queryType: "LIKE"
        };
      }
      if (
        searchParams.value.startTime &&
        searchParams.value.startTime.length == 2
      ) {
        params.processInstanceParam.startTime = {
          value: [
            searchParams.value.startTime[0],
            searchParams.value.startTime[1]
          ],
          queryType: "BETWEEN"
        };
      }
      // 批量通过
      if (batchOperate.value && selection.value.businessType == 6) {
        params.processInstanceParam.groupUserId = {
          value: [userId.value],
          queryType: "LIKE"
        };
      }
      // 批量终止
      if (batchOperate.value && selection.value.businessType == 2) {
        params.processInstanceParam.status = {
          value: ["APPLYING", "REJECT"],
          queryType: "IN"
        };
      }
      if (selection.value.modelKey) {
        params.processInstanceParam.modelKey = {
          value: [selection.value.modelKey],
          queryType: "IN"
        };
      }
      if (!config.noPage) {
        params.pageSize = pageParams.value.pageSize;
        params.pageNo = pageParams.value.pageNo;
      }
      return params;
    }

    // 搜索
    async function search() {
      if (
        !(
          selection.value.classifyCode &&
          selection.value.businessType &&
          selection.value.modelKey
        )
      ) {
        Message.warning("请先选择事业线 + 填报类型 + 所属流程！");
        return;
      }
      const params = await handleParams();
      loading.value = true;
      const res = await flowCenter.getWorkFlowInstListByMongo(params);
      loading.value = false;
      if (res.status) {
        tableData.value = res.data.records;
        pageParams.value.total = res.data.total;
      }
    }

    const selectedList = ref([]);
    function handleSelectionChange(val) {
      selectedList.value = val;
    }

    async function exportInfoList() {
      if (
        !(
          selection.value.classifyCode &&
          selection.value.businessType &&
          selection.value.modelKey
        )
      ) {
        Message.warning("请先选择事业线 + 填报类型 + 所属流程！");
        return;
      }
      loading.value = true;
      const params = await handleParams({
        noPage: true
      });
      params.exportFileName = "申请明细";
      let exportSheets = []
      if (["ZQNGBB", "ZJBB", "ZYTGNGBBLC"].includes(selection.value.modelKey)) {
        exportSheets = getCommonExportHeaders(selection.value.modelKey, tableHeader.value);
      } else if (selection.value.businessType == 2) {
        exportSheets = getCdExportHeaders(selection.value.modelKey);
      } else {
        exportSheets = getPromoExportHeaders(selection.value.modelKey);
      }
      params.exportSheets = [
        {
          sheetName: "申请明细",
          headers: exportSheets
        }
      ];
      flowCenter.exportInstListV2(params).then(res => {
        let peek = classifyMapType.find(
          i => i.modelKey == selection.value.modelKey
        );
        downloadFile(res, `${peek.flowDefName}申请明细.xlsx`);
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
            category: "YXTBXM"
          }
        });
      }
    }

    // 批量操作
    const batchOperate = ref(false);
    const canBatch = computed(() => {
      return batchOperate.value && selectedList.value.length > 0;
    });
    function handleBatchOperateChange(val) {
      if (val) {
        tableHeader.value.unshift({
          type: "selection",
          fixed: "left"
        });
      } else {
        tableHeader.value = tableHeader.value.filter(
          item => item.type !== "selection"
        );
      }
      search();
    }
    async function handleBatchDeal() {
      loading.value = true;
      if (selectedList.value.length === 0) {
        Message.error("请选择单据！");
        return;
      }
      // TODO: 这里要加校验，grouppTaskId必须是只有一项
      const res = await flowCenter
        .massOperatie({
          taskList: selectedList.value.map(item => {
            return {
              processInstanceId: item.id,
              taskId: item.groupTaskId
            };
          })
        })
        .catch(() => {
          loading.value = false;
        });
      if (res.status) {
        Message.success("批量操作成功！");
        setTimeout(() => {
          loading.value = false;
          search();
        }, 2000);
      }
    }
    function handleBatchStop(isBatch = false, row) {
      if (isBatch && selectedList.value.length === 0) {
        Message.error("请选择单据！");
        return;
      }
      MessageBox.confirm(`确定${isBatch ? "批量" : ""}终止单据？`, "系统提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(async () => {
        loading.value = true;
        const res = await flowCenter
          .listBatchStop(isBatch ? selectedList.value.map(i => i.id) : [row.id])
          .catch(() => {
            loading.value = false;
          });
        if (res.status) {
          Message.success(`${isBatch ? "批量" : ""}终止成功！`);
          setTimeout(() => {
            loading.value = false;
            search();
          }, 500);
        }
      });
    }

    onMounted(() => {
      if (route.query.id) {
        let peek = {};
        peek = classifyMapType.find(
          i => i.modelKey == route.query.processKey
        );
        if (route.query.classifyCode) {
          peek = classifyMapType.find(i => i.modelKey == route.query.processKey && i.value == route.query.classifyCode);
        }
        isDisabled.value = true;
        selection.value.classifyCode = peek.value;
        selection.value.businessType = peek.type;
        selection.value.modelKey = peek.modelKey;
      }
      search();
    });
    return {
      loading,
      selection,
      classifyList,
      subsidyTypes,
      processKeys,
      flowStatusOptions,
      searchParams,
      pageParams,
      isDisabled,

      tableHeader,
      tableData,
      search,
      exportInfoList,
      handleSelectionChange,

      canBatch,
      batchOperate,
      handleBatchOperateChange,
      handleBatchDeal,
      handleBatchStop,

      canDealTask,
      dealTask
    };
  }
});
</script>
