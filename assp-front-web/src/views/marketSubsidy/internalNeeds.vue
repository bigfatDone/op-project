<template>
  <div id="internalNeeds" v-loading="loading">
    <div class="buttonSection">
      <search-area
        :params.sync="searchParams"
        :paramsConfig="paramsConfig"
        @handle-search="search"
        :showSearchBtn="true"
        @update:params="update"
        ref="searchArea"
      >
        <template #button>
          <div>
            <el-button type="primary" size="small" @click="exportInfoList"
              >导出</el-button
            >
            <el-button
              v-if="hasPermission('create_internal_needs')"
              type="primary"
              icon="el-icon-plus"
              size="small"
              @click="onCreateRequire"
              >创建需求</el-button
            >
          </div>
        </template>
      </search-area>
    </div>
    <div>
      <el-table
        :data="tableData"
        border
        ref="multipleTable"
        height="70vh"
        style="width: 100%;"
        class="tableSeciton"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="index" width="50" fixed="left"></el-table-column>
        <af-table-column
          v-for="(item, index) in tableKeyList"
          :fixed="item.fixed"
          :key="index"
          :type="item.type"
          :prop="item.prop"
          :label="item.label"
          :width="item.width"
          :show-overflow-tooltip="item.showTooltip"
        >
          <template slot-scope="scope">
            <div v-if="item.render">
              <expand-dom
                :row="scope.row"
                :render="item.render"
                :viewInfo="viewInfo"
              ></expand-dom>
            </div>
            <div v-else-if="item.format">
              {{ item.format(getValueByPath(scope.row, item.prop)) }}
            </div>
            <div v-else>{{ getValueByPath(scope.row, item.prop) }}</div>
          </template>
        </af-table-column>
        <el-table-column label="操作" width="150" align="center" fixed="right">
          <template slot-scope="scope">
            <el-button type="text" size="small" @click="viewInfo(scope.row)"
              >查看</el-button
            >
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="pageParams.pageNo"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="pageParams.pageSize"
        :total="pageParams.total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import SearchArea from "@/components/list/SearchArea.vue";
import { getFlowCenterParams, getAsspApiParams } from "@/helper";

import { downloadFile } from "@/helper/tool";
import flowCenter from "@/api/flowCenter";
import ucApi from "@/api/uc";
import subsidyMarketing from "@/api/subsidyMarketing";
import { getValueByPath } from "element-ui/src/utils/util";
import { FLOW_STATUS } from "@/helper/constant";
import getJson from "./internalNeedsJson";
import Permission from "@/mixins/permission";
import { defineComponent } from "vue-demi";
import { useMergeClassify } from "./composables/useMergeClassify";

export default defineComponent({
  mixins: [Permission],
  components: {
    expandDom: {
      functional: true,
      props: {
        row: Object,
        render: Function,
        index: Number,
        column: {
          type: Object,
          default: null
        }
      },
      render: (h, ctx) => {
        // const params = {
        //   row: ctx.props.row,
        //   index: ctx.props.index
        // };
        // if (ctx.props.column) params.column = ctx.props.column;
        return ctx.props.render(h, ctx);
      }
    },
    SearchArea
  },
  filters: {},
  data() {
    return {
      loading: false,
      tableKeyList: [],
      tableData: [],
      isAll: false,
      selectedList: [],
      pageParams: {
        pageSize: 20,
        pageNo: 1,
        total: 0
      },
      paramsConfig: [
        {
          formType: "select",
          placeholder: "所属事业部",
          key: "business_line_id",
          alias: "ind.business_line_id",
          type: "base",
          isClearable: true,
          options: []
        },
        {
          formType: "select",
          placeholder: "全部补贴类型",
          key: "type",
          alias: "ind.type",
          isClearable: true,
          type: "base",
          options: []
        },
        {
          formType: "select",
          placeholder: "所属年份",
          key: "year",
          alias: "ind.year",
          isClearable: true,
          type: "base",
          options: (function() {
            const currentYear = new Date().getFullYear();
            return [
              {
                value: currentYear - 1,
                label: currentYear - 1
              },
              {
                value: currentYear,
                label: "今年"
              },
              {
                value: currentYear + 1,
                label: currentYear + 1
              }
            ];
          })()
        },
        {
          formType: "select",
          placeholder: "当前节点",
          key: "NODE_ID_",
          alias: "bpm_task.NODE_ID_",
          isClearable: true,
          type: "base",
          options: []
        },
        {
          formType: "select",
          placeholder: "审核状态",
          key: "STATUS_",
          alias: "inst.STATUS_",
          isClearable: true,
          type: "base",
          options: Object.keys(FLOW_STATUS).map(key => {
            key = {
              value: key,
              label: FLOW_STATUS[key]
            };
            return key;
          })
        },
        {
          formType: "input",
          placeholder: "输入编号精确查询",
          key: "ID_",
          alias: "inst.ID_",
          isClearable: true,
          type: "base"
        },
        {
          formType: "input",
          placeholder: "输入标题关键词查询",
          key: "SUBJECT_",
          alias: "inst.SUBJECT_",
          isClearable: true,
          type: "base"
        }
      ],
      searchParams: {},
      flowDef: "nbxqtb", // 内部需求填报流程的 flowDef
      flowDefId: "", // 内部需求填报流程的 flowDefId
      ucDicData: null
    };
  },
  setup(props) {
    const { getSortClassify } = useMergeClassify();
    return { getSortClassify };
  },
  methods: {
    getValueByPath(object, path) {
      return getValueByPath(object, path);
    },
    setParamsConfigByKey(key, property, params) {
      // 如果不赋值 params，则返回 [key][property] 本身
      let result;
      this.paramsConfig.map(item => {
        if (item.key && item.key === key) {
          if (params) {
            item[property] = params;
          } else {
            result = item[property];
          }
        }
      });
      return result;
    },
    transfer(value, arr) {
      const index = arr.findIndex(item => {
        return item.value == value;
      });
      if (index > -1) return arr[index].label;
    },
    onCreateRequire() {
      this.$router.push({
        path: "/agentStart/" + this.flowDefId + "/0",
        query: {
          name: "changeSent"
        }
      });
    },
    handleParams({ noPage }) {
      let params = {
        querys: []
      };
      if (!noPage) {
        params.pageBean = this.pageParams;
      }

      this.paramsConfig.map(item => {
        if (this.searchParams[item.key]) {
          params.querys.push(
            getAsspApiParams(
              item.alias,
              this.searchParams[item.key],
              "main",
              item.key === "SUBJECT_" ? "LIKE" : "EQUAL",
              "AND"
            )
          );
        } else if (item.key === "business_line_id") {
          params.querys.push(
            getAsspApiParams(
              item.alias,
              this.setParamsConfigByKey("business_line_id", "options").reduce(
                (prev, cur) => {
                  prev.push(cur.value);
                  return prev;
                },
                []
              ),
              "main",
              "IN",
              "AND"
            )
          );
        }
      });
      return params;
    },
    search(status) {
      const params = this.handleParams({ noPage: false });
      this.loading = true;
      subsidyMarketing
        .getInternalDemand(params)
        .then(res => {
          const result = res.data.data;
          this.loading = false;
          this.tableData = result.rows.map(item => {
            item.statusName = FLOW_STATUS[item.bpmProInstStatus];
            return item;
          });
          this.pageParams.total = result.total;
          // 修复af-column引起fixed-right-patch样式计算错误的问题
          setTimeout(() => {
            this.$refs.multipleTable.doLayout();
          }, 40);
        })
        .finally(() => {
          this.loading = false;
        });
    },
    // 批量导出
    exportInfoList() {
      let params = this.handleParams({ noPage: true });
      params.exportFileName = "内部需求填报导出";
      params.exportSheets = getJson(
        { business_type: "内部需求", type: "export" },
        this.ucDicData
      );
      subsidyMarketing.exportInternalDemand(params).then(res => {
        downloadFile(
          res.data,
          `内部需求填报明细导出${new Date().getTime()}.xlsx`
        );
      });
    },
    // 查看详情
    viewInfo(row) {
      this.$router.push("/inst/" + row.bpmProInstId + "/request");
    },
    update(val) {
      this.searchParams = val;
    },
    // 获取所属事业部
    async getPermissionLineCo() {
      // const relaRes = await this.maintainRelationship();
      // relaRes.map(item => {
      //   relationshipLine.add(item.businessOnlineId);
      // });
      const permissionLineRes = await subsidyMarketing.getAuthBelongClassifyList();
      if (permissionLineRes.status) {
        const options = permissionLineRes.data.map(item => {
          item = {
            value: item.orgBelongMarketClassify,
            label: item.orgBelongMarketClassifyName
          };
          return item;
        });
        this.setParamsConfigByKey(
          "business_line_id",
          "options",
          this.getSortClassify(options)
        );
        // if (this.paramsConfig[0].options.length) {
        //   this.searchParams.business_line_id = this.paramsConfig[0].options[0].value;
        // }
      }
    },
    // table选择
    handleSelectionChange(lists) {
      this.selectedList = lists.map(item => {
        return item;
      });
    },
    // 获取当前流程所有的节点和状态
    getFlowNodeStatus() {
      let params = {
        defKey: this.flowDef,
        topDefKey: ""
      };
      this.$store
        .dispatch("subsidyMarketing/getNodeByDefKey", params)
        .then(res => {
          let status = [];
          const options = res.data.nodes.map(item => {
            return {
              label: item.nodName,
              value: item.nodeId
            };
          });
          this.setParamsConfigByKey("NODE_ID_", "options", options);
        });
    },
    getMainBpmDefId() {
      subsidyMarketing.getMainBpmDefId({ defKey: this.flowDef }).then(res => {
        if (res.data) this.flowDefId = res.data.data.defId;
      });
    },
    getUcDic() {
      const dictTypeList = [
        "ROOT_market_classify", // 所属事业线
        "ROOT_ASSP_main_subsidy_type" // 补贴类型
      ];
      ucApi.getUcDic(dictTypeList).then(res => {
        this.ucDicData = res.reduce((prev, cur) => {
          if (!prev[cur.type]) prev[cur.type] = [];
          prev[cur.type].push({
            label: cur.label,
            value: cur.value
          });
          return prev;
        }, {});
        this.tableKeyList = getJson(
          { business_type: "内部需求" },
          this.ucDicData
        );
        this.setParamsConfigByKey(
          "type",
          "options",
          this.ucDicData["ROOT_ASSP_main_subsidy_type"]
        );
      });
    }
  },
  created() {
    // this.activeId = this.$route.query.activeId;
    this.loading = true;
    this.getPermissionLineCo().then(() => {
      this.search();
    });
    this.getUcDic();
    this.getFlowNodeStatus();
    this.getMainBpmDefId();
  },
  mounted() {}
});
</script>
<style lang="scss" scoped>
.tableSeciton {
  margin-top: 10px;
  margin-bottom: 30px;
}
.buttonSection {
  margin-top: 10px;
}
.isAll {
  color: #606266;
}
.isAllHint {
  color: red;
  margin-top: 5px;
}
::v-deep {
  .el-pagination {
    text-align: right;
  }
}
</style>
