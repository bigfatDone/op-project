<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container style="margin: 0 auto">
      <el-header height="80px;">
        <div>
          <el-form inline label-position="right" size="mini">
            <el-form-item label="所属事业部">
              <ht-select
                v-model="businessOnlineId"
                :permission="businessOnlineIdPermission"
                :options="marketClassify"
                @change="clickClassify"
                :props="{ key: 'businessLineId', value: 'businessLine' }"
                placeholder="请选择事业部"
                :filterable="true"
                :clearable="isSuperAdmin || isDjDataAdmin"
              />
            </el-form-item>
            <el-form-item label="点将类型">
              <ht-select
                v-model="pointWillType"
                style="width: 150px"
                :permission="pointWillTypePermission"
                :options="djsTypeSelect"
                :props="{ key: 'djType', value: 'djTypeName' }"
                :filterable="true"
                placeholder="请选择点将类型"
                :clearable="!isDepartmentAdmin"
              />
            </el-form-item>
            <el-form-item>
              <el-input
                size="small"
                style="width: 360px"
                clearable
                placeholder="请输入流程编号/标题/商场组织编码/商场名称"
                prefix-icon="el-icon-search"
                v-model="queryStr"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-input
                size="small"
                style="width: 360px"
                clearable
                placeholder="请输入实际点将项目名称"
                prefix-icon="el-icon-search"
                v-model="queryStr1"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-button
                icon="el-icon-search"
                @click="loadData()"
                type="primary"
                >查询
              </el-button>
              <el-button
                v-if="hasPermission('djProjectListExport')"
                @click="exportExcel"
                icon="el-icon-right"
                type="primary"
                >导出
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-header>
      <el-main style="padding-top: 0">
        <CommmonTable
          :tableData="tableData"
          :tableHeadList="tableHeadList"
          ref="djAdjustTable"
        ></CommmonTable>
      </el-main>
      <el-footer height="50px">
        <el-row type="flex" justify="end">
          <el-pagination
            value-format="yyyy-MM-dd"
            small
            :disabled="loading"
            @size-change="handleSizeChange"
            @current-change="loadData"
            :current-page="pagination.page"
            :page-sizes="[10, 20, 50, 100, 200, 300]"
            :page-size="pagination.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pagination.total"
          ></el-pagination>
        </el-row>
      </el-footer>
    </el-container>
    <UCLineTypeDialog
      ref="UCLineTypeDialog"
      @loadComplete="loadComplete"
    ></UCLineTypeDialog>
  </div>
</template>

<script>
import UCLineTypeDialog from "@/components/dialog/UCLineTypeDialog.vue";
import CommmonTable from "@/components/common/commonTabele/commonTable.vue";
import req from "@/request.js";
import Permission from "@/mixins/permission.js";

export default {
  name: "DjProjectList",
  mixins: [Permission],
  components: {
    UCLineTypeDialog,
    CommmonTable
  },
  data() {
    return {
      fullscreenLoading: false,
      classifyIds: [],
      loading: false,
      pointWillType: "",
      queryStr: "",
      queryStr1: "",
      marketClassify: [],
      djsTypeSelect: [],
      businessOnlineId: "",
      djsList: [],
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      orgBelongClassifyId: [],
      tableData: [],
      divisionList: [],
      isDepartmentAdmin: false,
      isClassifyManager: false,
      isDjDataAdmin: false,
      bpmDic: {},
      djsTypeArray: []
    };
  },
  computed: {
    isSuperAdmin({ $currentUser }) {
      return (
        $currentUser.isAsspAdmin() ||
        $currentUser.isAsspGroupAdmin() ||
        $currentUser.isAsspSysAdmin()
      );
    },
    businessOnlineIdPermission() {
      return !this.isSuperAdmin && this.marketClassify.length < 2 ? "r" : "w";
    },
    pointWillTypePermission() {
      return this.isDepartmentAdmin &&
        this.marketClassify.length < 2 &&
        this.djsTypeSelect.length < 2
        ? "r"
        : "w";
    },
    flowType({ pointWillType, djsTypeSelect }) {
      let item = djsTypeSelect.find(item => {
        return item.djType == pointWillType;
      });
      return item ? item.flowType : "";
    },
    tableHeadList({ pointWillType }) {
      // if (pointWillType == "JTNBDJ") {
      //   return [];
      // }
      return [
        {
          prop: "SUBJECT_",
          label: "标题",
          openUrl: true,
          handleOpenUrl: function(that, row, item) {
            that.$router.push("/inst/" + row.PROC_INST_ID_ + "/request");
          }
        },
        {
          prop: "PROC_INST_ID_",
          label: "流程编号"
        },
        {
          prop: "BUSINESS_ONLINE_",
          label: "所属事业部"
        },
        {
          prop: "DJS_TYPE_NAME_",
          label: "点将类型"
        },
        {
          prop: "ORG_ID_",
          label: "商场组织编码"
        },
        {
          prop: "ORG_NAME_",
          label: "商场名称"
        },
        {
          prop: "xt_djs_name",
          label: "协同点将师姓名"
        },
        {
          prop: "dj_project_id",
          label: "实际点将项目"
        },
        {
          prop: "unit_price",
          label: "单价"
        },
        {
          prop: "number",
          label: "数量"
        },
        {
          prop: "total_amount",
          label: "金额（元）"
        },
        {
          prop: "dj_project_name",
          label: "备注"
        }
      ];
    }
  },
  watch: {
    tableHeadList: {
      handler() {
        this.$nextTick(() => {
          this.$refs.mainTable && this.$refs.mainTable.doLayout();
        });
      },
      deep: true
    }
  },
  methods: {
    hasPower() {
      if (!this.marketClassify || !this.marketClassify.length) {
        this.$message.warning("您没有此菜单的数据权限！");
        return false;
      }
      if (this.isSuperAdmin) {
        return true;
      } else if (this.isClassifyManager) {
        if (this.businessOnlineId) {
          return true;
        } else {
          this.$message.warning("未选择所属事业部!");
          return false;
        }
      } else if (this.isDepartmentAdmin) {
        if (this.pointWillType) {
          return true;
        } else {
          this.$message.warning("未选择点将类型!");
          return false;
        }
      } else if (this.isDjDataAdmin) {
        return true;
      }
      this.$message.warning("您没有此菜单的数据权限！");
      return false;
    },
    clickClassify(businessLineId) {
      for (let i = 0; i < this.marketClassify.length; i++) {
        if (businessLineId == this.marketClassify[i]["businessLineId"]) {
          this.djsTypeSelect = this.marketClassify[i]["djTypeList"] || [];
          if (this.isDepartmentAdmin) {
            if (this.djsTypeSelect[0]) {
              this.pointWillType = this.djsTypeSelect[0].djType;
              return;
            }
          }
          this.pointWillType = "";
          return;
        }
      }
      this.pointWillType = "";
      this.djsTypeSelect = [];
    },
    loadComplete(data) {
      this.orgBelongClassifyId = data.map(item => {
        return item.id;
      });
      this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
        this.bpmDic = res;
      });
      if (!this.isSuperAdmin)
        this.isClassifyManager = this.$currentUser.isMarketClassifyManager();
      if (!this.isSuperAdmin && !this.isClassifyManager)
        this.isDepartmentAdmin = this.$currentUser.isDepartmentAdmin();
      if (
        !this.isSuperAdmin &&
        !this.isClassifyManager &&
        !this.isDepartmentAdmin
      )
        this.isDjDataAdmin = this.$currentUser.isDjGroupAdmin();
      this.$store
        .dispatch("ucenterDic/myClassifyAndDjType", [1, 1])
        .then(resp => {
          console.log(resp);
          this.marketClassify = this.formatDjType(resp);
          this.$store.dispatch("ucenterDic/getAllDjType").then(resp1 => {
            this.djsTypeArray = resp1;
            if (this.isSuperAdmin || this.isDjDataAdmin) {
              this.loadData();
            } else if (this.isClassifyManager || this.isDepartmentAdmin) {
              if (this.marketClassify[0]) {
                this.businessOnlineId = this.marketClassify[0].businessLineId;
                this.djsTypeSelect = this.marketClassify[0].djTypeList;
              }
              if (this.isDepartmentAdmin) {
                if (this.djsTypeSelect[0]) {
                  this.pointWillType = this.djsTypeSelect[0].djType;
                }
                this.$store
                  .dispatch("ucenterDic/loadMarketClassify")
                  .then(resp2 => {
                    resp2.forEach(cur => {
                      if (cur.type === "business_division") {
                        this.divisionList.push(cur.belongMarketClassify);
                      }
                    });
                    this.loadData();
                  });
                return;
              }
              this.loadData();
            } else {
              this.fullscreenLoading = false;
              this.$message.warning("您没有此菜单的数据权限！");
            }
          });
        });
    },
    formatDjType(myClassifyAndDjType) {
      if (!myClassifyAndDjType.length) return [];
      let newData = [];
      myClassifyAndDjType.forEach(item => {
        if (item.djTypeList && item.djTypeList.length) {
          let djTypeItem = item.djTypeList.find(typeItem => {
            return typeItem.djType == "JTNBDJ";
          });
          if (djTypeItem) {
            newData.push({
              belongMarketClassify: item.belongMarketClassify,
              businessLine: item.businessLine,
              businessLineId: item.businessLineId,
              djTypeList: [djTypeItem]
            });
          }
        }
      });
      console.log(newData);
      return newData;
    },
    handleSizeChange(size) {
      this.pagination.pageSize = size;
      this.loadData();
    },
    getQuerys() {
      let q = [];
      if (this.businessOnlineId) {
        q.push({
          property: "business_online_id_",
          value: this.businessOnlineId,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      // if (this.pointWillType) {
      q.push({
        property: "DJS_TYPE_",
        value: "JTNBDJ", //this.pointWillType,
        group: "main",
        operation: "EQUAL",
        relation: "AND"
      });
      // }
      if (
        this.isDepartmentAdmin &&
        !this.divisionList.includes(this.businessOnlineId) &&
        this.flowType != "oppein"
      ) {
        if (this.classifyIds.length > 0) {
          q.push({
            property: "base.org_belong_classify_id_",
            value: this.classifyIds,
            group: "main",
            operation: "IN",
            relation: "AND"
          });
        } else if (this.allorgBelongClassifyList.length) {
          q.push({
            property: "base.org_belong_classify_id_",
            value: this.allorgBelongClassifyList,
            group: "main",
            operation: "IN",
            relation: "AND"
          });
        }
      }
      if (this.queryStr) {
        let strPropertys = ["ins.ID_", "ins.SUBJECT_", "org_name_", "org_id_"];
        strPropertys.forEach(item => {
          q.push({
            property: item,
            value: this.queryStr,
            group: "queryStr",
            operation: "LIKE",
            relation: "OR"
          });
        });
      }
      if (this.queryStr1) {
        q.push({
          property: "dj_project_id",
          value: this.queryStr1,
          group: "queryStr1",
          operation: "LIKE",
          relation: "OR"
        });
      }
      return q;
    },
    async loadData(pageIndex) {
      if (!this.hasPower()) return;
      this.fullscreenLoading = true;
      this.pagination.page = pageIndex || 1;
      let pageBean = { pageBean: this.pagination, querys: this.getQuerys() };
      req
        .post("${portal}/assp/djApplyBase/v1/djProjectQuery", pageBean)
        .then(response => {
          let data = response.data.data;
          if (data && data.rows && data.rows.length) {
            this.tableData = data.rows;
            this.pagination = {
              page: data.page,
              pageSize: data.pageSize,
              total: data.total
            };
          } else {
            this.tableData = [];
          }
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    exportExcel() {
      if (!this.hasPower()) return;
      const loading = this.$loading({
        lock: true,
        text: "正在导出报表请稍后",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      let pageBean = { querys: this.getQuerys() };
      req
        .post("${portal}/assp/djApplyBase/v1/djProjectQuery", pageBean)
        .then(response => {
          let data = response.data.data;
          let exportList = data && data.rows;
          if (exportList.length) {
            this.$refs.djAdjustTable.export2Excel(
              exportList,
              this.getExportTitle()
            );
          } else {
            this.$message.warning("该统计报表暂无数据,无法导出!");
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    getExportTitle() {
      var market = this.marketClassify.find(item => {
        return item.businessLineId == this.businessOnlineId;
      });
      var djsType = this.djsTypeSelect.find(item => {
        return item.djType == this.pointWillType;
      });
      let exportTitle =
        (market ? market.businessLine : "") +
        (djsType ? djsType.djTypeName : "") +
        "项目表";
      return exportTitle;
    }
  }
};
</script>

<style lang="scss" scoped>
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
