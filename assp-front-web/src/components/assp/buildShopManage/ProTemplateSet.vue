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
              />
            </el-form-item>
            <el-form-item label="状态">
              <ht-select
                v-model="stepState"
                placeholder="全部"
                :options="allStatus"
                clearable
              />
            </el-form-item>
            <el-form-item>
              <el-input
                size="small"
                style="width: 400px"
                clearable
                placeholder="请输入项目模版ID/项目模板名称关键字"
                prefix-icon="el-icon-search"
                v-model="queryStr"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-button icon="el-icon-search" @click="search(1)" type="primary"
                >搜索
              </el-button>
            </el-form-item>
            <el-form-item class="f-r">
              <el-button
                v-if="hasPermission('ProTemplateSetCreated')"
                icon="el-icon-plus"
                @click="addTemplate"
                type="primary"
                >创建项目模板
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-header>
      <el-main style="padding-top: 0">
        <el-table
          v-el-height-adaptive-table="{ bottomOffset: 100 }"
          height="400"
          :data="tableData"
          :border="true"
          style="width: 100%"
          :row-class-name="tableRowClassName"
          stripe
        >
          <af-table-column
            type="index"
            width="50"
            label="序号"
            align="center"
          />
          <af-table-column prop="id" label="项目模板ID" align="center" />
          <af-table-column prop="name" label="项目模板名称" align="center" />
          <af-table-column
            prop="belongMarketClassifyName"
            label="所属事业部"
            align="center"
          />
          <af-table-column label="同步状态" align="center">
            <template v-slot="{ row }">
              <span :style="{ color: bpmStatusColor[formatStatus(row)] }">{{
                bpmStatus[formatStatus(row)] || "--"
              }}</span>
            </template>
          </af-table-column>
          <af-table-column label="当前版本号" align="center">
            <template v-slot="{ row }">
              <el-link @click="editTemplate(row.curId)" type="primary"
                >{{ row.curVer }}
              </el-link>
            </template>
          </af-table-column>
          <af-table-column label="生效版本号" align="center">
            <template v-slot="{ row }">
              <el-link @click="editTemplate(row.id)" type="primary"
                >{{ row.version }}
              </el-link>
            </template>
          </af-table-column>
          <af-table-column label="自主创建项目" align="center">
            <template v-slot="{ row }">
              {{ row.autoGenerateInstance == "POSITIVE" ? "是" : "否" }}
            </template>
          </af-table-column>
          <af-table-column
            prop="relatedProcessName"
            label="关联点将流程"
            align="center"
          />
          <af-table-column
            label="适用点将面积S（㎡）"
            align="center"
            :formatter="formatAreaExp"
          >
          </af-table-column>
          <af-table-column
            prop="projectDuration"
            label="项目模板总时长"
            align="center"
          />
          <af-table-column prop="creator" label="创建人" align="center" />
          <af-table-column label="创建时间" align="center">
            <template v-slot="{ row }">
              <span>{{
                row.createDt | dataFormat("YYYY-MM-DD HH:mm:ss")
              }}</span>
            </template>
          </af-table-column>
          <af-table-column
            prop="lastUpdator"
            label="最后更新人"
            align="center"
          />
          <af-table-column label="最后更新时间" align="center">
            <template v-slot="{ row }">
              <span>{{
                row.lastUpdateDt | dataFormat("YYYY-MM-DD HH:mm:ss")
              }}</span>
            </template>
          </af-table-column>
          <af-table-column
            label="操作"
            fixed="right"
            width="250px"
            align="center"
          >
            <template v-slot="{ row }">
              <el-button
                v-if="hasPermission('ProTemplateSetEdit')"
                class="blueColor"
                type="text"
                @click="
                  editTemplate(row.draft == 'POSITIVE' ? row.curId : row.id)
                "
                >编辑
              </el-button>
              <el-button
                class="blueColor"
                type="text"
                v-if="
                  formatStatus(row) == 0 &&
                    hasPermission('ProTemplateSetDownline')
                "
                @click="handLineTemplate(row.id)"
                >下线
              </el-button>
              <el-button
                v-else-if="
                  formatStatus(row) == 1 &&
                    hasPermission('ProTemplateSetOnline')
                "
                type="text"
                @click="handLineTemplate(row.id, 1)"
                >上线
              </el-button>
              <el-button
                v-if="hasPermission('ProTemplateSetOperate')"
                type="text"
                @click="handleHistory(row.id)"
                >操作记录
              </el-button>
              <el-button
                v-if="hasPermission('ProTemplateSetDelete')"
                class="redColor"
                type="text"
                @click="deleTemplate(row.id)"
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
    <TemplateHistory ref="tempHistory" />
  </div>
</template>

<script>
import BSClassifySelector from "./Components/BSClassifySelector.vue";
import TemplateHistory from "./BSProjectDialog/TemplateHistory.vue";
import Permission from "@/mixins/permission.js";

export default {
  mixins: [Permission],
  components: {
    BSClassifySelector,
    TemplateHistory
  },
  data() {
    return {
      tableData: [],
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
      stepState: null,
      queryStr: "",
      bpmStatusColor: ["#606266 ", "#AAAAAA", "#4B7902", "#67C23A", "#F56C6C"],
      bpmStatus: ["已上线", "已下线", "草稿中"]
    };
  },
  computed: {
    allStatus() {
      let allList = [];
      this.bpmStatus.map((item, index) => {
        allList.push({ key: (index + 1).toString(), value: item });
      });
      return allList;
    }
  },
  watch: {
    $route: {
      handler: function(val, oldVal) {
        var name = val && val.name ? val.name : "";
        var oldName = oldVal && oldVal.name ? oldVal.name : "";
        if (
          name == "ProTemplateSet" &&
          ["EditTemplate", "AddTemplate"].indexOf(oldName) != -1
        ) {
          this.search();
        }
      },
      // 深度观察监听
      deep: true
    },
    businessOnlineId(nval, old) {
      this.search(1);
    }
  },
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
      let queryFilter = {
        belongMarketClassify: this.businessOnlineId,
        pageNo: this.pagination.page,
        pageSize: this.pagination.pageSize,
        versionType: "MASTER",
        searchKeyword: this.queryStr
      };
      if (this.stepState) {
        let statusList = [];
        if (this.stepState == "1") {
          statusList.push("VISIBLE");
        } else if (this.stepState == "2") {
          statusList.push("INVISIBLE");
        } else if (this.stepState == 3) {
          queryFilter.draft = "POSITIVE";
        }
        if (statusList.length) {
          queryFilter.statusList = statusList;
        }
      }
      this.$http
        .post("${ssms}/projectTemplate/pageFindByCriteria", queryFilter)
        .then(res => {
          if (res && res.data && res.data.data) {
            this.tableData = res.data.data.records || [];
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
    formateDate(date) {
      if (!date) return null;
      return [date[0] + " 00:00:00", date[1] + " 23:59:59"];
    },
    formatStatus(row) {
      if (row.draft == "POSITIVE") return 2;
      if (row.status == "INVISIBLE") return 1;
      if (row.status == "VISIBLE") return 0;
      return -1;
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
    editTemplate(id) {
      this.$router.push({ path: "/EditTemplate/" + id });
    },
    updateClassify(data, orgClassify, userType) {
      this.curClassifys = data;
      this.orgClassify = orgClassify;
      this.userType = userType;
      if (this.userType == "isAdmin") this.search(1);
    },
    tableRowClassName({ row, rowIndex }) {
      return row.bpmStatus == 1 ? "warning-row" : "";
    },
    hendleLineTemp(url) {
      this.fullscreenLoading = true;
      this.$http
        .post(url)
        .then(res => {
          if (res.data.status) {
            this.$message.success("变更成功");
            this.search();
          }
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    handLineTemplate(id, type) {
      var that = this;
      this.$confirm("是否变更状态？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        var url =
          "${ssms}/projectTemplate/" + id + (type ? "/online" : "/offline");
        that.hendleLineTemp(url);
      });
    },
    deleTemplate(id) {
      var that = this;
      this.$confirm("删除后该模板将无法再使用！", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        that.handleDeleTemp(id);
      });
    },
    handleHistory(id) {
      this.$refs.tempHistory.openPage(id);
    },
    handleDeleTemp(id) {
      this.fullscreenLoading = true;
      this.$http
        .post("${ssms}/projectTemplate/" + id + "/delete")
        .then(res => {
          if (res.data.status) {
            this.$message.success("删除成功");
            this.search();
          }
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    addTemplate() {
      this.$router.push({ path: "/AddTemplate" });
    },
    formatAreaExp(row, column, cellValue, index) {
      var exp = row.applicableAreaExp;
      if (!exp) return "--";
      var startSym = exp.slice(0, 1),
        endSym = exp.slice(exp.length - 1),
        num = exp.slice(1, exp.length - 1);
      var nums = num.split(",");
      var startNum = nums[0] || "",
        endNum = nums[1] || "";
      var text = "";
      if (startNum && endNum) {
        text += startNum;
        text += startSym == "[" ? " ≤ S" : " < S";
        text += endSym == "[" ? " ≤ " : " < ";
        text += endNum;
      } else if (startNum) {
        text += "S";
        text += startSym == "[" ? " ≥ " : " > ";
        text += startNum;
      } else if (endNum) {
        text += "S";
        text += endSym == "[" ? " ≤ " : " < ";
        text += endNum;
      }
      return text;
    }
  }
};
</script>

<style lang="scss" scoped>
.f-r {
  float: right;
}
.redColor {
  color: #e00;
}
.blueColor {
  color: #09f;
}
.el-button--text {
  margin: 0 10px;
}
::v-deep .el-table .warning-row {
  color: #aaa;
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
