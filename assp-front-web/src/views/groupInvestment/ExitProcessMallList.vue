<template>
  <div class="acticity-list" v-loading="loading">
    <el-row :gutter="10" style="margin: 12px 0;">
      <!-- <el-col :span="3">
        <el-select
          style="width:100%"
          clearable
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
      </el-col> -->
      <el-col :span="3">
        <el-select
          style="width:100%"
          placeholder="选择流程类型"
          v-model="searchParams.process_type"
          clearable
        >
          <el-option
            v-for="item of processTypeOptions"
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
          start-placeholder="申请日期开始日期"
          end-placeholder="申请日期结束日期"
          value-format="timestamp"
        >
        </el-date-picker>
      </el-col>
      <el-col :span="6">
        <el-input
          v-model="searchParams.id"
          clearable
          placeholder="输入流程编码"
        ></el-input>
      </el-col>
      <el-col :span="3">
        <el-button type="primary" @click="search">搜索</el-button>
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
import Permission from "@/mixins/permission.js";
import flowCenter from "@/api/flowCenter";

import { useApplyTable } from "./composables/useApplyTable";
import { useClassify } from "@/views/groupInvestment/composables/useClassify";

export default defineComponent({
  mixins: [Permission],
  setup() {
    const router = useRouter();
    const route = useRoute();
    const { userId } = useUserInfo();
    const { belongClassifyList } = useClassify();
    watch(
      () => belongClassifyList.value,
      val => {
        if (belongClassifyList.value.length == 1) {
          searchParams.value.belongMarketClassify =
            belongClassifyList.value[0].value;
        }
        search();
      }
    );
    const searchParams = ref({
      belong_market_classify: "",
      status: "",
      process_type: "",
      startTime: [],
      id: ""
    });
    const processTypeOptions = [
      { value: "1", label: "经销商退出流程" },
      { value: "MDTZLC_OPYXDYSYB", label: "门店调整流程" },
      { value: "MDHFLC_OPYXDYSYB", label: "门店恢复流程" },
      { value: "MDGDLC_OPYXDYSYB", label: "门店关店流程" },
      { value: "MDYSLC_OPYXDYSYB", label: "门店验收流程" }
    ];
    const tableHeader = ref([
      {
        label: "序号",
        type: "index",
        width: 60,
        fixed: "left"
      },
      {
        label: "标题",
        prop: "name",
        width: 400,
        fixed: "left",
        template: (h, props) => {
          return h(
            "el-link",
            {
              props: {
                type: "primary"
              },
              on: {
                click: () => {
                  viewTask(props.row);
                }
              }
            },
            props.row.name
          );
        }
      },
      {
        label: "流程编码",
        prop: "id",
        width: 150
      },
      {
        label: "流程类型",
        prop: "dyfo_shop_process_info.process_type_name",
        width: 100,
        template: (h, props) => {
          return props.row.dyfo_shop_process_info
            ? props.row.dyfo_shop_process_info.process_type_name
            : "经销商退出流程";
        }
      },
      {
        label: "状态",
        prop: "status",
        width: 100,
        template: (h, props) => {
          return FLOW_CENTER_STATUS[props.row.status] || "-";
        }
      },
      {
        label: "所属营销线",
        prop: "dyfo_market_rights_base.belong_market_classify_name",
        width: 150,
        template: (h, props) => {
          return props.row.dyfo_market_rights_base
            ? props.row.dyfo_market_rights_base.belong_market_classify_name
            : props.row.dyfo_shop_process_info.belong_market_classify_name;
        }
      },
      {
        label: "当前节点",
        prop: "groupTaskAliasName",
        width: 120,
        template: (h, props) => {
          return props.row.groupTaskAliasName || props.row.groupTaskName;
        }
      },
      {
        label: "当前节点审核人",
        prop: "groupUserName",
        width: 140
      },
      {
        label: "申请人",
        prop: "starterUserName",
        width: 140
      },
      {
        label: "申请时间",
        prop: "startTime",
        width: 140,
        type: "date"
      }
    ]);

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
      const formParams = { eq: {}, in: {} };
      // if (searchParams.value.belong_market_classify) {
      //   formParams.eq = {
      //     belong_market_classify: searchParams.value.belong_market_classify
      //   };
      // } else {
      //   formParams.in = {
      //     belong_market_classify: belongClassifyList.value.map(
      //       item => item.value
      //     )
      //   };
      // }
      const params = {
        rolePlatformType: "ASSP",
        processInstanceParam: {},
        formTableParam: [
          // getFlowCenterParams("dyfo_market_rights_base", formParams),
          // getFlowCenterParams("dyfo_shop_process_info", formParams)
        ]
      };
      if (searchParams.value.id) {
        params.processInstanceParam.id = {
          value: [searchParams.value.id],
          queryType: "EQ"
        };
        return params;
      }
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
      if (
        searchParams.value.startTime &&
        searchParams.value.startTime.length == 2
      ) {
        params.processInstanceParam.startTime = {
          value: searchParams.value.startTime,
          queryType: "BETWEEN"
        };
      }

      params.processInstanceParam.starterUserId = {
        value: [userId.value],
        queryType: "EQ"
      };

      if (!searchParams.value.process_type) {
        if (belongClassifyList.value && belongClassifyList.value.length) {
          const modelKey = [];
          belongClassifyList.value.forEach(item => {
            let classifyCode = item.value.replace(/-/g, "_");
            modelKey.push(`${classifyCode}_TCLC_JT`);
            modelKey.push(`${classifyCode}_TCLC_SC`);
          });
          processTypeOptions.forEach((item, index) => {
            if (index) modelKey.push(item.value);
          });
          params.processInstanceParam.modelKey = {
            value: modelKey,
            queryType: "IN"
          };
        }
      } else if (searchParams.value.process_type == "1") {
        params.processInstanceParam.modelKey = {
          value: ["_TCLC_"],
          queryType: "LIKE"
        };
      } else {
        params.processInstanceParam.modelKey = {
          value: [searchParams.value.process_type],
          queryType: "EQ"
        };
      }
      return params;
    }

    // 搜索
    async function search() {
      const params = await handleParams();
      loading.value = true;
      const res = await flowCenter.getFlowInstListByEs(params);
      loading.value = false;
      if (res.status) {
        tableData.value = res.data.records;
        pageParams.value.total = res.data.total;
      }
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

    onMounted(async () => {
      search();
    });

    return {
      loading,
      belongClassifyList,
      flowStatusOptions,
      searchParams,
      pageParams,
      processTypeOptions,
      tableHeader,
      tableData,
      search,
      canDealTask,
      dealTask,
      viewTask
    };
  }
});
</script>
