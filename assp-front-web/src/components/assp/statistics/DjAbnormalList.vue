<template>
  <el-container>
    <el-container style="border-left: 1px solid #e7eaec">
      <el-main>
        <el-form
          class="search-panel"
          :inline="true"
          label-position="right"
          size="small"
        >
          <el-form-item label="所属事业部">
            <ht-select
              v-model="businessOnlineId"
              :permission="
                !isSuperAdmin && marketClassify.length < 2 ? 'r' : 'w'
              "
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
              :permission="
                isDepartmentAdmin &&
                marketClassify.length < 2 &&
                djsTypeSelect.length < 2
                  ? 'r'
                  : 'w'
              "
              :options="djsTypeSelect"
              :props="{ key: 'djType', value: 'djTypeName' }"
              :filterable="true"
              placeholder="全部"
              :clearable="!isDepartmentAdmin"
            />
          </el-form-item>
          <el-form-item label="操作类型">
            <el-select
              style="width: 150px"
              placeholder="全部"
              v-model="currentStatus"
              clearable
            >
              <el-option
                v-for="(item, index) in statusArray"
                :key="index"
                :label="item.text"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="操作时间">
            <el-date-picker
              v-model="djDateStr"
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
              style="width: 380px"
              clearable
              placeholder="请输入流程编号/标题/点将师等关键词进行查询"
              prefix-icon="el-icon-search"
              v-model="queryStr"
            ></el-input>
            <el-button
              style="margin-left: 20px"
              size="small"
              type="primary"
              @click="search(true)"
              >搜索
            </el-button>
            <el-button
              v-if="hasPermission(`${$route.name}Export`)"
              style="margin-left: 20px"
              icon="el-icon-right"
              size="small"
              type="primary"
              @click="exportExcel"
              >导出
            </el-button>
          </el-form-item>
        </el-form>
        <el-table
          :data="rows"
          stripe
          v-el-height-adaptive-table="{ bottomOffset: 100 }"
          height="400"
          border
          v-loading.fullscreen.lock="fullscreenLoading"
        >
          <af-table-column
            type="index"
            sortable
            width="50"
            align="center"
            label="序号"
          ></af-table-column>
          <af-table-column
            prop="instTitle"
            label="标题"
            align="center"
            min-width="260"
          >
            <template slot-scope="scope">
              <el-link @click="handleRowClick(scope.row)" type="primary"
                >{{ scope.row.instTitle }}
              </el-link>
            </template>
          </af-table-column>
          <af-table-column
            prop="instId"
            label="流程编号"
            align="center"
            width="160"
          />
          <af-table-column prop="djsName" label="点将师" align="center" />
          <af-table-column prop="operationType" label="操作类型" align="center">
            <template v-slot="{ row }">
              <div>
                {{ computedStatus(row.operationType) }}
              </div>
            </template>
          </af-table-column>
          <af-table-column
            prop="remark"
            label="原因"
            align="center"
            width="200"
            show-overflow-tooltip
          />
          <af-table-column prop="attachment" label="请示文件" align="center">
            <template slot-scope="scope">
              <el-link @click="openAttachment(scope.row)" type="primary"
                >{{ scope.row.attachment ? "查看文件" : "" }}
              </el-link>
            </template>
          </af-table-column>
          <af-table-column
            label="点将申请时间"
            align="center"
            prop="timeOfApplication"
            width="160"
          />
          <af-table-column
            label="操作时间"
            align="center"
            prop="createDt"
            width="160"
          />
          <af-table-column prop="creator" label="操作人" align="center" />
          <af-table-column
            prop="businessOnline"
            label="所属事业部"
            align="center"
          />
          <af-table-column prop="djType" label="点将类型" align="center">
            <template v-slot="{ row }">
              {{ djsTypeArray[row.djType] }}
            </template>
          </af-table-column>
          <af-table-column prop="orgNo" label="商场组织编码" align="center" />
          <af-table-column prop="orgName" label="商场名称" align="center" />
        </el-table>
        <el-footer height="45px">
          <el-row type="flex" justify="end">
            <el-pagination
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
              :current-page="pagination.page"
              :page-sizes="[10, 20, 30, 40]"
              :page-size="pagination.pageSize"
              layout="total, sizes, prev, pager, next, jumper"
              :total="pagination.total"
            >
            </el-pagination>
          </el-row>
        </el-footer>
      </el-main>
    </el-container>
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
</template>

<script>
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import Permission from "@/mixins/permission.js";
import moment from "moment"; //日期格式化插件
export default {
  name: "myDjTask",
  mixins: [Permission],
  components: {
    HtSelectDic
  },
  data() {
    var startDate = [
      moment(new Date().getTime() - 180 * 24 * 60 * 60 * 1000).format(
        "YYYY-MM-DD"
      ),
      moment(new Date().getTime()).format("YYYY-MM-DD")
    ];
    return {
      dialogVisible: false,
      attachments: null,
      isSuperAdmin: false,
      isClassifyManager: false,
      isDepartmentAdmin: false,
      isDjDataAdmin: false,
      exportList: [],
      activeName: "pending",
      queryStr: "",
      currentStatus: "",
      djDateStr: startDate,
      businessOnlineId: null,
      businessOnlineIdPermission: "w",
      pointWillTypePermission: "w",
      pointWillType: null,
      querys: [],
      fullscreenLoading: true,
      rows: [],
      djsTypeArray: {},
      exportDjTypes: [],
      djsTypeSelect: [],
      marketClassify: [], // 用户名下有权限的营销线,包括职能部门营销线标识
      statusArray: [
        { text: "撤销", value: "revoker", type: "warning" },
        { text: "终止", value: "manual_end", type: "info" },
        { text: "修改数据", value: "update", type: "info" },
        { text: "删除", value: "delete", type: "danger" }
      ],
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      allorgBelongClassifyList: [],
      classifyIds: [],
      divisionList: [] //职能事业部
    };
  },
  mounted() {
    this.loadComplete();
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {});
  },
  beforeRouteUpdate(to, from, next) {
    // 在当前路由改变，但是该组件被复用时调用
    // 举例来说，对于一个带有动态参数的路径 /foo/:id，在 /foo/1 和 /foo/2 之间跳转的时候，
    // 由于会渲染同样的 Foo 组件，因此组件实例会被复用。而这个钩子就会在这个情况下被调用。
    // 可以访问组件实例 `this`
    next();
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
    loadComplete() {
      this.isSuperAdmin =
        this.$currentUser.isAsspAdmin() ||
        this.$currentUser.isAsspGroupAdmin() ||
        this.$currentUser.isAsspSysAdmin();
      if (!this.isSuperAdmin)
        this.isDepartmentAdmin = this.$currentUser.isDepartmentAdmin();
      if (!this.isSuperAdmin && !this.isDepartmentAdmin)
        this.isClassifyManager = this.$currentUser.isMarketClassifyManager();
      if (
        !this.isSuperAdmin &&
        !this.isClassifyManager &&
        !this.isDepartmentAdmin
      )
        this.isDjDataAdmin = this.$currentUser.isDjGroupAdmin();
      this.$store
        .dispatch("ucenterDic/myClassifyAndDjType", [
          1,
          this.$route.name == "syxdjQuery"
        ])
        .then(resp => {
          this.marketClassify = resp;
          this.$store.dispatch("ucenterDic/getAllDjType").then(resp => {
            this.djsTypeArray = resp;
            if (this.isSuperAdmin || this.isDjDataAdmin) {
              this.search(true);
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
                  .then(resp => {
                    resp.forEach(cur => {
                      if (cur.type === "business_division") {
                        this.divisionList.push(cur.belongMarketClassify);
                      }
                    });
                    this.search(true);
                  });
                return;
              }
              this.search(true);
            } else {
              this.fullscreenLoading = false;
              this.$message.warning("您没有此菜单的数据权限！");
            }
          });
        });
    },
    handleRowClick(row) {
      this.$router.push("/inst/" + row.instId + "/request");
    },
    getQuerys() {
      let querys = [];
      if (this.queryStr) {
        const propertyList = ["inst_id", "inst_title", "DJS_NAME_"];
        propertyList.forEach(item => {
          querys.push({
            property: item,
            value: this.queryStr,
            group: "searchKey",
            relation: "OR",
            operation: "LIKE"
          });
        });
      }
      const dataList = {
        BUSINESS_ONLINE_ID_: this.businessOnlineId,
        djs_type_: this.pointWillType,
        operation_type: this.currentStatus
      };
      for (let key in dataList) {
        if (dataList[key]) {
          querys.push({
            property: key,
            value: dataList[key],
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          });
        }
      }
      if (this.djDateStr && this.djDateStr.length == 2) {
        querys.push({
          property: "e.create_dt",
          value: this.djDateStr,
          operation: "BETWEEN",
          group: "mian",
          relation: "AND"
        });
      }
      return querys;
    },
    // 查询
    search(resetPage) {
      if (!this.hasPower()) return;
      if (resetPage) this.pagination.page = 1;
      this.fullscreenLoading = true;
      let queryFilter = { pageBean: this.pagination, querys: this.getQuerys() };
      this.$http
        .post("${portal}/assp/djProcessException/v1/listJson", queryFilter)
        .then(res => {
          if (res && res.data && res.data.data) {
            const backData = res.data.data;
            this.rows = backData.rows;
            this.pagination.page = backData.page;
            this.pagination.pageSize = backData.pageSize;
            this.pagination.total = backData.total;
          }
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    exportExcel() {
      if (!this.hasPower()) return;
      if (!this.checkExportTime()) return;
      const loading = this.$loading({
        lock: true,
        text: "正在导出报表请稍后",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      this.$http
        .post(
          "${portal}/assp/djProcessException/v1/export",
          this.exportQuery(),
          "blob"
        )
        .then(res => {
          if (res.status === 200) {
            if (window.navigator.msSaveBlob) {
              window.navigator.msSaveBlob(
                res.data,
                "点将异常查询导出列表.xlsx"
              );
            } else {
              const eleLink = document.createElement("a");
              eleLink.download = "点将异常查询导出列表.xlsx";
              eleLink.style.display = "none";
              eleLink.href = URL.createObjectURL(res.data);
              document.body.appendChild(eleLink);
              eleLink.click();
              document.body.removeChild(eleLink);
            }
          }
        })
        .catch(error => {
          console.error(error);
        })
        .finally(() => {
          loading.close();
        });
    },
    checkExportTime() {
      let applyData = this.djDateStr;
      if (!applyData || !applyData.length) {
        this.$message.warning("导出数据的操作时间周期不可超出180天");
        return false;
      }
      let start = new Date(applyData[0]);
      let end = new Date(applyData[1]);
      if (end - start > 180 * 24 * 60 * 60 * 1000) {
        this.$message.warning("导出数据的操作时间周期不可超出180天");
        return false;
      }
      return true;
    },
    exportQuery() {
      if (!this.exportDjTypes || !this.exportDjTypes.length) {
        for (let key in this.djsTypeArray) {
          this.exportDjTypes.push({
            key: key,
            value: this.djsTypeArray[key]
          });
        }
      }
      const djTypeEnumFormat = this.exportDjTypes;
      return {
        exportFileName: "点将异常列表",
        exportSheets: [
          {
            sheetName: "点将异常列表",
            headers: [
              {
                headerName: "标题",
                field: "instTitle"
              },
              {
                headerName: "流程编号",
                field: "instId"
              },
              {
                headerName: "点将师",
                field: "djsName"
              },
              {
                headerName: "操作类型",
                field: "operationType",
                format: {
                  type: "DICT",
                  enumFormat: this.statusArray.map(item => {
                    return { key: item.value, value: item.text };
                  })
                }
              },
              {
                headerName: "原因",
                field: "remark"
              },
              {
                headerName: "请示文件",
                field: "attachment",
                format: {
                  type: "ATTA",
                  fieldPath: "fullPath"
                }
              },
              {
                headerName: "点将申请时间",
                field: "timeOfApplication",
                format: {
                  type: "TIME",
                  timeFormat: "yyyy-MM-dd HH:mm:ss"
                }
              },
              {
                headerName: "操作时间",
                field: "createDt",
                format: {
                  type: "TIME",
                  timeFormat: "yyyy-MM-dd HH:mm:ss"
                }
              },
              {
                headerName: "操作人",
                field: "creator"
              },
              {
                headerName: "所属事业部",
                field: "businessOnline"
              },
              {
                headerName: "点将类型",
                field: "djType",
                format: {
                  type: "DICT",
                  enumFormat: djTypeEnumFormat
                }
              },
              {
                headerName: "商场组织编码",
                field: "orgNo"
              },
              {
                headerName: "商场名称",
                field: "orgName"
              }
            ]
          }
        ],
        querys: this.getQuerys()
      };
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
    openAttachment(row) {
      this.attachments = JSON.parse(row.attachment);
      console.log(this.attachments);
      this.dialogVisible = true;
    }
  }
};
</script>

<style lang="stylus" scoped>
.el-table >>> th.todo-header-row {
  background-color: #fafafa;
  font-size: 13px;
}

.el-table >>> tr.todo-row {
  font-size: 13px;
  color: #000;
}

.no-show-delete >>> .op-upload .delete {
  display: none;
}

.search-panel .el-form-item--mini.el-form-item, .search-panel .el-form-item--small.el-form-item {
  margin-bottom: 10px;
}
</style>
