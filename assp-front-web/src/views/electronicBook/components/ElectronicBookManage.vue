<template>
  <div>
    <div class="buttonSection">
      <search-area
        :params.sync="searchParams"
        :paramsConfig="paramsConfig"
        @handle-search="search"
        :showSearchBtn="true"
        ref="searchArea"
      >
        <template v-slot:button>
          <el-button
            type="primary"
            @click="handleClick('batchUp')"
            v-if="getTypeValue('batchUp').show"
            >{{ getTypeValue("batchUp").label }}</el-button
          >
          <el-button
            type="primary"
            @click="handleClick('batchDown')"
            v-if="getTypeValue('batchDown').show"
            >{{ getTypeValue("batchDown").label }}</el-button
          >
          <el-button
            type="primary"
            @click="handleClick('batchDelete')"
            v-if="getTypeValue('batchDelete').show"
            >{{ getTypeValue("batchDelete").label }}</el-button
          >
          <el-button
            type="primary"
            @click="handleClick('add')"
            v-if="getTypeValue('add').show"
            >{{ getTypeValue("add").label }}</el-button
          >
        </template>
      </search-area>
    </div>
    <div>
      <el-row style="padding-top: 15px;">
        <el-col :span="5" style="height: 75vh;overflow-y: auto">
          <AsideClassify @selectClassify="selectClassify"></AsideClassify>
        </el-col>
        <el-col :span="19">
          <op-table
            :data="tableData"
            v-loading="loading"
            @selection-change="handleSelectionChange"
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
              :nested="column.nested"
            ></op-column>
            <op-column
              label="操作"
              width="300"
              fixed="right"
              v-if="showOperate()"
            >
              <template slot-scope="scope">
                <el-button
                  type="text"
                  size="small"
                  @click="handleClick('view', scope.row)"
                  v-if="getTypeValue('view').show"
                  >{{ getTypeValue("view").label }}</el-button
                >
                <el-button
                  type="text"
                  size="small"
                  @click="handleClick('edit', scope.row)"
                  :disabled="scope.row.status == 2"
                  v-if="getTypeValue('edit').show"
                  >{{ getTypeValue("edit").label }}</el-button
                >
                <el-button
                  type="text"
                  size="small"
                  @click="handleClick('down', scope.row)"
                  v-if="getTypeValue('down').show && scope.row.status == 2"
                  >{{ getTypeValue("down").label }}</el-button
                >
                <el-button
                  type="text"
                  size="small"
                  @click="handleClick('up', scope.row)"
                  v-if="getTypeValue('up').show && scope.row.status == 1"
                  >{{ getTypeValue("up").label }}</el-button
                >
                <el-button
                  type="text"
                  size="small"
                  style="color: red;"
                  @click="handleClick('delete', scope.row)"
                  v-if="getTypeValue('delete').show"
                  >{{ getTypeValue("delete").label }}</el-button
                >
                <el-button
                  type="text"
                  size="small"
                  @click="handleClick('exportOne', scope.row)"
                  v-if="getTypeValue('exportOne').show"
                  >{{ getTypeValue("exportOne").label }}</el-button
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
        </el-col>
      </el-row>
    </div>
  </div>
</template>
<script>
import SubsidySelect from "@/components/subsidy/SubsidySelect";
import SearchArea from "@/components/list/SearchArea.vue";
import AsideClassify from "./AsideClassify.vue";
import activity from "@/api/activity";
import { Message, MessageBox } from "element-ui";
import { downloadFile } from "@/helper/tool";

import { defineComponent, ref, onMounted, toRefs } from "vue-demi";

export default defineComponent({
  name: "ElectronicBookManage",
  components: {
    SubsidySelect,
    SearchArea,
    AsideClassify
  },
  props: {
    searchParams: {
      type: Object,
      default: () => ({})
    },
    paramsConfig: {
      type: Array,
      default: () => []
    },
    tableHeader: {
      type: Array,
      default: () => []
    },
    buttonConfig: {
      type: Array,
      default: () => []
    }
  },
  setup(props, { emit }) {
    const { searchParams, paramsConfig, tableHeader, buttonConfig } = toRefs(
      props
    );
    const tableData = ref([]);
    const loading = ref(false);
    const multipleSelection = ref([]);
    // 搜索逻辑
    const pageParams = ref({
      pageSize: 20,
      pageNo: 1,
      total: 0
    });
    function showOperate() {
      let flags = ["edit", "view", "down", "up", "delete", "exportOne"];
      return buttonConfig.value.some(item => {
        if (flags.includes(item.type)) return item.show;
        return false;
      });
    }
    function handleClick(type, row = {}) {
      switch (type) {
        case "add":
          addOrEditClick(type, row);
          break;
        case "edit":
          addOrEditClick(type, row);
          break;
        case "view":
          addOrEditClick(type, row);
          break;
        case "up":
          MessageBox.confirm(
            `是否将${row.name}切换成上线状态吗`,
            "是否切换状态",
            {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              showCancelButton: true,
              type: "warning"
            }
          ).then(() => {
            // eslint-disable-next-line no-case-declarations
            let params = {
              status: 2,
              ids: [row.id]
            };
            updateStatus(type, params);
          });
          break;
        case "down":
          MessageBox.confirm(
            `是否将${row.name}切换成下线状态吗`,
            "是否切换状态",
            {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning"
            }
          ).then(() => {
            // eslint-disable-next-line no-case-declarations
            let params = {
              status: 1,
              ids: [row.id]
            };
            updateStatus(type, params);
          });
          break;
        case "delete":
          MessageBox.confirm(
            `${row.name}删除后不可恢复，是否继续？`,
            "是否删除",
            {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning"
            }
          ).then(() => {
            // eslint-disable-next-line no-case-declarations
            let params = [row.id];
            deleteActivity(type, params);
          });
          break;
        case "exportOne":
          exportOneFile(type, row);
          break;
        case "batchUp":
          if (multipleSelection.value.length == 0) {
            Message({
              message: "请勾选列表数据",
              type: "warning"
            });
            break;
          }
          MessageBox.confirm(
            `是否将所勾选列表数据切换成上线状态吗`,
            "是否批量切换状态",
            {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning"
            }
          ).then(() => {
            let params = {
              status: 2,
              ids: multipleSelection.value.map(item => item.id)
            };
            updateStatus(type, params);
          });
          break;
        case "batchDown":
          if (multipleSelection.value.length == 0) {
            Message({
              message: "请勾选列表数据",
              type: "warning"
            });
            break;
          }
          MessageBox.confirm(
            `是否将所勾选列表数据切换成下线状态吗`,
            "是否切换状态",
            {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning"
            }
          ).then(() => {
            // eslint-disable-next-line no-case-declarations
            let params = {
              status: 1,
              ids: multipleSelection.value.map(item => item.id)
            };
            updateStatus(type, params);
          });
          break;
        case "batchDelete":
          if (multipleSelection.value.length == 0) {
            Message({
              message: "请勾选列表数据",
              type: "warning"
            });
            break;
          }
          MessageBox.confirm(
            `是否将所勾选列表数据删除，删除后不可恢复，是否继续？`,
            "是否批量删除",
            {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning"
            }
          ).then(() => {
            // eslint-disable-next-line no-case-declarations
            let params = multipleSelection.value.map(item => item.id);
            deleteActivity(type, params);
          });
          break;
        default:
          break;
      }
    }

    function addOrEditClick(type, row) {
      if (getTypeValue(type).diyJs) {
        emit("handleClick", {
          type,
          row
        });
      } else {
        // todo 通用新增活动页面
      }
    }
    function getTypeValue(type) {
      return buttonConfig.value.find(item => item.type === type) || {};
    }
    function handleSelectionChange(val) {
      multipleSelection.value = val;
    }
    // 批量-修改活动上线、下线状态
    function updateStatus(type, params) {
      loading.value = true;
      activity
        .upOrDownActivity(params, getTypeValue(type).url)
        .then(res => {
          if (res.status) {
            search();
            Message.success(getTypeValue(type).msg);
          }
        })
        .finally(() => (loading.value = false));
    }
    // 批量-删除活动
    function deleteActivity(type, params) {
      loading.value = true;
      activity
        .upOrDownActivity(params, getTypeValue(type).url)
        .then(res => {
          if (res.status) {
            search();
            Message.success(getTypeValue(type).msg);
          }
        })
        .finally(() => (loading.value = false));
    }
    function exportOneFile(type, row) {
      let params = { id: row.id };
      loading.value = true;
      activity
        .downloadDetail(params, getTypeValue(type).url)
        .then(res => {
          downloadFile(res, `${row.name}的已下载明细.xlsx`);
        })
        .finally(() => (loading.value = false));
    }
    /**
     * 搜索明细数据
     */
    function search() {
      const params = {
        pageSize: pageParams.value.pageSize,
        pageNo: pageParams.value.pageNo,
        ...searchParams.value
      };
      if (
        (params.categoryIdList && params.categoryIdList.some(i => i === "0")) ||
        JSON.stringify(params.categoryIdList) == '[""]'
      ) {
        delete params.categoryIdList;
      }
      loading.value = true;
      activity
        .getActivityPage(params, getTypeValue("list").url)
        .then(res => {
          if (res.status) {
            tableData.value = res.data.records;
            pageParams.value.total = res.data.total;
          }
        })
        .finally(() => (loading.value = false));
    }
    function selectClassify(tree) {
      let treeIds = [];
      function getTreeId(children) {
        children.forEach(item => {
          if (item.children && item.children.length > 0) {
            getTreeId(item.children);
          }
          treeIds.push(item.id);
        });
      }
      getTreeId(tree);
      searchParams.value.categoryIdList = treeIds;
      search();
    }
    onMounted(() => {
      loading.value = true;
      setTimeout(() => {
        search();
      }, 500);
    });
    return {
      tableData,
      pageParams,
      search,
      loading,
      handleClick,
      handleSelectionChange,
      getTypeValue,
      showOperate,
      selectClassify
    };
  }
});
</script>
<style lang="scss" scoped></style>
