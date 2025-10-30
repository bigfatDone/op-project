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
            label="团队服务对象:"
            placeholder="请选择"
            v-if="businessLineId === 'OP-CXFZ0'"
          >
            <el-select v-model="serviceObject" clearable>
              <el-option label="集团人员" value="1"></el-option>
              <el-option label="经销商人员" value="0"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-input
              class="search"
              size="small"
              clearable
              placeholder="请输入团队ID/团队名称关键词进行搜索"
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
              v-if="hasPermission('teamManageModalAdd')"
              type="primary"
              size="small"
              @click="addTeam()"
              icon="el-icon-plus"
              >新增团队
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
          empty-text="暂无团队"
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
          <el-table-column width="200" prop="id" label="团队ID" align="center">
          </el-table-column>
          <el-table-column
            prop="teamName"
            label="团队名称"
            width="150"
            align="center"
          >
          </el-table-column>
          <el-table-column
            prop="serviceObject"
            label="团队服务对象"
            width="200"
            align="center"
          >
            <template slot-scope="scope">
              <span
                v-text="
                  scope.row.serviceObject === 1 ? '集团人员' : '经销商人员'
                "
              ></span>
            </template>
          </el-table-column>
          <el-table-column
            prop="businessOnlineName"
            label="所属事业线"
            width="200"
            align="center"
          >
            <template slot-scope="scope">
              {{
                scope.row.businessOnlineId
                  | translatebusinessLine(marketClassify)
              }}
            </template>
          </el-table-column>
          <el-table-column label="点将类型" width="250" align="center">
            <template slot-scope="scope">
              {{ djsList[scope.row.djType] }}
            </template>
          </el-table-column>
          <el-table-column align="center" label="状态">
            <template slot-scope="scope">
              <span
                v-text="scope.row.onlineStatus === 1 ? '已上线' : '已下线'"
              ></span>
            </template>
          </el-table-column>
          <el-table-column
            prop="createBy"
            label="创建人"
            width="200"
            align="center"
          />
          <af-table-column
            label="创建时间"
            align="center"
            prop="createTime"
            width="200"
          >
            <template v-slot="{ row }">
              <div class="cell" v-if="row.createTime">
                {{ row.createTime | dataFormat("YYYY-MM-DD HH:mm:ss") }}
              </div>
            </template>
          </af-table-column>
          <el-table-column
            prop="updateBy"
            label="更新人"
            width="200"
            align="center"
          />
          <af-table-column
            label="更新时间"
            align="center"
            prop="updateTime"
            width="200"
          >
            <template v-slot="{ row }">
              <div class="cell" v-if="row.updateTime">
                {{ row.updateTime | dataFormat("YYYY-MM-DD HH:mm:ss") }}
              </div>
            </template>
          </af-table-column>

          <el-table-column
            width="250"
            label="操作"
            fixed="right"
            align="center"
          >
            <template v-slot="{ row }">
              <el-button
                v-if="hasPermission('teamManageModalEdit')"
                type="success"
                @click="editTeam(row.id)"
                size="small"
                icon="el-icon-edit"
                plain
                >编辑
              </el-button>
              <el-button
                v-if="
                  row.onlineStatus && hasPermission('teamManageModalDownline')
                "
                type="primary"
                @click="changeStatus(row.id)"
                size="small"
                plain
              >
                下线
              </el-button>
              <el-button
                v-if="
                  !row.onlineStatus && hasPermission('teamManageModalOnline')
                "
                type="primary"
                @click="changeStatus(row.id)"
                size="small"
                plain
              >
                上线
              </el-button>
              <el-button
                v-if="hasPermission('teamManageModalDelete')"
                type="danger"
                @click="remove(row)"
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
import UCPointWillDialog from "@/components/dialog/UCPointWillDialog.vue";
import OutsideDjsDialog from "@/components/dialog/OutsideDjsDialog.vue";
import MarketDjsDialog from "@/components/dialog/MarketDjsDialog.vue";
import CurrentUser from "@/currentUser.js";
import Permission from "@/mixins/permission.js";

const djsInfoEdit = () => import("@/components/assp/djs/djsInfoEdit.vue");
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";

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
      data: [],
      businessLineIdPermission: "w",
      pointWillTypePermission: "w",
      loading: false,
      wbDjsImport: false, // 是否外部点将师导入
      businessLineId: "",
      departmentId: "",
      djType: "",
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
      multipleSelection: [],
      serviceObject: ""
    };
  },
  computed: {
    currentDjAuth() {
      if (!this.djAuthorityList) return {};
      return this.djAuthorityList.find(_ => {
        return (
          this.businessLineId == _.businessLineId && this.djType == _.djType
        );
      });
    }
  },
  filters: {
    translatebusinessLine(val, marketClassify) {
      if (val) {
        return marketClassify.find(item => item.businessLineId === val)
          .businessLine;
      }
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
    this.$store
      .dispatch("ucenterDic/myClassifyAndDjType", [0, 1])
      .then(resp => {
        this.marketClassify = resp;
        this.$store.dispatch("ucenterDic/getAllDjType").then(resp => {
          this.djsList = resp;
          if (this.isSuperAdmin) {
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
    formatDeptName(value) {
      return value ? value.split(",") : [];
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
      const uploadUrl = this.wbDjsImport
        ? "/assp/djsInfo/v1/wbDjsImport"
        : "/assp/djsInfo/v1/importExcel";
      let url = `${window.context.portal}${uploadUrl}`;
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

    addTeam() {
      this.$router.push("teamManageModalDetails");
    },
    editTeam(id) {
      this.$router.push("/teamManageModalDetails/" + id);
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
    changeStatus(id) {
      this.$confirm("确定要变更状态？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          let url =
            window.context.portal + "/assp/djTeam/v1/changeStatus?id=" + id;
          req.get(url).then(res => {
            if (res.data.status) {
              this.$message.success("状态变更成功");
              this.search();
            }
          });
        })
        .catch(() => {});
    },
    remove(row) {
      if (row.onlineStatus === 1) {
        this.$message({
          showClose: true,
          message: "此团队正在上线中，无法删除！",
          type: "warning"
        });
      } else {
        this.$confirm(
          "删除后该团队下所有数据都将清空，请确认是否继续删除？？",
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          }
        )
          .then(() => {
            let url =
              window.context.portal + "/assp/djTeam/v1/remove?ids=" + row.id;
            req.remove(url).then(res => {
              if (res.data.status) {
                this.$message.success("状态变更成功");
                this.search();
              }
            });
          })
          .catch(() => {});
      }
    },
    search(resetPage) {
      if (resetPage) {
        this.pagination = { page: 1, pageSize: 20, total: 0 };
      }
      let pageBean = {
        pageBean: this.pagination,
        sorter: [{ direction: "DESC", property: "createTime" }]
      };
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
          property: "business_online_id",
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
      if (this.serviceObject) {
        querys.push({
          property: "serviceObject",
          value: this.serviceObject,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      //
      if (this.queryStr) {
        querys.push({
          group: "search",
          operation: "LIKE",
          property: "id",
          relation: "OR",
          value: this.queryStr
        });
        querys.push({
          group: "search",
          operation: "LIKE",
          property: "team_name",
          relation: "OR",
          value: this.queryStr
        });
      }
      pageBean.querys = querys;
      this.loading = true;
      req
        .post("${portal}/assp/djTeam/v1/listJson", pageBean)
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
    }
  }
};
</script>

<style scoped></style>
