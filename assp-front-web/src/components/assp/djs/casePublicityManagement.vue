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
              :permission="businessLineIdPermission"
              clearable
              style="display: inline-block;"
              :options="marketClassify"
              :props="{ key: 'belongMarketClassify', value: 'name' }"
              placeholder="请选择"
            />
          </el-form-item>
          <el-form-item>
            <el-input
              class="search"
              size="small"
              clearable
              placeholder="请输入案例名称/案例ID关键词进行搜索"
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
            <el-button
              v-if="hasPermission('casePublicityManagementAdd')"
              type="primary"
              size="small"
              @click="editTemplate()"
              icon="el-icon-plus"
              >新增案例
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
          <el-table-column label="序号" type="index" width="55" align="center">
          </el-table-column>
          <template v-for="(row, index) in tableHead">
            <el-table-column
              v-if="row.label === '状态'"
              :key="index"
              :label="row.label"
              :width="row.width"
              align="center"
            >
              <template v-slot="{ row }">
                {{ row.status ? "上线中" : "已下线" }}
              </template>
            </el-table-column>
            <el-table-column
              v-else-if="row.label === '是否推荐'"
              :key="index"
              :label="row.label"
              :width="row.width"
              align="center"
            >
              <template v-slot="{ row }">
                {{ row.recommend ? "是" : "否" }}
              </template>
            </el-table-column>
            <el-table-column
              v-else
              :key="index"
              :min-width="row.width"
              align="center"
              :prop="row.prop"
              :type="row.type"
              :label="row.label"
            ></el-table-column>
          </template>
          <el-table-column
            width="300"
            label="操作"
            align="center"
            fixed="right"
          >
            <template v-slot="{ row }">
              <el-button
                v-if="hasPermission('casePublicityManagementEditCase')"
                type="success"
                @click="editTemplate(row.id)"
                size="small"
                plain
                icon="el-icon-edit"
                >编辑案例
              </el-button>
              <el-button
                v-if="
                  row.status && hasPermission('casePublicityManagementDownline')
                "
                type="primary"
                @click="upLine(row)"
                size="small"
              >
                下线
              </el-button>
              <el-button
                v-if="
                  !row.status && hasPermission('casePublicityManagementOnline')
                "
                type="primary"
                @click="upLine(row)"
                size="small"
              >
                上线
              </el-button>

              <el-button
                v-if="hasPermission('casePublicityManagementDelete')"
                @click="deleteRow(row)"
                style="margin-left: 10px;"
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
      data: [],
      businessLineIdPermission: "w",
      // pointWillTypePermission: "w",
      loading: false,
      businessLineId: "",
      departmentId: "",
      // djType: "",
      queryStr: "",
      marketClassify: [],
      djsList: [], // 列表格式化
      dicDjTypeList: [], // 原始值
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      // belongType: "",
      isView: false,
      tableHead: [
        {
          prop: "id",
          label: "案例ID",
          width: 200
        },
        {
          prop: "name",
          label: "案例名称",
          width: 300
        },
        {
          prop: "classifyName",
          label: "所属事业部",
          width: 200
        },
        {
          prop: "status",
          label: "是否推荐",
          width: 100
        },
        {
          prop: "status",
          label: "状态",
          width: 100
        }
      ]
    };
  },
  computed: {
    djsInfoDeleteUrl: function() {
      return `${window.context.portal}/assp/djsInfo/v1/remove`;
    }
  },
  watch: {
    "$route.path": function(newVal, oldVal) {
      if (newVal == "/casePublicityManagement") this.search();
    },
    marketClassify(nval, oval) {
      this.$store.commit("dj/setMarketClassify", nval);
    }
  },
  created() {
    this.djsList = [];
    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      this.dicDjTypeList = res["djlx"];
      res["djlx"].forEach(item => {
        this.djsList[item.key] = item.name;
      });
    });
    this.$store
      .dispatch("ucenterDic/myClassifyAndDjType", [0, 1])
      .then(resp => {
        resp.forEach(item => {
          item.belongMarketClassify = item.businessLineId;
          item.value = item.businessLineId;
          item.name = item.businessLine;
        });
        this.marketClassify = resp;
        this.initialization();
      });
  },
  methods: {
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
    async initialization() {
      let isMarketClassifyManager = CurrentUser.isMarketClassifyManager();
      let isAsspAdmin = CurrentUser.isAsspAdmin();
      let isAsspGroupAdmin = CurrentUser.isAsspGroupAdmin();
      let isAsspSysAdmin = CurrentUser.isAsspSysAdmin();
      let isDepartmentAdmin = CurrentUser.isDepartmentAdmin();
      const iUser = JSON.parse(sessionStorage.getItem("currentUser"));
      let allBelongClassify = iUser.allBelongClassify;
      if (isAsspAdmin || isAsspGroupAdmin || isAsspSysAdmin) {
        this.businessLineIdPermission = "w";
      } else {
        this.businessLineIdPermission =
          allBelongClassify.length === 1 ? "r" : "w";
        this.businessLineId = allBelongClassify[0];
        // this.marketClassify = this.marketClassify.filter(item =>
        //   allBelongClassify.some(x => item.value === x)
        // );
      }
      this.search();
    },
    getQueryConfig(orgPath) {
      return new Promise((resolve, reject) => {
        this.$http
          .get(
            "${portal}/assp/djQueryConfigure/v1/getMyConfigure?orgPath=" +
              orgPath
          )
          .then(res => {
            resolve(res.data);
          });
      });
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
    editTemplate(id = 0) {
      console.log(id);
      this.$router.push("/casePublicityManagementEdit/" + id);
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
      if (!this.businessLineId && this.businessLineIdPermission === "r") {
        return;
      }
      if (resetPage) {
        this.pagination = { page: 1, pageSize: 20, total: 0 };
      }
      let pageBean = { pageBean: this.pagination };
      let querys = [
        {
          property: "deleted",
          value: 0, // 默认搜索未删除的
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        }
      ];
      if (this.businessLineId) {
        querys.push({
          property: "classify_code",
          value: this.businessLineId,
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
        .post("${portal}/assp/casePromotion/v1/listJson", pageBean)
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
    upLine(row) {
      this.$confirm("是否变更状态？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          let status = +!row.status;
          let url = window.context.portal + "/assp/casePromotion/v1/save";
          req.post(url, { id: row.id, status: status }).then(res => {
            if (res.data.status) {
              this.$message.success("状态变更成功");
              this.search();
            }
          });
        })
        .catch(err => {
          console.log(err);
        });
    },
    deleteRow(row) {
      if (row.status === 1) {
        this.$message.error("此案例正在上线中，无法删除");
      } else {
        this.$confirm(
          "删除后该案例下的所有数据都将清空，请确认是否继续删除？",
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          }
        )
          .then(() => {
            let url = window.context.portal + "/assp/casePromotion/v1/save";
            req.post(url, { id: row.id, deleted: 1 }).then(res => {
              if (res.data.status) {
                this.$message.success("删除成功");
                this.search();
              }
            });
          })
          .catch(err => {
            console.log(err);
          });
      }
    },
    addServeProjectConfirm(form, openEdit) {
      let params = JSON.parse(JSON.stringify(form));
      params.icoUrl =
        form.attachments.length > 0 ? form.attachments[0].fullPath : null;
      delete params.attachments;
      delete params.classifyItem;
      for (const key in params) {
        if (params[key] === "") {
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
              if (params.classifyCode === "OP-CXFZ0" && openEdit) {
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
