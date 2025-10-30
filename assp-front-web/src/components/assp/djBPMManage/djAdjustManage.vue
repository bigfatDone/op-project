<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container style="margin: 0 auto">
      <el-header height="80px;">
        <div>
          <el-form inline label-position="right" size="mini">
            <EipDjRelatSelector
              :isBPM="!isDjDataAdmin"
              v-model="selectData"
              :getDataType="[1]"
              isShowFlow
              :defaultShow="isAdmin ? 0 : isClassifyManager ? 1 : 3"
              :updateClassify="updateClassify"
              ref="djRelation"
            ></EipDjRelatSelector>
            <el-form-item label="申请日期">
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
            <el-form-item label="结束日期">
              <el-date-picker
                v-model="endDate"
                type="daterange"
                range-separator="至"
                value-format="yyyy-MM-dd"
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
                placeholder="输入商场组织编码/商场名称/点将师"
                prefix-icon="el-icon-search"
                v-model="queryStr"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-input
                size="small"
                style="width: 400px"
                clearable
                placeholder="输入流程编号/对应点将单号"
                prefix-icon="el-icon-search"
                v-model="queryInstId"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-button icon="el-icon-search" @click="search(1)" type="primary"
                >搜索
              </el-button>
            </el-form-item>
            <el-form-item>
              <el-button
                v-if="hasPermission('djAdjustManageExport')"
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
          <af-table-column prop="instSubject" label="标题" align="center">
            <template slot-scope="scope">
              <el-link @click="handleRowClick(scope.row)" type="primary"
                >{{ scope.row.instSubject }}
              </el-link>
            </template>
          </af-table-column>
          <af-table-column prop="instId" label="流程编号" align="center" />
          <af-table-column
            prop="belongClassifyName"
            label="所属事业部"
            align="center"
          />
          <af-table-column prop="djTypeName" label="点将类型" align="center" />
          <af-table-column
            prop="adjustType"
            label="调整单类型"
            align="center"
          />
          <af-table-column
            prop="attachmentInfo"
            label="申请附件"
            align="center"
          >
            <template slot-scope="scope">
              <el-link @click="openAttachment(scope.row)" type="primary"
                >{{ scope.row.attachmentInfo ? "查看文件" : "" }}
              </el-link>
            </template>
          </af-table-column>
          <af-table-column label="金额合计" align="center">
            <template v-slot="{ row }">
              <span
                v-if="row.totalAmount && row.totalAmount < 0"
                :style="{ color: '#D9001B' }"
                >{{ row.totalAmount }}</span
              >
              <span v-else>{{ row.totalAmount }}</span>
            </template>
          </af-table-column>
          <af-table-column prop="orgNo" label="商场组织编码" align="center" />
          <af-table-column prop="orgName" label="商场名称" align="center" />
          <af-table-column
            prop="orgBelongClassifyName"
            label="所属线别"
            align="center"
          />
          <af-table-column prop="djsName" label="点将师姓名" align="center" />
          <af-table-column
            prop="djsAccount"
            label="点将师工号"
            align="center"
          />
          <af-table-column label="点将时间" align="center">
            <template v-slot="{ row }">
              <span
                >{{ row.startTime | dataFormat("YYYY-MM-DD") }}-{{
                  row.endTime | dataFormat("YYYY-MM-DD")
                }}</span
              >
            </template>
          </af-table-column>
          <af-table-column
            prop="instStatus"
            label="状态"
            align="center"
            width="160"
          >
            <template v-slot="{ row }">
              <div>
                {{ computedStatus(row.instStatus) }}
              </div>
            </template>
          </af-table-column>
          <af-table-column
            prop="qualifiedNames"
            label="当前处理人"
            align="center"
          />
          <af-table-column prop="taskName" label="当前节点" align="center" />
          <af-table-column
            prop="applicantName"
            label="申请人姓名"
            align="center"
          />
          <af-table-column
            prop="applicantNo"
            label="申请人工号"
            align="center"
          />
          <af-table-column
            prop="applicantMobile"
            label="申请人电话"
            align="center"
          />
          <af-table-column
            prop="applicantDept"
            label="申请人部门"
            align="center"
          />
          <af-table-column
            prop="procInstId"
            label="对应点将单号"
            align="center"
          />
          <af-table-column label="申请日期" align="center">
            <template v-slot="{ row }">
              <span>{{ row.instCreateTime | dataFormat("YYYY-MM-DD") }}</span>
            </template>
          </af-table-column>
          <af-table-column label="结束日期" align="center">
            <template v-slot="{ row }">
              <span>{{ row.instEndTime | dataFormat("YYYY-MM-DD") }}</span>
            </template>
          </af-table-column>
          <af-table-column
            label="操作"
            fixed="right"
            width="200px"
            align="center"
          >
            <template v-slot="{ row }">
              <el-button
                v-if="row.isCurrentQualified"
                type="success"
                @click="handleTask(row)"
                size="small"
                icon="el-icon-thumb"
                plain
                >处理
              </el-button>
              <el-button
                type="success"
                size="small"
                plain
                @click="openAdjustDetail(row)"
                >财务明细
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
      <el-dialog title="文件查看" :visible.sync="dialogVisible" width="60%">
        <div class="no-show-delete">
          <op-file-upload
            v-model="attachments"
            :props="{ name: 'name1', src: 'url1' }"
            :isDelete="false"
            business-type="Public"
            :isUpload="false"
          ></op-file-upload>
        </div>
      </el-dialog>
    </el-container>
  </div>
</template>

<script>
import req from "@/request.js";
import EipDjRelatSelector from "@/components/eipControl/EipDjRelatSelector.vue";
import { downloadFile } from "@/helper/tool";
import moment from "moment";
import Permission from "@/mixins/permission.js";
import { export_json_to_excel } from "@/excel/Export2Excel.js";
import djBpm from "@/api/djBpm.js";

export default {
  name: "DjServiceCountList",
  mixins: [Permission],
  components: {
    EipDjRelatSelector
  },
  data() {
    var applyDate = [
      moment(new Date().getTime() - 180 * 24 * 60 * 60 * 1000).format(
        "YYYY-MM-DD"
      ),
      moment(new Date().getTime()).format("YYYY-MM-DD")
    ];
    let queryInstId = "";
    if (this.$route.params && this.$route.params.procInstId) {
      queryInstId = this.$route.params.procInstId;
      this.$route.params.procInstId = "";
    }
    return {
      userId: this.$currentUser.currentUser().userId,
      dialogVisible: false,
      attachments: null,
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
      applyDate: applyDate,
      endDate: "",
      stepState: null,
      queryStr: "",
      queryInstId: queryInstId,
      isDjsOnly: false,
      statusArray: [
        { text: "运行中", value: "running", type: "success" },
        { text: "驳回", value: ["back", "backToStart"], type: "danger" },
        // {
        //   text: "驳回到发起人",
        //   value: "backToStart",
        //   type: "danger"
        // },
        // { text: "撤销", value: "revoke", type: "warning" },
        { text: "撤销", value: "cancel", type: "warning" },
        // { text: "撤回到发起人", value: "revokeToStart", type: "warning" },
        {
          text: "终止",
          value: "manualend",
          type: "info"
        },
        {
          text: "结束",
          value: "end",
          type: "info"
        }
        // { text: "管理员结束", value: "adminmanualend", type: "info" }
      ]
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
    isLastDayOfMonth() {
      let date = new Date();
      let nextDate = new Date(date.getTime() + 24 * 3600000).getDate();
      return nextDate != 1;
    },
    isShowPage({ $route }) {
      return $route.path == "/djAdjustManage" ? true : false;
    }
  },
  watch: {
    "$route.path": function(newVal, oldVal) {
      if (newVal == "/djAdjustManage") this.search();
    },
    "$route.params.procInstId": function(newVal, oldVal) {
      if (this.isShowPage && newVal) {
        this.queryInstId = newVal;
        this.$route.params.procInstId = "";
        this.search(1);
      }
    },
    "selectData.businessOnlineId": function(nval, old) {
      this.search(1);
    },
    "selectData.djType": function(nval, old) {
      this.search(1);
    }
  },
  methods: {
    openAdjustDetail(row) {
      let businessCategory = "dealer_to_group"
      if (row.djType == "JTNBDJ") {
        businessCategory = "group_to_group"
      }
      this.$router.push({
        name: "djBPMAdjustOrder",
        params: { instId: row.instId, businessCategory: businessCategory, documentType: 2 }
      });
    },
    hasPower() {
      if (this.isDjsOnly) return true;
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
      djBpm
        .djBpmAdjustListJson(queryFilter)
        .then(res => {
          if (res && res.rows) {
            this.tableData = this.formatTableData(res.rows || []);
            this.pagination.page = res.page || 1;
            this.pagination.total = res.total || 0;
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
    formatTableData(tableData) {
      if (!tableData.length) return [];
      let userId = this.userId;
      tableData.forEach(item => {
        if (item.qualifiedIds) {
          try {
            item.qualifiedIds = item.qualifiedIds.replace(/id/g, '"id"');
            item.qualifiedIds = item.qualifiedIds.replace(/type/g, '"type"');
            item.qualifiedIds = item.qualifiedIds.replace(/name/g, '"name"');
            let qualifiedIds = JSON.parse(item.qualifiedIds);
            qualifiedIds.find(qual => {
              if (qual.id == userId) {
                item.isCurrentQualified = true;
                return true;
              }
            });
          } catch (error) {
            console.error("解析JSON字符串时出错:", error);
            return;
          }
        }
      });
      return tableData;
    },
    checkExportTime() {
      let isRightTime =
        this.handleCheckExportTime(this.applyDate) ||
        this.handleCheckExportTime(this.endDate);
      if (!isRightTime) {
        this.$message.warning("导出数据的申请时间或结束时间周期不可超出180天");
        return false;
      }
      return true;
    },
    handleCheckExportTime(applyData) {
      if (!applyData || !applyData.length) {
        return false;
      }
      let start = new Date(applyData[0]);
      let end = new Date(applyData[1]);
      if (end - start > 180 * 24 * 60 * 60 * 1000) {
        return false;
      }
      return true;
    },
    exportExcel() {
      if (!this.hasPower()) return;
      if (!this.checkExportTime()) return;
      const loading = this.$loading({
        lock: true,
        text: "正在导出点将调整单",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      let params = { querys: this.getQuerys() };
      djBpm
        .djBpmAdjustListJson(params)
        .then(res => {
          var exportList = res.rows || [];
          if (exportList.length > 0) {
            this.export2Excel(exportList);
          } else {
            this.$message.warning("该统计报表暂无数据,无法导出!");
          }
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
      return exportFileName + "点将调整单";
    },
    getExportSheets() {
      return [
        {
          field: "instSubject",
          headerName: "标题"
        },
        {
          field: "instId",
          headerName: "流程编号"
        },
        {
          field: "belongClassifyName",
          headerName: "所属事业部"
        },
        {
          field: "djTypeName",
          headerName: "点将类型"
        },
        {
          field: "adjustType",
          headerName: "调整单类型"
        },
        {
          field: "attachmentInfo",
          headerName: "申请附件",
          format: function(value, row) {
            if (!value) return "";
            const attachmentList = JSON.parse(value);
            if (attachmentList && attachmentList.length) {
              return attachmentList
                .map(item => {
                  if (item.response && item.response.value) {
                    let attachment = JSON.parse(item.response.value);
                    return req.getContext().oss + attachment.filePath;
                  }
                })
                .join(",");
            }
            return "";
          }
        },
        {
          headerName: "金额合计",
          field: "totalAmount"
        },
        {
          field: "orgNo",
          headerName: "商场组织编码"
        },
        {
          field: "orgName",
          headerName: "商场名称"
        },
        {
          field: "orgBelongClassifyName",
          headerName: "所属线别"
        },
        {
          field: "djsName",
          headerName: "点将师姓名"
        },
        {
          field: "djsAccount",
          headerName: "点将师工号"
        },
        {
          field: "startTime",
          headerName: "点将开始时间",
          formatType: "TIME"
        },
        {
          field: "endTime",
          headerName: "点将结束时间",
          formatType: "TIME"
        },
        {
          field: "instStatus",
          headerName: "状态",
          formatType: "FUNCTION"
        },
        {
          field: "qualifiedNames",
          headerName: "当前处理人"
        },
        {
          field: "taskName",
          headerName: "当前节点"
        },
        {
          field: "applicantName",
          headerName: "申请人姓名"
        },
        {
          field: "applicantNo",
          headerName: "申请人工号"
        },
        {
          field: "applicantMobile",
          headerName: "申请人电话"
        },
        {
          field: "applicantDept",
          headerName: "申请人部门"
        },
        {
          field: "procInstId",
          headerName: "对应点将单号"
        },
        {
          field: "instCreateTime",
          headerName: "申请日期",
          formatType: "TIME"
        },
        {
          field: "instEndTime",
          headerName: "结束日期",
          formatType: "TIME"
        }
      ];
    },
    export2Excel(exportList) {
      const tableHeadList = this.getExportSheets();
      const tHeader = tableHeadList.extractByKey("headerName");
      const data = this.formatJson(tableHeadList, exportList);
      export_json_to_excel(tHeader, data, this.exportFileName());
    },
    formatJson(filterVal, jsonData) {
      let that = this;
      return jsonData.map(v =>
        filterVal.map(j => {
          if (v[j.field.trim()] == null || v[j.field.trim()] == undefined)
            return "";
          if (j.formatType == "FUNCTION") {
            return that.computedStatus(v[j.field.trim()]);
          } else if (j.formatType == "TIME") {
            return moment(v[j.field.trim()]).format("YYYY-MM-DD HH:mm:ss");
          } else if (j.format) {
            return j.format(v[j.field.trim()], v);
          } else {
            return v[j.field.trim()];
          }
        })
      );
    },
    formateDate(date) {
      if (!date || !date.length) return null;
      return [date[0] + " 00:00:00", date[1] + " 23:59:59"];
    },
    getQuerys() {
      var querys = [];
      let queryKeys = [
          "business_Online_Id",
          "djs_Type",
          "inst.CREATE_TIME_",
          "inst.END_TIME_"
        ],
        operations = ["EQUAL", "EQUAL", "BETWEEN", "BETWEEN"],
        queryVals = [
          this.selectData.businessOnlineId,
          this.selectData.djType,
          this.formateDate(this.applyDate),
          this.formateDate(this.endDate)
        ];
      queryVals.forEach((value, i) => {
        if (value || value === 0)
          querys.push({
            property: queryKeys[i],
            value: value,
            group: "main",
            operation: operations[i],
            relation: "AND"
          });
      });
      if (this.queryInstId) {
        ["inst_Id", "proc_Inst_Id"].forEach(item => {
          querys.push({
            property: item,
            value: this.queryInstId,
            group: "instId",
            operation: "EQUAL",
            relation: "OR"
          });
        });
      }
      if (this.isDjsOnly) {
        querys.push({
          property: "djs_Id",
          value: this.userId,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.queryStr) {
        let searchList = ["org_Name", "org_No", "djs_Name", "djs_Account"];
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
    handleRowClick(row) {
      this.$router.push("/inst/" + row.instId + "/request");
    },
    handleTask(row) {
      if (row.isCurrentQualified)
        this.$router.push("/task/" + row.taskId + "/0?sourceFrom=mvue");
    },
    openAttachment(row) {
      const attachments = JSON.parse(row.attachmentInfo);
      if (attachments && attachments.length) {
        this.attachments = attachments.map(item => {
          if (item && item.response && item.response.value) {
            let file = JSON.parse(item.response.value);
            file.fullPath = req.getContext().oss + file.filePath;
            file.url = file.filePath;
            file.path = file.filePath;
            file.filename = file.fileName;
            return file;
          }
        });
      }
      this.dialogVisible = true;
    },
    computedStatus(status) {
      return this.statusArray.reduce((prev, cur) => {
        if (typeof cur.value === "string" && cur.value === status) {
          prev = cur.text;
        } else if (
          typeof cur.value === "object" &&
          cur.value.includes(status)
        ) {
          prev = cur.text;
        }
        return prev;
      }, "");
    },
    updateClassify(data) {
      this.curClassifys = data;
      if (!data || !data.length) {
        if (this.$currentUser.hasAuthority("pointWillDivision")) {
          this.isDjsOnly = true;
          this.search(1);
          return true;
        }
      }
      this.isAdmin && this.search(1);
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
