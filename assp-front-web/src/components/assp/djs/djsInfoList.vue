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
          <el-form-item label="点将师状态">
            <ht-select
              v-model="disStatus"
              style="width:80px;"
              :options="[
                { key: 1, value: '在职' },
                { key: 5, value: '离职' }
              ]"
              :filterable="true"
              placeholder="全部"
              clearable
            />
          </el-form-item>
          <el-form-item label="是否可点">
            <ht-select
              v-model="isCanStartFlow"
              style="width:80px;"
              :options="[
                { key: '1', value: '是' },
                { key: '0', value: '否' }
              ]"
              :filterable="true"
              placeholder="全部"
              clearable
            />
          </el-form-item>
          <el-form-item>
            <el-input
              size="small"
              clearable
              placeholder="请输入专员姓名或工号关键词"
              prefix-icon="el-icon-search"
              v-model="queryStr"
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
          <el-form-item
            v-if="
              !currentDjAuth ||
                (currentDjAuth.outsideDjsAdd != '1' &&
                  currentDjAuth.marketDjsManager != '1')
            "
          >
            <el-button
              v-if="hasPermission('pointGeneralManagementAdd')"
              type="primary"
              size="small"
              @click="showUCUserDialog"
              icon="el-icon-plus"
              >新增点将师
            </el-button>
          </el-form-item>
          <el-form-item v-else>
            <el-dropdown @command="handleCommand">
              <el-button type="primary" icon="el-icon-plus">
                新增点将师<i class="el-icon-arrow-down el-icon--right"></i>
              </el-button>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item command="inside"
                  >新增集团内部点将师</el-dropdown-item
                >
                <el-dropdown-item
                  command="outside"
                  v-if="currentDjAuth && currentDjAuth.outsideDjsAdd == '1'"
                  >新增集团外部点将师</el-dropdown-item
                >
                <el-dropdown-item
                  command="market"
                  v-if="currentDjAuth && currentDjAuth.marketDjsManager == '1'"
                  >新增终端商场点将师</el-dropdown-item
                >
              </el-dropdown-menu>
            </el-dropdown>
          </el-form-item>
          <el-form-item>
            <el-button
              v-if="hasPermission('pointGeneralManagementDown')"
              size="small"
              icon="el-icon-download"
              type="primary"
              @click="downloadExcel()"
              >下载模板
            </el-button>
            <el-button
              v-if="hasPermission('pointGeneralManagementImport')"
              type="primary"
              size="small"
              @click="importExcel()"
              icon="el-icon-back"
              >导入点将师
            </el-button>
            <input
              type="file"
              accept="xlsx/xls"
              name="file"
              v-show="false"
              ref="fileToUpload"
              @change="fileSelected"
            />
          </el-form-item>
          <el-form-item>
            <el-button
              v-if="hasPermission('pointGeneralManagementExport')"
              type="primary"
              size="small"
              @click="exportExcel()"
              icon="el-icon-right"
              >导出点将师
            </el-button>
            <el-button
              v-if="hasPermission('pointGeneralManagementDelete')"
              type="danger"
              icon="el-icon-delete"
              @click="deleteConfirm()"
              >删除</el-button
            >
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
          height="400"
          @selection-change="handleSelectionChange"
          :span-method="objectSpanMethod"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column
            prop="indexQty"
            width="50"
            align="center"
            label="序号"
          />
          <el-table-column width="100" prop="fullName" label="姓名">
            <template v-slot="{ row }">
              <el-link @click="operating(row.id)" type="primary">{{
                row.fullName
              }}</el-link>
            </template>
          </el-table-column>
          <el-table-column prop="sex" label="性别" width="80">
            <template v-slot="{ row }">
              <div class="cell" v-if="row.sex == 'MALE'">男</div>
              <div class="cell" v-if="row.sex == 'FEMALE'">女</div>
            </template>
          </el-table-column>
          <el-table-column prop="jobNumber" label="工号" width="100" />
          <el-table-column prop="status" label="点将师状态" width="100">
            <template v-slot="{ row }">{{
              row.status == 5 ? "离职" : "在职"
            }}</template>
          </el-table-column>
          <el-table-column label="事业部-点将类型" width="250">
            <template v-slot="{ row }">
              <div class="cell">
                <div
                  v-bind:key="index"
                  v-for="(item, index) in row.djsServiceInfoList"
                >
                  {{
                    allMarketClassify[item.businessLineId] ||
                      item.businessLineName
                  }}-{{ djsList[item.djType] }}
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="是否可点">
            <template v-slot="{ row }">
              <div class="cell">
                <div
                  v-bind:key="index"
                  v-for="(item, index) in row.djsServiceInfoList"
                >
                  {{ item.canStartFlow === "1" ? "是" : "否" }}
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="不可点原因" width="90">
            <template v-slot="{ row }">
              {{ setNotStartCause(row) }}
            </template>
          </el-table-column>
          <af-table-column label="所属部门">
            <template v-slot="{ row }">
              <div
                v-for="(item, index) in formatDeptName(row.deptName)"
                :key="index"
              >
                {{
                  item && item.indexOf("/") == -1
                    ? row.businessLineName + "/" + item
                    : item
                }}
              </div>
            </template>
          </af-table-column>
          <el-table-column width="300" label="操作" fixed="right">
            <template v-slot="{ row }">
              <el-button
                v-if="hasPermission('pointGeneralManagementEdit')"
                type="success"
                @click="operating(row.id)"
                size="small"
                icon="el-icon-edit"
                plain
                >编辑
              </el-button>
              <el-button
                v-if="hasPermission('pointGeneralManagementService')"
                type="success"
                @click="operating(row.id, 'service')"
                size="small"
                icon="el-icon-document"
                plain
                >服务内容
              </el-button>
              <el-popconfirm
                @confirm="deleteConfirm(row)"
                title="删除后不可恢复，请确认是否继续删除?"
                confirmButtonText="确认"
                cancelButtonText="取消"
              >
                <el-button
                  v-if="hasPermission('pointGeneralManagementDelete')"
                  style="margin-left: 10px;"
                  slot="reference"
                  type="primary"
                  size="small"
                  icon="el-icon-delete"
                  plain
                  >删除
                </el-button>
              </el-popconfirm>
              <!-- <el-button
                type="success"
                @click="synchronization(row.id)"
                size="small"
                icon="icon-wechat-fill"
                plain
                >同步UC
              </el-button> -->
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
    <UCPointWillDialog
      ref="UCPointWillDialog"
      :marketClassify="marketClassify"
      @onConfirm="onConfirm"
      single
      addDjs
    ></UCPointWillDialog>
    <outside-djs-dialog
      ref="OutsideDjsDialog"
      :djAuthorityList="djAuthorityList"
      :marketClassify="marketClassify"
      :defaultValue="{ businessLineId, djType }"
      @onOutsideDjsConfirm="onOutsideDjsConfirm"
      single
    ></outside-djs-dialog>
    <market-djs-dialog
      ref="MarketDjsDialog"
      :djAuthorityList="djAuthorityList"
      :marketClassify="marketClassify"
      :defaultValue="{ businessLineId, djType }"
      @onMarketDjsConfirm="onMarketDjsConfirm"
    ></market-djs-dialog>
  </div>
</template>

<script>
import req from "@/request.js";
import UCPointWillDialog from "@/components/dialog/UCPointWillDialog.vue";
import OutsideDjsDialog from "@/components/dialog/OutsideDjsDialog.vue";
import MarketDjsDialog from "@/components/dialog/MarketDjsDialog.vue";
import CurrentUser from "@/currentUser.js";
import { saveAs } from "file-saver";
import { export_json_to_excel } from "@/excel/Export2Excel.js";
import Permission from "@/mixins/permission.js";
import deepmerge from "deepmerge";

const djsInfoEdit = () => import("@/components/assp/djs/djsInfoEdit.vue");
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import { mapState } from "vuex";

export default {
  name: "djsInfoList",
  mixins: [Permission],
  components: {
    djsInfoEdit,
    UCPointWillDialog,
    OutsideDjsDialog,
    MarketDjsDialog,
    HtSelectDic
  },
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
      disStatus: "",
      isCanStartFlow: "",
      queryStr: "",
      djAuthorityList: [], // 部门管理关系 权限
      marketClassify: [],
      djsList: [], // 列表格式化
      djTypeSelect: [], // 筛选条件
      dicDjTypeList: [], // 原始值
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      multipleSelection: []
    };
  },
  computed: {
    ...mapState({
      cannotStartReason: state => state.dj.cannotStartReason
    }),
    currentDjAuth() {
      if (!this.djAuthorityList) return {};
      return this.djAuthorityList.find(_ => {
        return (
          this.businessLineId == _.businessLineId && this.djType == _.djType
        );
      });
    },
    allMarketClassify({ marketClassify }) {
      let list = {};
      if (marketClassify && marketClassify.length) {
        marketClassify.forEach(item => {
          list[item.businessLineId] = item.businessLine;
        });
      }
      return list;
    }
  },
  watch: {
    "$route.path": function(newVal, oldVal) {
      if (newVal == "pointGeneralManagement") this.search();
    }
  },
  created() {
    this.djsList = [];
    this.getAuth();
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
      this.isDjDataAdmin =
        this.$currentUser.isDjsListDataAdmin() ||
        this.$currentUser.isDjGroupAdmin();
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
  mounted() {},
  methods: {
    formatDeptName(value) {
      return value ? value.split(",") : [];
    },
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
    getAuth() {
      let url = `${window.context.portal}/assp/djAuthority/v1/getCurrentUserDjAuthority`;
      req
        .post(url, {
          allDjsAdd: "1"
        })
        .then(res => {
          this.djAuthorityList = res.data.data;
          // djAuthority
        })
        .finally(() => {});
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
    fileSelected() {
      var file = this.$refs.fileToUpload.files[0];
      var array = file.name.split(".");
      var ext = array[array.length - 1].toLocaleLowerCase();
      if (ext != "xlsx" && ext != "xls") {
        this.$message.error("请上传xlsx或xls文件");
        return;
      }
      const uploadUrl = "/assp/djsInfo/v1/importDjsExcel";
      let url = `${window.context.portal}${uploadUrl}`;
      var formData = new FormData();
      formData.append("file", file);
      this.loading = true;
      req
        .post(url, formData, "multipart/form-data")
        .then(res => {
          if (res.data.status) {
            this.$message.success(res.data.message);
            this.search();
            return;
          } else if (res.data.message) {
            var msgs = res.data.message.split(":");
            const h = this.$createElement;
            if (msgs[1]) {
              var content = msgs[1].split("；");
              var message = content.map(item => {
                return h("div", null, item);
              });
              this.$msgbox({
                title: msgs[0],
                message: h(
                  "p",
                  { style: "max-height: 550px; overflow:auto" },
                  message
                ),
                showConfirmButton: false
              });
              return;
            }
          }
          this.$message.error("点将师导入失败，请重新尝试");
        })
        .finally(() => {
          this.loading = false;
        });
    },
    setNotStartCause(row) {
      if (row.status == 5) return "离职";
      const disService =
        row.djsServiceInfoList && row.djsServiceInfoList[0]
          ? row.djsServiceInfoList[0]
          : {};
      if (disService.canStartFlow == 1) return "";
      const getItem = this.cannotStartReason.find(item => {
        return item.key == disService.notStartCause;
      });
      return getItem ? getItem.value : "";
    },
    downloadExcel(url = "/excel/djsImport.xlsx", name = "点将师导入模板.xlsx") {
      const sUrl = window.location.origin + url;
      saveAs(sUrl, name);
    },
    importExcel() {
      this.$refs.fileToUpload.value = "";
      this.$refs.fileToUpload.click();
    },
    exportExcel() {
      if (!this.hasPower()) return;
      let pageBean = {
        pageBean: null,
        sorter: [{ direction: "DESC", property: "createTime" }]
      };
      pageBean.querys = this.getQuerys();
      this.loading = true;
      req
        .post("${portal}/assp/djsInfo/v1/listJson", pageBean)
        .then(response => {
          const exportData = this.handleData(response.data.rows);
          this.handleExportExcel(exportData);
        })
        .finally(() => {
          this.loading = false;
        });
    },
    handleExportExcel(allData) {
      const djsList = this.djsList;
      const tHeader = [
        "姓名",
        "性别",
        "工号",
        "点将师状态",
        "事业部-点将类型",
        "是否可点",
        "不可点原因",
        "所属部门",
        "公司(外部点将师)"
      ];
      const filterVal = [
        { key: "fullName" },
        {
          key: "sex",
          format: value => {
            if (value == "FEMALE") return "女";
            else if (value == "MALE") return "男";
            else return "";
          }
        },
        { key: "jobNumber" },
        {
          key: "status",
          format: (value, row) => {
            return value == 5 ? "离职" : "在职";
          }
        },
        {
          key: "djsServiceInfoList",
          format: value => {
            let djTypes = value.map(item => {
              return `${item.businessLineName}-${djsList[item.djType]}`;
            });
            return djTypes.join(",");
          }
        },
        {
          key: "djsServiceInfoList",
          format: value => {
            let canStartFlow = value.map(item => {
              return item.canStartFlow === "1" ? "是" : "否";
            });
            return canStartFlow.join(",");
          }
        },
        {
          key: "notStartCause",
          format: (value, row) => {
            return this.setNotStartCause(row);
          }
        },
        {
          key: "deptName",
          format: (value, row) => {
            let depts = value ? value.split(",") : [];
            let deptList = depts.map(item => {
              return item && item.indexOf("/") == -1
                ? row.businessLineName + "/" + item
                : item;
            });
            return deptList.join(",");
          }
        },
        { key: "company" }
      ];
      const data = this.formatJson(filterVal, allData);
      export_json_to_excel(tHeader, data, "点将师列表");
    },
    formatJson(filterVal, jsonData) {
      return jsonData.map(v =>
        filterVal.map(j => {
          if (j.key == "closingCost") {
            console.log(v[j.key.trim()]);
          }
          if (j.format) {
            return j.format(v[j.key.trim()], v);
          } else {
            return v[j.key.trim()];
          }
        })
      );
    },
    onConfirm(data) {
      let djsInfo = {
        isDel: 0,
        userId: data.id,
        id: data.id,
        fullName: data.name,
        sex: data.sex,
        jobNumber: data.no,
        mobile: data.mobile,
        entryTime: data.joinDate + " 00:00:00",
        businessLineId: data.businessLineId,
        businessLineName: data.businessLine,
        deptId: data.departmentId,
        deptName: data.businessLine + "/" + data.departmentName,
        canStartFlow: "1",
        djType: data.djType,
        djsType: data.djsType
      };
      let url = window.context.portal + "/assp/djsInfo/v1/addDjs";
      req.post(url, djsInfo).then(res => {
        if (res.data.status) {
          this.$refs.UCPointWillDialog.handleClose();
          this.$message.success(res.data.message);
          this.$router.push({
            name: "pointGeneralEdit",
            params: {
              id: djsInfo.id,
              marketClassify: this.marketClassify
            }
          });
        } else {
          // this.$message.warning(
          //   res.data.message || "新增点将师失败，请重新尝试!"
          // );
        }
      });
    },
    onOutsideDjsConfirm(data) {
      this.loading = true;
      let djsInfo = {
        isDel: 0,
        canStartFlow: 1,
        djsType: data.djsType,
        fullName: data.fullName,
        sex: data.sex,
        mobile: data.mobile,
        businessLineId: data.businessLineId,
        businessLineName: data.businessLineName,
        deptId: data.deptId,
        deptName: data.deptName,
        company: data.company,
        djType: data.djType
      };
      let url = window.context.portal + "/assp/djsInfo/v1/addDjs";
      req
        .post(url, djsInfo)
        .then(res => {
          if (res.data.success) {
            this.$refs.OutsideDjsDialog.handleClose();
            this.$message.success(res.data.message);
            this.$router.push({
              name: "pointGeneralEdit",
              params: {
                id: res.data.data.id,
                marketClassify: this.marketClassify
              }
            });
          } else {
            this.$message.warning(
              res.data.message || "新增点将师失败，请重新尝试!"
            );
          }
        })
        .finally(() => {
          this.loading = false;
        });
    },
    onMarketDjsConfirm(data, selectData, func) {
      console.log(data, selectData);
      let djsInfo = {
        isDel: 0,
        userId: data.id,
        id: data.id,
        fullName: data.name,
        sex: data.sex,
        jobNumber: data.account,
        mobile: data.mobile,
        entryTime: data.createDate + " 00:00:00",
        businessLineId: selectData.businessLineId,
        businessLineName: selectData.businessLine,
        deptId: data.departmentId,
        deptName: data.departmentName,
        canStartFlow: "1",
        djType: selectData.djType,
        djsType: 2
      };
      let url = window.context.portal + "/assp/djsInfo/v1/addDjs";
      req.post(url, djsInfo).then(res => {
        if (res.data.status) {
          func && func();
          this.$message.success(res.data.message);
          this.$router.push({
            name: "pointGeneralEdit",
            params: {
              id: djsInfo.id,
              marketClassify: this.marketClassify
            }
          });
        }
      });
    },
    showUCUserDialog() {
      if (!this.marketClassify || !this.marketClassify.length) {
        this.$message.warning("您没有添加点将师的权限");
        return;
      }
      var businessOnlineName = "",
        businessIndex = -1;
      if (this.businessLineId) {
        for (let i = 0; i < this.marketClassify.length; i++) {
          if (this.businessLineId == this.marketClassify[i].businessLineId) {
            businessOnlineName = this.marketClassify[i].businessLine;
            businessIndex = i;
            break;
          }
        }
      }
      this.$refs.UCPointWillDialog.showDialog({
        businessLineId: this.businessLineId,
        businessLine: businessOnlineName,
        djType: this.djType,
        businessIndex: businessIndex
      });
    },
    handleCommand(command) {
      if (command === "inside") {
        this.showUCUserDialog();
      } else if (command === "outside") {
        if (this.currentDjAuth.djsAdd != "1") {
          this.$message.warning("您没有添加外部点将师的权限");
          return;
        }
        this.$refs.OutsideDjsDialog.showDialog();
      } else if (command === "market") {
        if (this.currentDjAuth.marketDjsManager != "1") {
          this.$message.warning("您没有添加终端商场点将师的权限");
          return;
        }
        this.$refs.MarketDjsDialog.showDialog();
      }
    },
    deleteConfirm(row) {
      let djsIds = [];
      let businessLineId = this.businessLineId;
      let djType = this.djType;
      if (row) {
        djsIds = [row.id];
        if (row.djsServiceInfoList && row.djsServiceInfoList.length == 1) {
          businessLineId = row.djsServiceInfoList[0].businessLineId;
          djType = row.djsServiceInfoList[0].djType;
        }
      } else {
        if (!this.multipleSelection || !this.multipleSelection.length) {
          this.$message.warning("请选择需要删除的点将师!");
          return;
        }
        djsIds = this.multipleSelection.map(item => {
          return item.id;
        });
      }
      if (!businessLineId) {
        this.$message.warning("请选择所属事业部!");
        return;
      }
      if (!djType) {
        this.$message.warning("请选择点将类型!");
        return;
      }
      req
        .post(`${window.context.portal}/assp/djsInfo/v1/deleteDjsByDjOrg`, {
          businessLineId: businessLineId,
          djType: djType,
          djsIds
        })
        .then(res => {
          if (res.data.status) {
            this.$message.success(res.data.message);
            this.search();
          }
        });
    },
    handleSelectionChange(val) {
      this.multipleSelection = val;
    },
    operating(id, type) {
      this.$router.push({
        name: "pointGeneralEdit",
        query: {
          type: type
        },
        params: {
          id,
          marketClassify: this.marketClassify
        }
      });
    },
    //同步UC
    synchronization(id) {
      const loading = this.$loading({
        lock: true,
        text: "正在同步中",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      let url =
        `${window.context.portal}/assp/djsInfo/v1/synchronization?id=` + id;
      req
        .get(url)
        .then(res => {
          this.$message.success(res.data.message);
          this.search();
        })
        .finally(() => {
          loading.close();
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
      let querys = [];
      if (this.departmentId) {
        querys.push({
          property: "deptId",
          value: this.departmentId,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.businessLineId) {
        querys.push({
          property: "business_line_id",
          value: this.businessLineId,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.djType) {
        querys.push({
          property: "dj_type",
          value: this.djType,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.queryStr) {
        querys.push({
          property: "fullName",
          value: this.queryStr,
          group: "queryStr",
          operation: "LIKE",
          relation: "OR"
        });
        querys.push({
          property: "jobNumber",
          value: this.queryStr,
          group: "queryStr",
          operation: "LIKE",
          relation: "OR"
        });
      }
      if (this.disStatus) {
        querys.push({
          property: "status",
          value: this.disStatus,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.isCanStartFlow) {
        querys.push({
          property: "info.can_start_flow",
          value: this.isCanStartFlow,
          group: "queryStr1",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      return querys;
    },
    handleData(data) {
      const copyData = [];
      if (data.length) {
        data.forEach((item, index) => {
          item.indexQty = index + 1;
          if (item.djsServiceInfoList && item.djsServiceInfoList.length) {
            // if (this.isCanStartFlow) {
            //   item.djsServiceInfoList = item.djsServiceInfoList.filter(
            //     x => x.canStartFlow === this.isCanStartFlow
            //   );
            // }
            const djsServiceInfoList = deepmerge({}, item.djsServiceInfoList, {
              clone: true
            });
            const djsServiceInfoListQty = item.djsServiceInfoList.length;
            item.djsServiceInfoListQty = djsServiceInfoListQty;
            djsServiceInfoList.forEach((djsServiceInfo, index) => {
              item.djsServiceInfoList = [];
              let isFirst = false;
              if (index === 0) {
                isFirst = true;
              }
              item.djsServiceInfoList.push(Object.assign({}, djsServiceInfo));
              copyData.push(Object.assign({}, item, { isFirst: isFirst }));
            });
          }
        });
      }
      console.log(copyData);
      return copyData;
    },
    objectSpanMethod({ row, column, rowIndex, columnIndex }) {
      // console.log(row.isLast, row.djsServiceInfoListQty, column);
      if ([0, 1, 2, 3, 4, 5, 9, 10].includes(columnIndex)) {
        if (row.djsServiceInfoListQty === 1) {
          return {
            rowspan: 1,
            colspan: 1
          };
        } else if (row.isFirst) {
          return {
            rowspan: row.djsServiceInfoListQty,
            colspan: 1
          };
        } else {
          return {
            rowspan: 0,
            colspan: 0
          };
        }
      }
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
        pageBean: this.pagination,
        sorter: [{ direction: "DESC", property: "createTime" }]
      };
      pageBean.querys = this.getQuerys();
      this.loading = true;
      req
        .post("${portal}/assp/djsInfo/v1/listJson", pageBean)
        .then(response => {
          var allData = response.data.rows || [];
          if (this.businessLineId || this.djType) {
            allData.forEach(item => {
              item.djsServiceInfoList = item.djsServiceInfoList.filter(obj => {
                if (this.businessLineId && this.djType)
                  return (
                    obj.businessLineId == this.businessLineId &&
                    obj.djType == this.djType
                  );
                if (this.businessLineId)
                  return obj.businessLineId == this.businessLineId;
                if (this.djType) return obj.djType == this.djType;
                return true;
              });
            });
          }
          allData = this.handleData(allData);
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

<style scoped>
.el-form-item--small.el-form-item {
  margin-bottom: 9px;
}
</style>
