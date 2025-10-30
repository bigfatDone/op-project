<template>
  <div class="acticity-list" v-loading="loading">
    <div class="buttonSection">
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
              v-for="item of getSortClassify(classifyList)"
              name="businessOnlineId"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="3" v-if="mergeCategoryList.length > 0">
          <el-select
            style="width:100%"
            placeholder="选择品类"
            v-model="mergeCategoryCode"
            clearable
            @input="handleSelectChange($event, 'category')"
          >
            <el-option
              v-for="item of mergeCategoryList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="4">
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
        <el-col :span="3">
          <el-select
            style="width:100%"
            placeholder="选择年份"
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
        <el-col :span="4">
          <el-input
            v-model="searchParams.id"
            clearable
            placeholder="输入编号精确查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            v-model="searchParams.name"
            clearable
            placeholder="输入标题关键字查询"
          ></el-input>
        </el-col>
        <el-col :span="2">
          <el-button type="primary" @click="search">搜索</el-button>
        </el-col>
      </el-row>
      <el-row :gutter="10" style="margin: 1em 0;">
        <el-col :span="6">
          <el-button type="primary" @click="exportInfoList">导出</el-button>
          <el-button
            type="primary"
            @click="exportInfoListBySubsidyType"
            v-if="hasPermission('subsidy_type_search')"
            >按类型导出</el-button
          >
          <el-button
            type="primary"
            @click="exportAttachment"
            v-if="hasPermission('subsidy_export_fields')"
            >导出附件</el-button
          >
        </el-col>
      </el-row>
    </div>
    <div v-if="ready && tableHeader.length > 0">
      <template>
        <op-table :data="tableData" :table-id="tableId" route-name-id>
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
            width="150"
            fixed="right"
            init-displayed-column
          >
            <template slot-scope="scope">
              <el-button type="text" size="small" @click="viewInfo(scope.row)"
                >实例详情</el-button
              >
            </template>
          </op-column>
        </op-table>
      </template>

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
    <fields-select-dialog ref="fieldsSelectDialog"></fields-select-dialog>
  </div>
</template>
<script>
import elementDate from "element-ui/lib/utils/date";
import { getFlowCenterParams } from "@/helper";
import { downloadFile } from "@/helper/tool";
import { FLOW_CENTER_STATUS } from "@/helper/constant";
import flowCenter from "@/api/flowCenter";
import Permission from "@/mixins/permission";
import FieldsSelectDialog from "@/views/marketSubsidy/components/FieldsSelectDialog";

import { computed, defineComponent, ref } from "vue-demi";
import { useSystemSelect } from "./composables/useProject";
import { useHeaders } from "./composables/useHeaders";
import {
  useMergeCategory,
  useMergeClassify
} from "./composables/useMergeClassify";
import { Message } from "element-ui";
import { FLOW_CATEGORY } from "@/router/routes/flowCenter";
export default defineComponent({
  mixins: [Permission],
  name: "StatList",
  components: {
    FieldsSelectDialog
  },
  setup(props) {
    // 搜索参数逻辑
    const activeId = ref("");
    const pageParams = ref({
      pageSize: 20,
      pageNo: 1,
      total: 0
    });
    const searchParams = ref({
      id: "",
      name: ""
    });
    function handleParams(config = {}) {
      const baSearchParams = {};
      // 如果从活动管理跳转过来，就带上活动id
      if (activeId.value) {
        baSearchParams.activity_id = activeId.value;
      }

      // 1、选择了事业线就用事业线code搜索
      // 2、没有选择事业线则用事业线选项的全部code搜索
      if (config.exceptClasify) {
        baSearchParams.belong_classify_type = "";
      } else if (selection.value.businessOnlineId) {
        baSearchParams.belong_classify_type = selection.value.businessOnlineId;
      } else {
        baSearchParams.in = {
          belong_classify_type: classifyList.value.reduce((prev, cur) => {
            prev.push(cur.value);
            return prev;
          }, [])
        };
      }
      if (selection.value.businessType) {
        baSearchParams.eq = {};
        baSearchParams.eq.business_type_code =
          selection.value.businessType + "";
      }
      if (selection.value.year) {
        baSearchParams.business_year = selection.value.year;
      }
      const params = {
        tyBt: selection.value.businessType == "11",
        processInstanceParam: {},
        formTableParam: [
          getFlowCenterParams("dyfo_ad_subsidy_assp_ba", baSearchParams)
        ]
      };
      params.processInstanceParam.status = {
        value: Object.keys(FLOW_CENTER_STATUS).map(key => key),
        queryType: "IN"
      };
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
      if (mergeSelection.value.modelKey) {
        params.processInstanceParam.modelKey = {
          value: [...mergeSelection.value.modelKey],
          queryType: "IN"
        };
      }
      if (!config.noPage) {
        params.pageSize = pageParams.value.pageSize;
        params.pageNo = pageParams.value.pageNo;
      }
      return params;
    }

    /**
     * @description 搜索列表数据
     */
    function search() {
      if (!canGetData.value.status) {
        Message.warning(canGetData.value.message);
        return;
      }
      const params = handleParams();
      loading.value = true;
      flowCenter
        .getInstListByAuthASSP(params)
        .then(res => {
          tableData.value = res.records.map(item => {
            item.statusName = FLOW_CENTER_STATUS[item.status];
            return item;
          });
          pageParams.value.total = res.total;
        })
        .finally(() => {
          loading.value = false;
        });
    }

    // 流程选择模块
    const { selection, classifyList, yeasList } = useSystemSelect();
    const { getSortClassify } = useMergeClassify();
    const {
      mergeSelection,
      mergeCategoryCode,
      mergeCategoryList,
      mergeSubsidyTypes
    } = useMergeCategory(selection);

    const subsidyTypes = computed(() => {
      const origin = [...mergeSubsidyTypes.value];
      // 调整补贴不在关系维护中配置，需要额外推入
      origin.push({
        label: "调整补贴",
        value: 13
      });
      return origin;
    });

    const canGetData = computed(() => {
      return {
        status:
          mergeSelection.value.businessType &&
          mergeSelection.value.businessOnlineId &&
          mergeSelection.value.year,
        message: "请先选择事业线+补贴类型+年份，或事业线+品类+补贴类型+年份!"
      };
    });

    async function handleSelectChange(val, type) {
      tableData.value = [];
      if (type === "businessOnlineId") {
        selection.value.businessType = "";
        selection.value.year = "";
        mergeCategoryCode.value = "";
      }
      if (type === "category") {
        selection.value.year = "";
        selection.value.businessType = "";
        loading.value = true;
        await getTableKeyList();
        loading.value = false;
      }
      if (type === "businessType") {
        selection.value.year = "";
      }
      if (type === "year") {
        loading.value = true;
        await getTableKeyList();
        loading.value = false;
      }
    }

    // 表头模块
    const {
      getMainFieldHeadersByFormConfig,
      getMainFieldExportSheets,
      ready
    } = useHeaders(mergeSelection);

    // 列表数据逻辑
    const loading = ref(false);
    const tableHeader = ref([]);
    const tableData = ref([]);
    const tableId = ref("");

    async function getTableKeyList() {
      if (mergeSelection.value.businessType && mergeSelection.value.year) {
        tableHeader.value = [];
        // 如果是调整补贴，所有事业线通用tableId
        if (mergeSelection.value.businessType === "13") {
          tableId.value = `13_${mergeSelection.value.year}`;
        } else {
          tableId.value = `${mergeSelection.value.businessOnlineId}_${mergeSelection.value.businessType}_${mergeSelection.value.year}`;
        }
        tableHeader.value = await getMainFieldHeadersByFormConfig();
      }
    }

    // 数据导出逻辑
    function exportInfoList() {
      const params = handleParams({ noPage: true });
      params.exportFileName = "申请明细";
      if (!canGetData.value.status) {
        Message.warning(canGetData.value.message);
        return;
      }

      params.exportSheets = getMainFieldExportSheets(
        "marketSubsidyStatList_" + tableId.value
      );
      const classifyName = classifyList.value.find(
        item => item.value === selection.value.businessOnlineId
      ).label;
      const subsidyName = subsidyTypes.value.find(
        item => item.value === mergeSelection.value.businessType
      ).label;
      const dateStr = elementDate.format(Date.now(), "yyyy_MM_dd");
      flowCenter.exportAsspInstList(params).then(res => {
        downloadFile(
          res,
          `${dateStr}导出${classifyName}${subsidyName}${mergeSelection.value.year}.xlsx`
        );
      });
    }
    // 数据导出逻辑
    function exportInfoListBySubsidyType() {
      const params = handleParams({ noPage: true, exceptClasify: true });
      params.exportFileName = "申请明细";
      if (!selection.value.businessType && !selection.value.year) {
        Message.warning("请先选择补贴类型和补贴年份");
        return;
      }

      params.exportSheets = getMainFieldExportSheets(
        "marketSubsidyStatList_" + tableId.value
      );
      const classifyName = classifyList.value.find(
        item => item.value === mergeSelection.value.businessOnlineId
      ).label;
      const subsidyName = subsidyTypes.value.find(
        item => item.value === mergeSelection.value.businessType
      ).label;
      const dateStr = elementDate.format(Date.now(), "yyyy_MM_dd");
      flowCenter.exportAsspInstList(params).then(res => {
        downloadFile(
          res,
          `${dateStr}导出${subsidyName}${mergeSelection.value.year}.xlsx`
        );
      });
    }

    // 附件导出逻辑
    const fieldsSelectDialog = ref(null);
    function exportAttachment() {
      if (
        !(
          mergeSelection.value.businessOnlineId &&
          mergeSelection.value.businessType &&
          mergeSelection.value.year
        )
      ) {
        Message.warning("请先选择事业线+补贴类型+年份！");
        return;
      }
      fieldsSelectDialog.value.show(
        {
          belong_classify_type: mergeSelection.value.businessOnlineId,
          business_type: mergeSelection.value.businessType,
          business_year: mergeSelection.value.year
        },
        handleParams({ noPage: true })
      );
    }

    return {
      activeId,
      loading,
      ready,

      selection,
      classifyList,
      subsidyTypes,
      yeasList,
      handleSelectChange,
      getSortClassify,

      mergeCategoryCode,
      mergeCategoryList,

      searchParams,
      pageParams,
      canGetData,
      search,

      tableData,
      tableHeader,
      tableId,
      getTableKeyList,
      exportInfoListBySubsidyType,
      exportInfoList,
      fieldsSelectDialog,
      exportAttachment
    };
  },
  methods: {
    // 查看详情
    viewInfo(row, type) {
      this.$router.push({
        name: "applyDetail",
        query: {
          instId: row.id
        },
        params: {
          category: FLOW_CATEGORY.YXBT
        }
      });
    }
  },
  created() {
    this.activeId = this.$route.query.activeId;
  }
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
::v-deep {
  .el-pagination {
    text-align: right;
  }
}
</style>
