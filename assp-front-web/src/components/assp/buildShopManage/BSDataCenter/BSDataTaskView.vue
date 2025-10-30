<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container style="margin: 0 auto">
      <el-header height="120px;">
        <div>
          <el-form inline label-position="right" size="mini">
            <el-form-item> <BSTimeSelector v-model="seleTime"/></el-form-item>
            <el-form-item label="所属事业部">
              <BSClassifySelector
                ref="djRelation"
                v-model="businessOnlineId"
                :updateClassify="updateClassify"
              />
            </el-form-item>
            <el-form-item label="项目模板">
              <ht-select
                v-model="curModel"
                placeholder="全部项目模板"
                :options="allModels"
                :props="{ key: 'id', value: 'name' }"
                clearable
              />
            </el-form-item>
            <el-form-item>
              <el-button icon="el-icon-search" @click="search(1)" type="primary"
                >查询
              </el-button>
            </el-form-item>
            <el-form-item>
              <el-button
                v-if="hasPermission('BSDataTaskViewExport')"
                icon="el-icon-right"
                @click="exportExcel"
                type="primary"
                >导出
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-header>
      <el-main style="padding-top: 0">
        <el-table
          :row-style="{ height: '42px' }"
          v-el-height-adaptive-table="{ bottomOffset: 100 }"
          height="700"
          ref="mainTable"
          :data="tableData"
          :border="true"
          style="width: 100%"
        >
          <af-table-column
            label="序号"
            type="index"
            align="center"
            width="50px"
          >
          </af-table-column>
          <af-table-column
            v-for="(item, index) in head"
            :key="'colume' + index"
            :label="item.label"
            :prop="item.prop"
            align="center"
            :min-width="item.width || 'auto'"
          >
          </af-table-column>
        </el-table>
      </el-main>
      <!-- <el-footer height="50px">
        <el-row type="flex" justify="end">
          <el-pagination
            value-format="yyyy-MM-dd"
            small
            :disabled="fullscreenLoading"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pagination.page"
            :page-sizes="[10, 20, 50, 100, 200, 300]"
            :page-size="pagination.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pagination.total"
          ></el-pagination>
        </el-row>
      </el-footer> -->
    </el-container>
  </div>
</template>

<script>
import req from "@/request.js";
import BSClassifySelector from "../Components/BSClassifySelector.vue";
import BSTimeSelector from "./BSTimeSelector.vue";
import { downloadFile } from "@/helper/tool";
import Permission from "@/mixins/permission.js";

export default {
  name: "DjServiceCountList",
  mixins: [Permission],
  components: {
    BSClassifySelector,
    BSTimeSelector
  },
  data() {
    return {
      seleTime: [],
      allModels: [],
      head: [
        {
          label: "任务名称",
          prop: "taskName"
        },
        {
          label: "所属主流节点",
          prop: "nodeName"
        },
        {
          label: "所属事业部",
          prop: "belongMarketClassifyName"
        },
        {
          label: "所属项目模版",
          prop: "templateName"
        },
        {
          label: "在途任务数",
          prop: "doingTaskNum",
          width: "90px"
        },
        {
          label: "已完成任务数",
          prop: "doneTaskNum",
          width: "90px"
        },
        {
          label: "已完成任务平均天数",
          prop: "doneTaskDayNum",
          width: "90px"
        },
        {
          label: "及时完成任务数",
          prop: "timelyTaskNum",
          width: "90px"
        },
        {
          label: "及时完成率",
          prop: "timelyTaskRate",
          width: "90px"
        }
      ],
      curModel: "",
      tableData: [],
      fullscreenLoading: false,
      businessOnlineId: "",
      pagination: {
        page: 1,
        pageSize: 500,
        total: 0
      },
      curClassifys: []
    };
  },
  computed: {
    allClassify() {
      var item = {};
      this.curClassifys.forEach(obj => {
        item[obj.orgBelongMarketClassify] = obj.orgBelongMarketClassifyName;
      });
      return item;
    }
  },
  watch: {
    businessOnlineId(nval, old) {
      this.curModel = "";
      this.getAllModels(nval);
      // this.search(1);
    }
  },
  methods: {
    getAllModels(businessOnlineId) {
      if (!businessOnlineId) {
        this.allModels = [];
        return;
      }
      let queryFilter = {
        belongMarketClassify: businessOnlineId,
        versionType: "MASTER",
        draft: "NEGATIVE"
      };
      req
        .post("${ssms}/projectTemplate/getTemplateFlowNodes", queryFilter)
        .then(res => {
          this.allModels =
            res && res.data && res.data.data && res.data.data.data
              ? res.data.data.data
              : [];
        });
    },
    hasPower() {
      if (!this.curClassifys || !this.curClassifys.length) {
        this.$message.warning("您没有此菜单的数据权限！");
        return false;
      }
      return true;
    },
    search(resetPage) {
      if (!this.hasPower()) return;
      if (resetPage) this.pagination.page = 1;
      this.fullscreenLoading = true;
      let queryFilter = this.getQuerys();
      req
        .post("${ssms}/projectStatistics/task", queryFilter)
        .then(res => {
          if (res && res.data && res.data.status) {
            this.tableData = this.formatData(res.data.data || []);
          } else {
            this.tableData = [];
          }
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    formatData(list) {
      list.forEach(item => {
        for (let key in item) {
          if (item[key] == null || item[key] == undefined) {
            item[key] = "/";
          } else if (key == "timelyTaskRate") {
            let value = item[key] == 1 || item[key] == 0 ? 0 : 1;
            item[key] = (item[key] * 100).toFixed(value) + "%";
          }
        }
        item.belongMarketClassifyName = this.allClassify[
          item.belongMarketClassify
        ];
      });
      return list;
    },
    exportExcel() {
      if (!this.hasPower()) return;
      const loading = this.$loading({
        lock: true,
        text: "正在导出建店主流任务完成情况表",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      let params = this.getQuerys(1);
      req
        .post("${ssms}/projectStatistics/exportTask", params, "blob")
        .then(res => {
          downloadFile(res.data, "建店主流任务完成情况表.xlsx");
        })
        .finally(() => {
          loading.close();
        });
    },
    getQuerys(isExport) {
      var queryFilter = isExport
        ? {}
        : { pageNo: this.pagination.page, pageSize: this.pagination.pageSize };
      if (this.curModel) {
        queryFilter.templateIds = [this.curModel];
      }
      if (this.businessOnlineId) {
        queryFilter.belongMarketClassifies = [this.businessOnlineId];
      }
      if (this.seleTime && this.seleTime.length == 2) {
        queryFilter.dateTimes = [
          this.seleTime[0] + " 00:00:00",
          this.seleTime[1] + " 23:59:59"
        ];
      }
      return queryFilter;
    },
    handleSizeChange: function(size) {
      //每页下拉显示数据
      this.pagination.pageSize = size;
      this.search(1);
    },
    handleCurrentChange: function(currentPage) {
      //点击第几页
      this.pagination.page = currentPage;
      this.search();
    },
    updateClassify(data, orgClassify, userType, isGetData) {
      this.curClassifys = data;
      this.search();
    }
  }
};
</script>

<style lang="scss" scoped>
.overDate {
  color: #d9001b;
}
.lessDate {
  color: #009900;
}
.blueColor {
  color: #09f;
}
.f-r {
  float: right;
}
::v-deep .el-form-item--mini.el-form-item {
  margin-bottom: 8px;
  margin-top: 0px;
}
.select-service {
  max-height: 150px;
  overflow: auto;
  // 隐藏滚动条
  &::-webkit-scrollbar {
    width: 0;
    background-color: transparent;
  }
  .el-dialog__wrapper {
    scrollbar-width: none;
  }
  .el-select__tags {
    top: 0px;
    height: 100%;
    overflow: auto;
    // 隐藏滚动条
    &::-webkit-scrollbar {
      width: 0;
      background-color: transparent;
    }
    .el-dialog__wrapper {
      scrollbar-width: none;
    }
  }
}
</style>
