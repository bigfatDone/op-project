<template>
  <div>
    <el-container style="margin: 0 auto;">
      <el-header ref="searchPanel" height="60px;">
        <el-form
          class="search-panel"
          :inline="true"
          label-position="right"
          size="small"
        >
          <el-form-item label="所属事业部">
            <ht-select
              v-model="businessLineId"
              :permission="
                !isSuperAdmin && marketClassify.length < 2 ? 'r' : 'w'
              "
              :options="marketClassify"
              @change="clickClassify"
              :props="{ key: 'businessLineId', value: 'businessLine' }"
              placeholder="全部"
              :filterable="true"
              :clearable="isSuperAdmin || isDjDataAdmin"
            />
          </el-form-item>
          <el-form-item label="点将类型">
            <ht-select
              v-model="djType"
              style="width:150px;"
              :permission="
                isDepartmentAdmin &&
                marketClassify.length < 2 &&
                djTypeSelect.length < 2
                  ? 'r'
                  : 'w'
              "
              :options="djTypeSelect"
              :props="{ key: 'djType', value: 'djTypeName' }"
              :filterable="true"
              placeholder="全部"
              :clearable="!isDepartmentAdmin"
            />
          </el-form-item>
          <el-form-item>
            <el-input
              size="small"
              clearable
              placeholder="请输入流程描述来搜索"
              prefix-icon="el-icon-search"
              v-model="desc"
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              size="small"
              icon="el-icon-search"
              style="margin-left:0"
              @click="search(true)"
              >搜索
            </el-button>
          </el-form-item>
        </el-form>
      </el-header>
      <el-main>
        <el-table
          v-el-height-adaptive-table="{ bottomOffset: 100 }"
          :data="data"
          ref="table"
          border
          v-loading.fullscreen.lock="loading"
          style="width: 100%"
          height="400"
        >
          <el-table-column
            type="index"
            width="50"
            align="center"
            label="序号"
          />
          <el-table-column prop="businessOnline" label="所属事业部" />
          <el-table-column prop="djType" label="点将类型">
            <template v-slot="{ row }">
              <span>{{ row.djType | transDjType }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="desc" label="流程描述" />
          <el-table-column prop="lastUpdator" label="最后修改人" />
          <el-table-column label="最后修改时间">
            <template v-slot="{ row }">
              <div class="cell" v-if="row.updateTime">
                {{ row.updateTime | dataFormat("YYYY-MM-DD HH:mm:ss") }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="version" label="版本号" />
          <el-table-column width="180" label="操作" fixed="right">
            <template v-slot="{ row }">
              <el-button
                v-if="hasPermission('flowNodeConfigEdit')"
                type="text"
                @click="handleEdit(row.defId)"
                >编辑
              </el-button>
              <el-button type="text" @click="handleOperate(row.defId)"
                >操作记录
              </el-button>
            </template>
          </el-table-column>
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
    <el-dialog
      title="操作记录"
      :visible.sync="queryLogDialog"
      appendToBody
      close-on-click-modal
    >
      <el-table :data="queryLogTableData.list" border>
        <el-table-column
          v-for="(item, index) in queryLogTableKeyList"
          :fixed="item.fixed"
          :key="index"
          :type="item.type"
          :prop="item.prop"
          :label="item.label"
          :width="item.width"
        >
          <template slot-scope="scope">
            <div v-if="item.type === 'index'">{{ scope.$index + 1 }}</div>
            <div v-else-if="item.type === 'time'">
              {{ scope.row[item.prop] | dateformat("yyyy-MM-dd HH:mm:ss") }}
            </div>
            <div v-else-if="item.type === 'oparate'">
              <el-button
                v-if="hasPermission('flowNodeConfigDiff')"
                type="text"
                @click="handleDiff(scope.row, scope.$index)"
                >查看</el-button
              >
            </div>
            <div v-else>{{ scope.row[item.prop] }}</div>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        class="tablePagination"
        @size-change="queryLogTabSizeChange"
        @current-change="queryLogTabCurrentChange"
        :current-page="queryLogParams.pageBean.page"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size="queryLogParams.pageBean.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="queryLogTableData.total"
      >
      </el-pagination>
    </el-dialog>
  </div>
</template>

<script>
import req from "@/request.js";
import CurrentUser from "@/currentUser.js";
import { saveAs } from "file-saver";
import { export_json_to_excel } from "@/excel/Export2Excel.js";
import deepmerge from "deepmerge";
import moment from "moment";
import Permission from "@/mixins/permission.js";
import DiffFormConfigJSON from "@/components/diff/DiffFormConfigJSON/index.js";
import { updateConfigJSON } from "@/components/diff/UpdateConfigJSON/update.js";

let that;
export default {
  name: "djsInfoList",
  mixins: [Permission],
  data() {
    return {
      isSuperAdmin: false,
      isClassifyManager: false,
      isDepartmentAdmin: false,
      isDjDataAdmin: false,
      data: [],
      businessLineIdPermission: "w",
      pointWillTypePermission: "w",
      loading: false,
      businessLineId: "",
      departmentId: "",
      djType: "",
      desc: "",
      marketClassify: [],
      djsList: [], // 列表格式化
      djTypeSelect: [], // 筛选条件
      dicDjTypeList: [], // 原始值
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      multipleSelection: [],
      queryLogDialog: false,
      queryLogTableKeyList: [
        { prop: "index", label: "序号", type: "index", width: 50 },
        { prop: "creator", label: "操作人" },
        { prop: "createDt", label: "操作时间", type: "time" },
        { prop: "oparate", label: "操作对比", type: "oparate" }
      ],
      queryLogTableData: {
        list: [],
        total: 0
      },
      queryLogParams: {
        pageBean: {
          page: 1,
          pageSize: 10
        },
        querys: [
          {
            group: "main",
            operation: "EQUAL",
            relation: "AND",
            property: "flowDefId",
            value: ""
          }
        ]
      }
    };
  },
  filters: {
    transDjType(val) {
      if (that.dicDjTypeList && that.dicDjTypeList.length) {
        for (let i = 0; i < that.dicDjTypeList.length; i++) {
          if (that.dicDjTypeList[i].key == val)
            return that.dicDjTypeList[i].name;
        }
      }
      return "";
    }
  },
  created() {
    that = this;
    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      this.dicDjTypeList = res["djlx"];
    });
    this.djsList = [];
    this.isSuperAdmin =
      this.$currentUser.isAsspAdmin() ||
      this.$currentUser.isAsspGroupAdmin() ||
      this.$currentUser.isAsspSysAdmin();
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
      .dispatch("ucenterDic/myClassifyAndDjType", [0, 1])
      .then(resp => {
        this.marketClassify = resp;
        this.$store.dispatch("ucenterDic/getAllDjType").then(resp => {
          this.djsList = resp;
          if (this.isSuperAdmin || this.isDjDataAdmin) {
            this.search(true);
          } else if (this.isClassifyManager || this.isDepartmentAdmin) {
            if (this.marketClassify[0]) {
              this.businessLineId = this.marketClassify[0].businessLineId;
              this.djTypeSelect = this.marketClassify[0].djTypeList;
            }
            if (this.isDepartmentAdmin) {
              if (this.djTypeSelect[0]) {
                this.djType = this.djTypeSelect[0].djType;
              }
            }
            this.search(true);
          }
        });
      });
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
        if (this.businessLineId) {
          return true;
        } else {
          this.$message.warning("未选择所属事业部!");
          return false;
        }
      } else if (this.isDepartmentAdmin) {
        if (this.djType) {
          return true;
        } else {
          this.$message.warning("未选择点将类型!");
          return false;
        }
      } else if (this.isDjDataAdmin) {
        return true;
      }
      return false;
    },
    clickClassify(businessLineId) {
      for (let i = 0; i < this.marketClassify.length; i++) {
        if (businessLineId == this.marketClassify[i]["businessLineId"]) {
          this.djTypeSelect = this.marketClassify[i]["djTypeList"] || [];
          if (this.isDepartmentAdmin) {
            if (this.djTypeSelect[0]) {
              this.djType = this.djTypeSelect[0].djType;
              return;
            }
          }
          this.djType = "";
          return;
        }
      }
      this.djType = "";
      this.djTypeSelect = [];
    },
    handleEdit(id) {
      const iframeUrl = `${window.domainName}/asspFlowDesign?bpmId=${id}`;
      this.$router.push("/iframe/" + encodeURIComponent(iframeUrl));
    },
    handleOperate(id) {
      this.queryLogParams.pageBean.page = 1;
      this.queryLogParams.querys[0].value = id;
      this.queryLogDialog = true;
      this.getQueryLogList();
    },
    getQueryLogList() {
      const loading = this.$loading({
        lock: true,
        text: "加载中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      this.$http
        .post("${portal}/assp/userConfLog/v1/listJson", this.queryLogParams)
        .then(result => {
          const res = result.data;
          if (res.status) {
            const data = res.data.rows;
            this.queryLogTableData.list = data;
            this.queryLogTableData.total = res.data.total || 0;
          } else {
            this.queryLogTableData.list = [];
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    queryLogTabSizeChange(val) {
      this.queryLogParams.pageBean.page = 1;
      this.queryLogParams.pageBean.pageSize = val;
      this.getQueryLogList();
    },
    queryLogTabCurrentChange(val) {
      this.queryLogParams.pageBean.page = val;
      this.getQueryLogList();
    },
    dataFix(row) {
      row.flowDefJson = JSON.parse(row.flowDefJson);
      row.rightsJson = JSON.parse(row.rightsJson);
      for (let key in row.rightsJson) {
        row.rightsJson[key] = JSON.parse(row.rightsJson[key]);
      }
      row.createDt = moment(row.createDt).format("YYYY-MM-DD HH:mm:ss");
      return row;
    },
    handleDiff(row, index) {
      const deepmergeRow = deepmerge({}, row, {
        clone: true
      });
      let currentRow = this.dataFix(deepmergeRow);
      let currentObj = { list: currentRow };
      let currentNode = {
        auditorName: currentRow.creator,
        completeTime: currentRow.createDt
      };
      let jsonObj = { list: {} };
      let jsonNode = {};
      if (index + 1 < this.queryLogTableData.list.length) {
        const deepmergeJsonRow = deepmerge(
          {},
          this.queryLogTableData.list[index + 1],
          {
            clone: true
          }
        );
        let jsonRow = this.dataFix(deepmergeJsonRow);
        jsonObj = { list: jsonRow };
        jsonNode.auditorName = deepmergeJsonRow.creator;
        jsonNode.completeTime = deepmergeJsonRow.createDt;
      }
      const jsonStr = JSON.stringify(jsonObj, null, 4);
      const orginalStr = JSON.stringify(currentObj, null, 4);
      const { list, newConfig } = updateConfigJSON(
        currentObj.list,
        jsonObj.list
      );
      jsonObj.list = list;
      DiffFormConfigJSON({
        original: orginalStr,
        modified: jsonStr,
        originalNode: currentNode,
        modifiedNode: jsonNode
      });
    },
    handleSizeChange: function(size) {
      //每页下拉显示数据
      this.pagination.pageSize = size;
      this.search();
    },
    handleCurrentChange: function(currentPage) {
      //点击第几页
      this.pagination.page = currentPage;
      this.search();
    },
    getQuerys() {
      let querys = [
        {
          group: "main",
          operation: "NOTNULL",
          property: "businessOnlineId",
          relation: "AND"
        },
        {
          group: "main",
          operation: "NOTNULL",
          property: "typeName",
          relation: "AND"
        }
      ];
      if (this.desc) {
        querys.push({
          property: "desc",
          value: this.desc,
          group: "main",
          operation: "LIKE",
          relation: "AND"
        });
      }
      if (this.businessLineId) {
        querys.push({
          property: "businessOnlineId",
          value: this.businessLineId,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.djType) {
        querys.push({
          property: "djType",
          value: this.djType,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      return querys;
    },
    search(resetPage) {
      if (!this.hasPower()) {
        this.loading = false;
        return;
      }
      if (resetPage) {
        this.pagination = { page: 1, pageSize: 20, total: 0 };
      }
      let pageBean = {
        pageBean: this.pagination
      };
      pageBean.querys = this.getQuerys();
      this.loading = true;
      req
        .post("${portal}/flow/def/v1/listJson2", pageBean)
        .then(response => {
          const allData = response.data.rows || [];
          this.data = allData;
          this.pagination = {
            page: response.data.page,
            pageSize: response.data.pageSize,
            total: response.data.total
          };
        })
        .finally(() => {
          this.loading = false;
        });
    }
  }
};
</script>

<style scoped></style>
