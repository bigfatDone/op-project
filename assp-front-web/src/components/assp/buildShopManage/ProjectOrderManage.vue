<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container style="margin: 0 auto">
      <el-header height="80px;">
        <div>
          <el-form inline label-position="right" size="mini">
            <el-form-item label="所属事业部">
              <BSClassifySelector
                ref="djRelation"
                v-model="businessOnlineId"
                :updateClassify="updateClassify"
                :type="0"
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
                style="width: 250px"
                clearable
                placeholder="请输入项目标题关键字查询"
                prefix-icon="el-icon-search"
                v-model="searchKeyWord"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-input
                size="small"
                style="width: 250px"
                clearable
                placeholder="请输入项目编号精确查询"
                prefix-icon="el-icon-search"
                v-model="searchNoWord"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-input
                size="small"
                style="width: 250px"
                clearable
                placeholder="请输入当前责任人关键字查询"
                prefix-icon="el-icon-search"
                v-model="searchCurKeyWord"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-button icon="el-icon-search" @click="search(1)" type="primary"
                >查询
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
            type="index"
            width="50"
            label="序号"
            align="center"
            fixed="left"
          />
          <af-table-column
            prop="number"
            label="项目编号"
            width="120px"
            align="center"
            fixed="left"
          />
          <af-table-column
            label="项目标题"
            align="center"
            width="210px"
            fixed="left"
          >
            <template v-slot="{ row }">
              <el-link @click="editProject(row)" type="primary"
                >{{ row.title }}
              </el-link>
            </template>
          </af-table-column>
          <af-table-column
            prop="templateName"
            label="所属项目模板"
            align="center"
            width="120px"
          />
          <af-table-column label="项目状态" width="80px" align="center">
            <template v-slot="{ row }">
              <span :style="{ color: bpmStatusColor[row.status] }">{{
                bpmStatus[row.status] || "--"
              }}</span>
            </template>
          </af-table-column>
          <af-table-column
            prop="currentProgress"
            label="当前进度"
            align="center"
          />
          <af-table-column
            prop="currentOwner"
            label="当前责任人"
            align="center"
          />
          <af-table-column
            prop="belongMarketClassifyName"
            label="所属事业部"
            align="center"
            width="120px"
          />
          <af-table-column prop="creator" label="创建人" align="center" />
          <af-table-column label="项目创建时间" align="center">
            <template v-slot="{ row }">
              <span>{{
                row.createDt ? row.createDt.replace("T", " ") : ""
              }}</span>
            </template>
          </af-table-column>
          <af-table-column
            prop="deleted"
            label="是否删除"
            align="center"
            width="90px"
          >
            <template v-slot="{ row }">
              <span style="color: #F56C6C" v-if="row.deleted">是</span>
              <span style="color: #67C23A" v-else>否</span>
            </template>
          </af-table-column>
          <af-table-column prop="lastUpdator" label="操作人" align="center" />
          <af-table-column prop="lastUpdateDt" label="操作时间" align="center">
            <template v-slot="{ row }">
              {{ row.lastUpdateDt ? row.lastUpdateDt.replace("T", " ") : "" }}
            </template>
          </af-table-column>
          <af-table-column
            label="操作"
            fixed="right"
            width="120px"
            align="center"
          >
            <template v-slot="{ row }">
              <el-button
                v-if="hasPermission('ProjectOrderManageEdit')"
                type="text"
                @click="editProject(row)"
                >编辑</el-button
              >
              <el-button
                class="blueColor"
                v-if="
                  row.status == 'TERMINATED' &&
                    hasPermission('ProjectOrderManageDelete')
                "
                type="text"
                @click="deleProject(row)"
                >删除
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
      </el-footer>
    </el-container>
  </div>
</template>

<script>
import req from "@/request.js";
import BSClassifySelector from "./Components/BSClassifySelector.vue";
import moment from "moment";
import Permission from "@/mixins/permission.js";

export default {
  name: "BSProjectOrder",
  mixins: [Permission],
  components: {
    BSClassifySelector
  },
  data() {
    var applyDate = [
      moment(new Date().getTime() - 365 * 24 * 60 * 60 * 1000).format(
        "YYYY-MM-DD"
      ),
      moment(new Date().getTime()).format("YYYY-MM-DD")
    ];
    return {
      userId: this.$currentUser.currentUser().userId,
      tableData: [],
      fullscreenLoading: false,
      businessOnlineId: "",
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      curClassifys: [],
      orgClassify: [],
      userType: "",
      applyDate: applyDate,
      searchKeyWord: "",
      searchNoWord: "",
      searchCurKeyWord: "",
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
  computed: {},
  watch: {},
  mounted() {},
  methods: {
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
        .post("${ssms}/projectInstance/pageFindByCriteria", queryFilter)
        .then(res => {
          if (res && res.data && res.data.data) {
            var data = res.data.data.records || [];
            data.forEach(item => {
              if (item.flowCOList && item.flowCOList.length) {
                item.currentOwner = item.flowCOList[0].currentOwner;
                item.currentProgress = item.flowCOList[0].currentProgress;
              }
            });
            this.tableData = data;
            this.pagination.page = res.data.data.current || 1;
            this.pagination.total = res.data.data.total || 0;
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
    getQuerys() {
      var queryFilter = {
        belongMarketClassify: this.businessOnlineId,
        searchKeyWord: this.searchKeyWord,
        searchCurKeyWord: this.searchCurKeyWord,
        searchNoWord: this.searchNoWord,
        pageNo: this.pagination.page,
        pageSize: this.pagination.pageSize,
        insDeleted: null,
        flowType: "MAINSTREAM"
      };
      if (this.userType == "asspDepartmentAdmin") {
        queryFilter.orgBelongClassifyId = this.orgClassify;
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
    updateClassify(data, orgClassify, userType, isGetData) {
      console.log(data, orgClassify, userType);
      this.curClassifys = data;
      this.orgClassify = orgClassify;
      this.userType = userType;
      if (isGetData) this.search(1);
    },
    editProject(row) {
      this.$router.push({
        path: `/editBSProjectDetail/${row.projectTemplateId}/${row.id}/${row.orgId}`
      });
    },
    deleProject(row) {
      var that = this;
      this.$confirm(
        "确定删除该条项目，删除该条项目，则无法再进行运行！",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }
      ).then(() => {
        that.handleDeleProject(row);
      });
    },
    handleDeleProject(row) {
      const loading = this.$loading({
        lock: true,
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      this.$http
        .request({
          url: "${ssms}/projectInstance/remove",
          method: "DELETE",
          data: { projectInstanceIds: [row.id] }
        })
        .then(res => {
          if (res && res.data && res.data.status) {
            this.$message.success("项目删除成功！");
            this.search();
          }
        })
        .finally(() => {
          loading.close();
        });
    }
  }
};
</script>

<style lang="scss" scoped>
.blueColor {
  color: #d9001b;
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
