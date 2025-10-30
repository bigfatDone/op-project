<template>
  <div>
    <el-container style="margin: 0 auto">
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
              :permission="businessLineIdPermission"
              clearable
              style="display: inline-block"
              :options="marketClassify"
              @change="clickClassify"
              :props="{ key: 'businessLineId', value: 'businessLine' }"
              placeholder="请选择"
            />
          </el-form-item>
          <el-form-item label="点将类型">
            <ht-select
              v-model="djType"
              placeholder="请选择"
              clearable
              :permission="pointWillTypePermission"
              :options="djTypeSelect"
              :props="{ key: 'djType', value: 'djTypeName' }"
              :filterable="true"
            />
          </el-form-item>
          <el-form-item
            label="项目所属组织"
            v-if="businessLineId === 'OP-CXFZ0'"
          >
            <el-select
              v-model="projectOrg"
              size="small"
              placeholder="请选择"
              clearable
            >
              <el-option label="创新发展" :value="0"></el-option>
              <el-option label="终端商场" :value="1"></el-option>
              <el-option label="集团内部" :value="2"></el-option>
              <el-option label="集团外部" :value="3"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="所属分类">
            <ht-select
              v-model="belongType"
              clearable
              :disabled="!isShowCategory"
              placeholder="请选择"
              :options="belongTypeSelect"
              :props="{ key: 'key', value: 'name' }"
              :filterable="true"
            />
          </el-form-item>
          <el-form-item v-if="businessLineId === 'OP-CXFZ0'" label="所属范围">
            <ht-select
              v-model="projectScope"
              clearable
              placeholder="全部"
              :options="projectScopeList"
              :props="{ key: 'key', value: 'name' }"
              :filterable="true"
            />
          </el-form-item>
          <el-form-item>
            <el-input
              class="search"
              size="small"
              clearable
              placeholder="请输入服务项目名称/服务项目ID关键词进行搜索"
              prefix-icon="el-icon-search"
              v-model="queryStr"
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              size="small"
              icon="el-icon-search"
              style="margin-left: 0"
              @click="search(true)"
              >搜索
            </el-button>
            <el-button
              v-if="hasPermission('serveProjectManagementAdd')"
              type="primary"
              size="small"
              @click="addRecordList()"
              icon="el-icon-plus"
              >新增服务项目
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
        </el-form>
      </el-header>
      <el-main>
        <el-table
          :data="data"
          ref="table"
          border
          v-loading.fullscreen.lock="loading"
          style="width: 100%"
          v-el-height-adaptive-table="{ bottomOffset: 100 }"
          height="400"
        >
          <el-table-column
            type="index"
            width="80"
            align="center"
            label="序号"
          />
          <el-table-column
            width="160"
            prop="id"
            label="服务项目ID"
            align="center"
          >
          </el-table-column>
          <el-table-column
            width="200"
            prop="name"
            label="服务项目名称"
            align="center"
          >
          </el-table-column>
          <el-table-column
            prop="category"
            align="center"
            label="所属分类"
            width="150"
          >
            <template slot-scope="scope">
              <span
                v-if="['OP-CXFZ0', 'OP-ZZAO'].includes(scope.row.classifyCode)"
                >{{ scope.row.category }}</span
              >
              <span v-else>{{ djsList[scope.row.category] }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="所属事业部"
            align="center"
            prop="classifyName"
            width="220"
          >
          </el-table-column>
          <el-table-column
            prop="djType"
            align="center"
            label="点将类型"
            width="220"
          >
            <template slot-scope="scope">
              {{ djsList[scope.row.djType] }}
            </template>
          </el-table-column>
          <el-table-column
            label="创建人"
            align="center"
            prop="creator"
            width="200"
          >
          </el-table-column>
          <el-table-column
            label="最后更新人"
            align="center"
            prop="lastUpdator"
            width="200"
          >
          </el-table-column>
          <el-table-column
            label="更新时间"
            align="center"
            prop="lastUpdateDt"
            width="200"
          >
            <template v-slot="{ row }">
              <div class="cell" v-if="row.lastUpdateDt">
                {{ row.lastUpdateDt | dataFormat("YYYY-MM-DD HH:mm:ss") }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="djType" align="center" label="状态">
            <template slot-scope="scope">
              <span
                v-text="scope.row.status === 1 ? '已上线' : '已下线'"
              ></span>
            </template>
          </el-table-column>
          <el-table-column
            width="400"
            label="操作"
            align="center"
            fixed="right"
          >
            <template v-slot="{ row }">
              <el-button
                v-if="hasPermission('serveProjectManagementEdit')"
                type="success"
                @click="addRecordList(row)"
                size="small"
                icon="el-icon-edit"
                plain
                >编辑项目
              </el-button>
              <el-button
                type="primary"
                v-if="
                  hasTemplate.includes(row.classifyCode) &&
                    hasPermission('serveProjectManagementEditTemplate')
                "
                @click="editTemplate(row.id)"
                size="small"
                icon="el-icon-edit"
                >编辑模板
              </el-button>
              <el-button
                v-if="
                  row.status && hasPermission('serveProjectManagementDownline')
                "
                type="primary"
                @click="upLine(row)"
                size="small"
              >
                下线
              </el-button>
              <el-button
                v-if="
                  !row.status && hasPermission('serveProjectManagementOnline')
                "
                type="primary"
                @click="upLine(row)"
                size="small"
              >
                上线
              </el-button>

              <el-button
                v-if="hasPermission('serveProjectManagementDelete')"
                @click="deleteRow(row)"
                style="margin-left: 10px"
                type="danger"
                size="small"
                icon="el-icon-delete"
                plain
                >删除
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
  </div>
</template>

<script>
import req from "@/request.js";
const djsInfoEdit = () => import("@/components/assp/djs/djsInfoEdit.vue");
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import AddServerProject from "./dialog/addServerProject";
import CurrentUser from "@/currentUser.js";
import OpDjsSelect from "@/components/selector/OpDjSelect.vue";
import { OpFileUpload } from "@oppein/oppein-component";
import Permission from "@/mixins/permission.js";
let that;
export default {
  name: "djsInfoList",
  mixins: [Permission],
  components: {
    djsInfoEdit,
    HtSelectDic,
    OpFileUpload,
    OpDjsSelect
  },
  data() {
    return {
      isSuperAdmin: false,
      isClassifyManager: false,
      isDepartmentAdmin: false,
      isDjDataAdmin: false,
      data: [],
      loading: false,
      businessLineId: "",
      departmentId: "",
      djType: "",
      queryStr: "",
      hasTemplate: ["OP-CXFZ0", "OP-ZZAO"], // 有模板编辑的事业线
      marketClassify: [],
      djsList: [], // 列表格式化
      djTypeSelect: [], // 筛选条件
      dicDjTypeList: [], // 原始值
      projectScope: "", // 所属范围
      projectScopeList: [
        { key: 0, name: "经销商人员点将" },
        { key: 1, name: "集团人员点将" }
      ], // 所属范围下拉列表
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      belongType: "",
      isView: false,
      classification: null,
      projectOrg: null
    };
  },
  computed: {
    isShowCategory() {
      return ["OP-CXFZ0", "OP-ZZAO"].includes(this.businessLineId);
    },
    isCX() {
      return ["OP-CXFZ0"].includes(this.businessLineId);
    },
    isZZ() {
      return ["OP-ZZAO"].includes(this.businessLineId);
    },
    djsInfoDeleteUrl: function() {
      return `${window.context.portal}/assp/djsInfo/v1/remove`;
    },
    belongTypeSelect() {
      let options = [];
      if (this.isCX) {
        options = [
          {
            key: "特色项目",
            name: "特色项目"
          },
          {
            key: "热点项目",
            name: "热点项目"
          },
          {
            key: "常规项目",
            name: "常规项目"
          },
          {
            key: "新渠道",
            name: "新渠道"
          },
          {
            key: "新模式",
            name: "新模式"
          },
          {
            key: "新媒体",
            name: "新媒体"
          },
          {
            key: "新工具",
            name: "新工具"
          },
          {
            key: "牛运营",
            name: "牛运营"
          },
          {
            key: "牛销售",
            name: "牛销售"
          },
          {
            key: "牛设计",
            name: "牛设计"
          },
          {
            key: "牛安装",
            name: "牛安装"
          }
        ];
      } else if (this.isZZ) {
        if (!this.djType) {
          options = [
            {
              key: "点对点帮扶",
              name: "点对点帮扶"
            },
            {
              key: "计件类服务",
              name: "计件类服务"
            },
            {
              key: "提升类培训",
              name: "提升类培训"
            }
          ];
        } else if (this.djType === "XMDJ") {
          options = [
            {
              key: "点对点帮扶",
              name: "点对点帮扶"
            }
          ];
        } else {
          options = [
            {
              key: "计件类服务",
              name: "计件类服务"
            },
            {
              key: "提升类培训",
              name: "提升类培训"
            }
          ];
        }
      } else {
        return this.djTypeSelect;
      }
      return options;
    },
    businessLineIdPermission: function() {
      return !this.isSuperAdmin && this.marketClassify.length < 2 ? "r" : "w";
    },
    pointWillTypePermission: function() {
      return this.isDepartmentAdmin &&
        this.marketClassify.length < 2 &&
        this.djTypeSelect.length < 2
        ? "r"
        : "w";
    }
  },
  watch: {
    "$route.path": function(newVal, oldVal) {
      if (newVal == "serveProjectManagement") this.search();
    },
    djType(val) {
      if (val && this.businessLineId !== "OP-CXFZ0") {
        this.belongType = val;
        if (val === "XMDJ") {
          this.belongType = "点对点帮扶";
        } else if (val === "KCDJ") {
          this.belongType = "";
        }
      }
      if (!val && !this.isShowCategory) {
        this.belongType = "";
      }
    }
  },
  created() {
    this.$validator = this.$root.$validator;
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
              this.belongType = this.isShowCategory ? "" : this.djType;
              return;
            }
          }
          this.djType = "";
          this.belongType = "";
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
      let url = `${window.context.portal}/assp/djsInfo/v1/importExcel`;
      var formData = new FormData();
      formData.append("file", file);
      this.loading = true;
      req
        .post(url, formData, "multipart/form-data")
        .then(res => {
          if (res.data.state) {
            this.$message.success(res.data.message);
            this.search();
          }
        })
        .finally(() => {
          this.loading = false;
        });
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
        businessLineName: data.businessLineName,
        deptId: data.departmentId,
        deptName: data.departmentName,
        canStartFlow: "1",
        djType: data.pointWillType
      };
      let url = window.context.portal + "/assp/djsInfo/v1/save";
      req.post(url, djsInfo).then(res => {
        if (res.data.state) {
          this.$refs.UCPointWillDialog.handleClose();
          this.$message.success(res.data.message);
          this.$router.push("/pointGeneralEdit/" + djsInfo.id);
        } else {
          this.$message.warning(res.data.message);
        }
      });
    },
    showUCUserDialog() {
      this.$refs.UCPointWillDialog.showDialog();
    },
    deleteConfirm(id) {
      let url =
        `${window.context.portal}/assp/serviceProject/v1/remove?ids=` + id;
      req.remove(url).then(res => {
        if (res.data.state) {
          this.$message.success(res.data.message);
          this.search();
        }
      });
    },
    editTemplate(id) {
      this.$router.push("/serveProjectManagementEdit/" + id);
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
    search(resetPage) {
      if (!this.hasPower()) {
        this.loading = false;
        return;
      }
      if (resetPage) {
        this.pagination = { page: 1, pageSize: 20, total: 0 };
      }
      let pageBean = { pageBean: this.pagination };
      let querys = [];
      if (this.businessLineId) {
        querys.push({
          property: "classify_code",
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
      if (this.projectOrg !== null && this.projectOrg !== "") {
        querys.push({
          property: "project_org",
          value: this.projectOrg,
          group: "main",
          operation: "LIKE",
          relation: "AND"
        });
      }

      if (this.belongType) {
        querys.push({
          property: "category",
          value: this.belongType,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.projectScope !== "") {
        querys.push({
          property: "project_scope",
          value: this.projectScope,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.queryStr) {
        querys.push({
          property: "name",
          value: this.queryStr,
          group: "keyword",
          operation: "LIKE",
          relation: "OR"
        });
        querys.push({
          property: "id",
          value: this.queryStr,
          group: "keyword",
          operation: "EQUAL",
          relation: "OR"
        });
      }
      pageBean.querys = querys;
      pageBean.sorter = [
        {
          direction: "DESC",
          property: "last_update_dt"
        }
      ];
      this.loading = true;
      req
        .post("${portal}/assp/serviceProject/v1/listJson", pageBean)
        .then(response => {
          this.data = response.data.data.rows;
          this.pagination = {
            page: response.data.data.page,
            pageSize: response.data.data.pageSize,
            total: response.data.data.total
          };
        })
        .finally(() => {
          this.loading = false;
        });
    },
    async addRecordList(row) {
      const params = {
        businessLineIdPermission: this.businessLineIdPermission,
        marketClassify: this.marketClassify,
        pointWillTypePermission: this.pointWillTypePermission,
        djTypeSelect: this.djTypeSelect,
        belongTypeSelect: this.belongTypeSelect,
        djsList: this.djsList
      };
      let form = {};
      if (row) {
        const response = await req.get(
          "${portal}/assp/serviceProject/v1/getJson?id=" + row.id
        );
        let data = response.data.data;
        let keys = Object.keys(data);
        const _formData = {
          name: "",
          classifyCode: "",
          status: null,
          djType: "",
          category: "",
          projectScope: "",
          whetherProject: "",
          flowKey: "",
          classifyItem: "",
          djsIdList: [],
          attachments: [],
          departments: [], // 管理部门
          markets: [], // 开放商场
          icoUrl: "",
          projectOrg: null
        };
        keys.forEach(item => {
          if (_formData[item] !== undefined) {
            _formData[item] = data[item];
          }
        });
        _formData.classifyItem = {};
        _formData.classifyItem.label = data.classifyName;
        _formData.classifyItem.value = data.classifyCode;
        _formData.id = row.id;
        if (data.departments && data.departments.length) {
          _formData.departments = data.departments[0].businessId;
        }
        _formData.attachments[0] =
          _formData.icoUrl !== null
            ? { fullPath: _formData.icoUrl, path: _formData.icoUrl }
            : (_formData.attachments = []);
        form = await AddServerProject({
          ...params,
          actionType: "edit",
          defaultData: _formData
        });
        this.addServeProjectConfirm(form);
      } else {
        form = await AddServerProject({
          ...params,
          actionType: "add",
          defaultData: {
            classifyCode: this.businessLineId,
            djType: this.djType,
            category: this.belongType
          }
        });
        this.addServeProjectConfirm(form, true);
      }
    },
    upLine(row) {
      this.$confirm("确定要变更状态？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          let status = row.status === 1 ? (status = 0) : (status = 1);
          let url =
            window.context.portal +
            "/assp/serviceProject/v1/changeStatus?id=" +
            row.id +
            "&status=" +
            status;
          req.get(url).then(res => {
            if (res.data.status) {
              this.$message.success("状态变更成功");
              this.search();
            }
          });
        })
        .catch(() => {});
    },
    deleteRow(row) {
      if (row.status === 1) {
        this.$message.error("此服务项目正在上线中，无法删除");
      } else {
        this.$confirm(
          "删除后该服务项目下的所有数据都将清空，请确认是否继续删除？",
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          }
        )
          .then(() => {
            let url =
              window.context.portal +
              "/assp/serviceProject/v1/remove?ids=" +
              row.id;
            req.remove(url).then(res => {
              if (res.data.status) {
                this.$message.success("删除成功");
                this.search();
              }
            });
          })
          .catch(() => {});
      }
    },
    addServeProjectConfirm(form, openEdit) {
      let params = JSON.parse(JSON.stringify(form));
      params.icoUrl =
        form.attachments.length > 0 ? form.attachments[0].fullPath : null;
      delete params.attachments;
      delete params.classifyItem;
      for (const key in params) {
        if (params[key] === "" && key !== "projectOrg") {
          delete params[key];
        }
      }
      let _this = this;
      this.loading = true;
      req
        .post("${portal}/assp/serviceProject/v1/save", params)
        .then(res => {
          if (res.data.status) {
            this.$message.success("操作成功");
            setTimeout(() => {
              if (this.hasTemplate.includes(params.classifyCode) && openEdit) {
                this.editTemplate(res.data.data.id);
              } else {
                this.search();
              }
            }, 200);
          }
        })
        .finally(() => {
          this.loading = false;
        });
    }
  }
};
</script>

<style scoped lang="scss">
::v-deep {
  .op-upload {
    .zoom-in,
    .item-name {
      display: none;
    }
  }
  .el-form-item__label {
    text-align: left;
  }
  .search .el-input__inner {
    width: 350px;
  }
  .recordDialog {
    .el-form-item__content {
      display: inline-block;
    }
    .el-form-item__label {
      width: 120px;
      text-align: right;
    }
    .el-date-editor {
      width: 300px;
    }
  }
  .serveFormStyle .el-input__inner {
    width: 201px;
    height: 40px;
  }
}
</style>
