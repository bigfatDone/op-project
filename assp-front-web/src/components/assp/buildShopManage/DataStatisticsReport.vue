<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container style="margin: 0 auto">
      <el-header height="120px;">
        <div>
          <el-form inline label-position="right" size="mini">
            <el-form-item label="所属事业部">
              <BSClassifySelector
                ref="djRelation"
                :filterOptions="fliterClassity"
                v-model="businessOnlineId"
                :updateClassify="updateClassify"
                defaultShow="1"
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
            <el-form-item label="节点">
              <ht-select
                v-model="curNode"
                placeholder="全部节点"
                :options="allNodes"
                :props="{ key: 'code', value: 'name' }"
                clearable
              />
            </el-form-item>
            <el-form-item label="状态">
              <ht-select
                :style="{ width: '120px' }"
                v-model="stepState"
                placeholder="全部状态"
                :options="allStatus"
                clearable
              />
            </el-form-item>
            <el-form-item label="创建日期">
              <el-date-picker
                v-model="applyDate"
                type="daterange"
                value-format="yyyy-MM-dd"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
              >
              </el-date-picker>
            </el-form-item>
            <el-form-item>
              <el-input
                size="small"
                style="width: 400px"
                clearable
                placeholder="请输入项目标题/项目编号/项目模板名称/节点名称/店面名称/商场组织编码/门店编码/商场名称关键字进行搜索"
                prefix-icon="el-icon-search"
                v-model="queryStr"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-button icon="el-icon-search" @click="search(1)" type="primary"
                >查询
              </el-button>
            </el-form-item>
            <el-form-item>
              <el-button
                v-if="hasPermission('DataStatisticsReportExport')"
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
          ref="mainTable"
          v-el-height-adaptive-table="{ bottomOffset: 100 }"
          height="400"
          :data="tableData"
          :border="true"
          style="width: 100%"
        >
          <af-table-column
            v-for="(item, index) in head"
            :key="'colume' + index"
            :label="item.label"
            :prop="item.prop"
            align="center"
          />
          <af-table-column
            label="操作"
            fixed="right"
            width="220px"
            align="center"
          >
            <template v-slot="{ row }">
              <el-button
                class="blueColor"
                type="text"
                @click="projectDetail(row)"
                >项目详情
              </el-button>
              <el-button
                class="blueColor"
                type="text"
                @click="taskProgress(row)"
                >任务进度
              </el-button>
            </template>
          </af-table-column>
        </el-table>
      </el-main>
      <el-footer height="50px">
        <el-row type="flex" justify="end">
          <el-pagination
            value-format="yyyy-MM-dd"
            small
            :disabled="loading"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pagination.page"
            :page-sizes="[10, 20, 50, 100, 200, 300]"
            :page-size="pagination.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pagination.total"
          ></el-pagination>
        </el-row>
      </el-footer>
    </el-container>
  </div>
</template>

<script>
import req from "@/request.js";
import BSClassifySelector from "./Components/BSClassifySelector.vue";
import { downloadFile } from "@/helper/tool";
import Permission from "@/mixins/permission.js";

export default {
  name: "DjServiceCountList",
  mixins: [Permission],
  components: {
    BSClassifySelector
  },
  data() {
    return {
      head: [],
      userId: this.$currentUser.currentUser().userId,
      allModels: [],
      curModel: "",
      curNode: "",
      tableData: [],
      nodeList: [],
      fullscreenLoading: false,
      businessOnlineId: "",
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      loading: false,
      curClassifys: [],
      orgClassify: [],
      userType: "",
      applyDate: [],
      stepState: null,
      queryStr: "",
      bpmStatusColor: {
        RUNNING: "#67C23A",
        TERMINATED: "#F56C6C",
        PAUSE: "#E6A23C",
        ENDED: "#909399"
      },
      bpmStatus: {
        RUNNING: "进行中",
        PAUSE: "暂停",
        TERMINATED: "终止",
        ENDED: "完结"
      }
    };
  },
  computed: {
    allStatus() {
      let allList = [];
      for (var key in this.bpmStatus) {
        allList.push({ key: key, value: this.bpmStatus[key] });
      }
      return allList;
    },
    flowType: function() {
      return "MAINSTREAM";
    },
    allNodes: function() {
      if (!this.curModel) return this.nodeList;
      var curModel = this.allModels.find(item => {
        return item.id == this.curModel;
      });
      var allNodes = curModel ? curModel.nodes : [];
      if (allNodes && allNodes[0]) {
        if (this.flowType == "MAINSTREAM")
          for (let key in allNodes[0]) {
            allNodes = allNodes[0][key];
            break;
          }
        else {
          var newList = [];
          allNodes.forEach(item => {
            newList = newList.concat(item);
          });
          allNodes = newList;
        }
      }
      return allNodes || [];
    }
  },
  watch: {
    businessOnlineId(nval, old) {
      this.curModel = "";
      this.getAllModels(nval);
      this.search(1);
    },
    curModel(nval, old) {
      this.curNode = "";
    },
    tableData: {
      handler() {
        this.$nextTick(() => {
          this.$refs.mainTable.doLayout();
        });
      },
      deep: true
    }
  },
  mounted() {
    this.$store.dispatch("ucenterDic/actionMainstreamNodeList").then(resp => {
      if (!resp || !resp.length) return;
      this.nodeList = resp.map(item => {
        return { code: item.value, name: item.value + item.label };
      });
    });
  },
  methods: {
    fliterClassity(list) {
      const showList = ["OP-YG0"];
      var newList = [];
      list.forEach(item => {
        if (showList.indexOf(item.orgBelongMarketClassify) != -1) {
          newList.push(item);
        }
      });
      return newList;
    },
    getAllModels(businessOnlineId) {
      if (!businessOnlineId) {
        this.allModels = [];
        return;
      }
      let queryFilter = {
        belongMarketClassify: businessOnlineId,
        versionType: "MASTER",
        draft: "NEGATIVE",
        flowType: this.flowType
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
        .post("${ssms}/projectInstance/report", queryFilter)
        .then(res => {
          if (res && res.data && res.data.status) {
            this.tableData = res.data.data.page.records || [];
            this.head = this.formatHead(res.data.data.head);
            this.pagination.page = res.data.data.page.current || 1;
            this.pagination.total = res.data.data.page.total || 0;
          } else {
            this.tableData = [];
            this.pagination.page = 1;
            this.pagination.total = 0;
          }
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    formatHead(head) {
      var headList = [];
      for (var key in head) {
        headList.push({ prop: key, label: head[key] });
      }
      return headList;
    },
    exportExcel() {
      if (!this.hasPower()) return;
      const loading = this.$loading({
        lock: true,
        text: "正在导出建店数据统计报表",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      let params = this.getQuerys(1);
      req
        .post("${ssms}/projectInstance/exportReport", params, "blob")
        .then(res => {
          downloadFile(res.data, "建店数据统计报表.xlsx");
        })
        .finally(() => {
          loading.close();
        });
    },
    getQuerys(isExport) {
      var queryFilter = {
        templateId: this.curModel,
        flowNodeId: this.curNode,
        belongMarketClassify: this.businessOnlineId,
        searchKeyWord: this.queryStr
      };
      if (this.userType == "asspDepartmentAdmin") {
        queryFilter.orgBelongClassifyId = this.orgClassify;
      }
      if (!isExport) {
        queryFilter.pageNo = this.pagination.page;
        queryFilter.pageSize = this.pagination.pageSize;
      }
      if (this.stepState) {
        queryFilter.status = this.stepState;
      }
      if (this.applyDate && this.applyDate.length == 2) {
        queryFilter.createDt = [
          this.applyDate[0] + " 00:00:00",
          this.applyDate[1] + " 23:59:59"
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
    updateClassify(data, orgClassify, userType) {
      this.curClassifys = data;
      this.orgClassify = orgClassify;
      this.userType = userType;
      // if (this.userType == "isAdmin") this.search(1); //为了筛选，暂时先隐藏
    },
    projectDetail(row) {
      this.$router.push({
        path: `/BSProjectDetail/${row.projectTemplateId}/${row.id}/${row.number}`
      });
    },
    taskProgress(row) {
      this.$router.push({
        path: `/TaskProgressManage?projectId=${row.number}`
      });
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
