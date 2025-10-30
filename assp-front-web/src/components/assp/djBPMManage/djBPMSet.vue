<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container style="margin: 0 auto">
      <el-header height="80px;">
        <div>
          <el-form inline label-position="right" size="mini">
            <EipDjRelatSelector
              :isBPM="!isDjDataAdmin"
              ref="djRelation"
              v-model="selectData"
              :getDataType="[1]"
              isShowFlow
              :defaultShow="isAdmin ? 0 : isClassifyManager ? 1 : 3"
              :updateClassify="updateClassify"
            ></EipDjRelatSelector>
            <el-form-item>
              <el-button icon="el-icon-search" @click="search" type="primary"
                >搜索
              </el-button>
              <el-button
                @click="instDetail()"
                type="primary"
                v-if="isShowAddBtn && hasPermission('djBPMSetCreated')"
                >+ 创建财务配置
              </el-button>
              <el-button
                v-if="hasPermission('djBPMSetExport')"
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
          />
          <af-table-column
            prop="businessLine"
            label="所属事业部"
            align="center"
          />
          <af-table-column prop="flowDefName" label="所属流程" align="center" />
          <af-table-column label="单据类型" align="center">
            费用类
          </af-table-column>
          <af-table-column prop="djTypeName" label="点将类型" align="center" />
          <af-table-column
            prop="materialName"
            label="费用物料名称"
            align="center"
          />
          <af-table-column
            prop="specialBear"
            label="是否当年承担"
            align="center"
          >
            <template v-slot="{ row }">
              <span v-if="row.specialBear" style="color: #090;">是</span>
              <span v-else style="color: #f90;">否</span>
            </template>
          </af-table-column>
          <af-table-column
            prop="applyPersonName"
            label="经办人"
            align="center"
          />
          <af-table-column
            prop="financialAuditName"
            label="发生变更财务通知人"
            align="center"
          />
          <af-table-column
            prop="benefitOrgName"
            label="收益部门组织"
            align="center"
          />
          <af-table-column
            prop="benefitDeptName"
            label="收益部门"
            align="center"
          />
          <af-table-column
            prop="syncTaskNodeName"
            label="同步节点"
            align="center"
          />
          <af-table-column
            prop="lastUpdator"
            label="最后更新人"
            align="center"
          />
          <af-table-column label="更新时间" align="center">
            <template v-slot="{ row }">
              <span>{{
                row.lastUpdateDt | dataFormat("YYYY-MM-DD HH:mm:ss")
              }}</span>
            </template>
          </af-table-column>
          <af-table-column prop="creator" label="创建人" align="center" />
          <af-table-column label="创建时间" align="center">
            <template v-slot="{ row }">
              <span>{{
                row.createDt | dataFormat("YYYY-MM-DD HH:mm:ss")
              }}</span>
            </template>
          </af-table-column>
          <af-table-column
            label="操作"
            fixed="right"
            width="180px"
            align="center"
          >
            <template v-slot="{ row }">
              <el-button
                type="success"
                @click="instDetail(row, 1)"
                size="small"
                icon="el-icon-view"
                plain
                >查看
              </el-button>
              <el-button
                v-if="hasPermission('djBPMSetEdit')"
                type="warning"
                @click="instDetail(row)"
                size="small"
                icon="el-icon-edit"
                plain
                >编辑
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
import EipDjRelatSelector from "@/components/eipControl/EipDjRelatSelector.vue";
import { downloadFile } from "@/helper/tool";
import Permission from "@/mixins/permission.js";

export default {
  name: "DjServiceCountList",
  mixins: [Permission],
  components: {
    EipDjRelatSelector
  },
  data() {
    return {
      tableData: [],
      fullscreenLoading: false,
      selectData: {
        businessOnlineId: "",
        djType: "",
        flowKey: ""
      },
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      loading: false,
      curClassifys: [],
      syncModeObj: {
        NOW: "立即同步",
        MANUAL: "手动同步",
        TIMER: "定时同步"
      }
    };
  },
  computed: {
    isAdmin({ $currentUser }) {
      let isAdmin = $currentUser.isAsspAdmin();
      let isAsspSysAdmin = $currentUser.isAsspSysAdmin();
      let isAsspGroupAdmin = $currentUser.isAsspGroupAdmin();
      return isAdmin || isAsspSysAdmin || isAsspGroupAdmin;
    },
    isClassifyManager({ $currentUser }) {
      return $currentUser.isMarketClassifyManager();
    },
    isDjDataAdmin({ $currentUser }) {
      return $currentUser.isDjGroupAdmin();
    },
    isShowAddBtn() {
      return (
        !this.tableData.length ||
        !this.selectData.businessOnlineId ||
        !this.selectData.djType ||
        (["OP-CXFZ0"].indexOf(this.selectData.businessOnlineId) != -1 &&
          !this.selectData.flowKey)
      );
    }
  },
  watch: {
    "$route.path": function(newVal, oldVal) {
      if (newVal == "/djBPMSet") this.search();
    },
    "selectData.businessOnlineId": function(nval, old) {
      this.search(1);
    },
    "selectData.djType": function(nval, old) {
      this.search(1);
    }
  },
  created() {},
  methods: {
    hasPower() {
      if (!this.curClassifys || !this.curClassifys.length) {
        this.$message.warning("您没有此菜单的数据权限！");
      } else if (this.isAdmin || this.isClassifyManager) {
        return true;
      } else {
        if (this.selectData.djType) {
          return true;
        } else {
          this.$message.warning("未选择点将类型!");
        }
      }
      return false;
    },
    search(resetPage) {
      if (!this.hasPower()) return;
      if (resetPage) this.pagination.page = 1;
      this.fullscreenLoading = true;
      let queryFilter = { pageBean: this.pagination, querys: this.getQuerys() };
      this.$http
        .post("${portal}/assp/DjCostBpmConf/v1/listJson", queryFilter)
        .then(res => {
          if (res && res.data && res.data.data) {
            this.tableData = res.data.data.rows || [];
            this.pagination.page = res.data.data.page || 1;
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
      var querys = [];
      let queryKeys = ["business_line_id", "dj_type", "flow_def_key"],
        queryVals = [
          this.selectData.businessOnlineId,
          this.selectData.djType,
          this.selectData.flowKey
        ];
      queryVals.forEach((value, i) => {
        if (value || value === 0)
          querys.push({
            property: queryKeys[i],
            value: value,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          });
      });
      if (this.queryStr) {
        let searchList = [
          "inst_id_",
          "bpm_pro_inst_subject_",
          "ORG_NAME_",
          "ORG_ID_"
        ];
        searchList.forEach(item => {
          querys.push({
            property: item,
            value: this.queryStr,
            group: "searchKey",
            operation: "LIKE",
            relation: "OR"
          });
        });
      }
      return querys;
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
    instDetail(row, type) {
      if (row) {
        this.$router.push({
          path: "/djBPMSetEdit/" + row.id + (type ? "/" + type : ""),
          query: {
            businessOnlineId: row.businessLineId,
            djType: row.djType,
            flowKey: row.flowDefKey
          }
        });
      } else {
        if (!this.hasPower()) return;
        this.$router.push({
          path: "/djBPMSetEdit",
          query: this.selectData
        });
      }
    },
    updateClassify(data) {
      this.curClassifys = data;
      this.isAdmin && this.search(1);
    },
    exportExcel() {
      if (!this.hasPower()) return;
      const loading = this.$loading({
        lock: true,
        text: "正在导出点将财务配置",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      let params = {
        exportFileName: this.exportFileName(),
        querys: this.getQuerys(),
        exportSheets: this.getExportSheets()
      };
      this.$http
        .post("${bpmRunTime}/assp/DjCostBpmConf/v1/export", params, "blob")
        .then(res => {
          downloadFile(res.data, `${params.exportFileName}.xlsx`);
        })
        .finally(() => {
          loading.close();
        });
    },
    exportFileName() {
      const relation = this.$refs.djRelation.getSelectData();
      let exportFileName = "";
      if (relation.businessLine) exportFileName = relation.businessLine;
      if (relation.djTypeName) exportFileName += relation.djTypeName;
      return exportFileName ? exportFileName + "财务配置" : "点将财务配置";
    },
    getExportSheets() {
      return [
        {
          sheetName: "点将财务配置",
          headers: [
            {
              headerName: "所属事业部",
              field: "businessLine"
            },
            {
              headerName: "所属流程",
              field: "flowDefName"
            },
            {
              headerName: "单据类型",
              field: "flowDefName",
              value: "费用类"
            },
            {
              headerName: "点将类型",
              field: "djTypeName"
            },
            {
              headerName: "费用物料名称",
              field: "materialName"
            },
            {
              headerName: "是否当年承担",
              field: "specialBear",
              format: {
                type: "DICT",
                enumFormat: [
                  {
                    value: "否",
                    key: 0
                  },
                  {
                    value: "是",
                    key: 1
                  }
                ]
              }
            },
            {
              headerName: "经办人",
              field: "applyPersonName"
            },
            {
              headerName: "发生变更财务通知人",
              field: "financialAuditName"
            },
            {
              headerName: "收益部门组织",
              field: "benefitOrgName"
            },
            {
              headerName: "收益部门",
              field: "benefitDeptName"
            },
            {
              headerName: "生成结算单节点",
              field: "syncTaskNodeName"
            },
            {
              headerName: "最后更新人",
              field: "lastUpdator"
            },
            {
              headerName: "更新时间",
              field: "lastUpdateDt",
              format: {
                type: "TIME",
                timeFormat: "yyyy-MM-dd HH:mm:ss"
              }
            },
            {
              headerName: "创建人",
              field: "creator"
            },
            {
              headerName: "创建时间",
              field: "createDt",
              format: {
                type: "TIME",
                timeFormat: "yyyy-MM-dd HH:mm:ss"
              }
            }
          ]
        }
      ];
    }
  },
  filters: {}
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
