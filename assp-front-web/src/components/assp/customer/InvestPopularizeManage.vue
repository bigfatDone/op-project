<template>
  <div>
    <el-container>
      <el-header class="header">
        <el-row>
          <el-col :span="18">
            <span>所属部门&nbsp;&nbsp;</span>
            <!-- <UCSelectorOrg
              class="uCSelectorOrg"
              :single="true"
              placeholder="全部"
              @onConfirm="orgConfirm"
              @handleRemove="handleRemove"
            ></UCSelectorOrg> -->
            <div
              class="tree-box"
              :class="{ black: departmentName != '全部' }"
              @click="showTree = true"
            >
              <span
                class="el-tag el-tag--info el-tag--small"
                v-show="departmentName != '全部'"
              >
                <span class="el-select__tags-text"> {{ departmentName }} </span>
                <i
                  class="el-tag__close el-icon-close"
                  @click="handleRemove($event)"
                ></i>
              </span>
              <span v-show="departmentName == '全部'">
                {{ departmentName }}
              </span>
            </div>
            <el-card
              class="box-card"
              v-show="showTree"
              v-clickoutside="handleClose"
            >
              <el-row :gutter="10">
                <el-col :span="24">
                  <el-input
                    size="small"
                    placeholder="请输入部门名称"
                    v-model="searchTreeStr"
                    clearable
                  >
                  </el-input>
                </el-col>
              </el-row>
              <div class="box-card-tree" v-loading="loadTree">
                <el-tree
                  :data="orgs"
                  node-key="id"
                  :default-expand-all="false"
                  :expand-on-click-node="false"
                  :filter-node-method="filterNode"
                  :render-after-expand="false"
                  :props="{
                    children: 'children',
                    label: 'name'
                  }"
                  @node-click="nodeClick"
                  ref="tree"
                >
                </el-tree>
              </div>
              <!-- <el-row :gutter="10" class="text-center">
                <el-button size="small" @click="sureSelect" type="primary"
                  >确定</el-button
                >
                <el-button size="small" @click="showTree = false"
                  >取消</el-button
                >
              </el-row> -->
            </el-card>
            <el-input
              size="small"
              class="search"
              placeholder="输入招商推广人姓名/手机号码"
              prefix-icon="el-icon-search"
              v-model="queryStr"
            ></el-input>
            <el-button
              style="margin-left: 20px"
              size="small"
              icon="el-icon-search"
              type="primary"
              @click="search"
              >查询
            </el-button>
            <!-- <el-button
              style="margin-left: 20px"
              size="small"
              icon="el-icon-refresh"
              @click="refresh"
              >重置
            </el-button> -->
          </el-col>
          <el-col :span="6" class="text-right">
            <el-button
              v-if="hasPermission('investPopularizeManageDownload')"
              size="small"
              type="text"
              @click="downloadExcel"
              class="blue"
            >
              下载批量导入模板
            </el-button>
            <el-form ref="ruleForm" v-form class="ruleForm">
              <el-button
                v-if="hasPermission('investPopularizeManageAdd')"
                size="small"
                icon="el-icon-plus"
                type="primary"
                @click="add"
                >新增
              </el-button>
            </el-form>
            <el-button
              v-if="hasPermission('investPopularizeManagebatchExport')"
              size="small"
              icon="el-icon-back"
              type="primary"
              @click="importExcel"
              >批量导入
            </el-button>
          </el-col>
        </el-row>
      </el-header>
      <el-main class="min-height-500">
        <el-table size="mini" :data="tableData" border v-loading="loading">
          <el-table-column label="序号" type="index" width="50">
          </el-table-column>
          <el-table-column
            prop="promoterAccount"
            label="工号"
          ></el-table-column>
          <el-table-column prop="promoterName" label="姓名"></el-table-column>
          <el-table-column
            prop="promoterMobile"
            label="手机号"
          ></el-table-column>
          <el-table-column
            prop="customerNumber"
            label="推荐客户数"
          ></el-table-column>
          <el-table-column prop="promoterDepartmentName" label="所属部门">
            <template slot-scope="scope">
              {{ scope.row.promoterDepartmentName }}
            </template>
          </el-table-column>
          <el-table-column label="操作">
            <template slot-scope="scope">
              <el-popover
                v-if="hasPermission('investPopularizeManageQRCode')"
                placement="bottom"
                width="200"
                class="margin-right"
                trigger="click"
                :ref="`popover-${scope.row.id}`"
                @show="showPopover(scope.row)"
              >
                <el-button size="mini" type="text" slot="reference">
                  二维码
                </el-button>
                <div class="text-center">
                  <p class="text-right">
                    <i class="el-icon-close" @click="cancelBtn(scope)"></i>
                  </p>
                  <div
                    class="imgStyle"
                    :id="'qrCode' + scope.row.id"
                    v-loading="loadImg"
                  >
                    <vue-qr
                      :logoSrc="logo"
                      :text="codeUrl"
                      :size="300"
                      :logoScale="0.2"
                      :margin="0"
                      :logoMargin="2"
                    ></vue-qr>
                  </div>
                  <p>
                    <el-button
                      size="mini"
                      type="primary"
                      @click="rebuild(scope.row)"
                    >
                      重新生成
                    </el-button>
                    <el-button
                      size="mini"
                      type="success"
                      @click="downLoad('qrCode' + scope.row.id, scope.row)"
                    >
                      下载
                    </el-button>
                  </p>
                </div>
              </el-popover>
              <el-button
                v-if="hasPermission('investPopularizeManageEdit')"
                size="mini"
                type="text"
                class="margin-right"
                @click="handleEdit(scope.row.id)"
                >编辑</el-button
              >
              <el-popconfirm
                v-if="hasPermission('investPopularizeManageDelete')"
                @confirm="handleDelete(scope.row.id)"
                title="删除后不可恢复，且推荐客户数清零，请确认是否继续删除?"
                confirmButtonText="确认"
                cancelButtonText="取消"
              >
                <el-button size="mini" type="text" slot="reference"
                  >删除</el-button
                >
              </el-popconfirm>
            </template>
          </el-table-column>
        </el-table>
      </el-main>
      <el-footer height="50px">
        <el-row type="flex" justify="end">
          <el-pagination
            small
            :disabled="loading"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="params.pageBean.page"
            :page-sizes="[10, 15, 20, 25, 30]"
            :page-size="params.pageBean.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
          ></el-pagination>
        </el-row>
      </el-footer>
      <!-- 二维码 -->
      <InvestPopularizeManageQrCode></InvestPopularizeManageQrCode>
      <EipUserSelector
        class="EipUserSelector"
        :single="true"
        :isDialog="true"
        :resultArray="true"
        @onConfirm="onConfirm"
        ref="EipUserSelector"
      ></EipUserSelector>
      <input
        type="file"
        accept="xlsx/xls"
        name="file"
        v-show="false"
        ref="fileToUpload"
        @change="fileSelected"
      />
    </el-container>
  </div>
</template>

<script>
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import UCSelectorOrg from "@/components/dialog/UCSelectorOrg.vue";
import EipUserSelector from "@/components/eipControl/selector/EipUserSelector.vue";
import CurrentUser from "@/currentUser.js";
import req from "@/request.js";
import { saveAs } from "file-saver";
import qrCodeManage from "@/api/qrCodeManage";
import InvestPopularizeManageQrCode from "@/components/assp/customer/InvestPopularizeManageQrCode.vue";
import vueQr from "vue-qr";
import utils from "@/hotent-ui-util.js";
import Permission from "@/mixins/permission.js";
export default {
  name: "investPopularizeManage",
  mixins: [Permission],
  components: {
    InvestPopularizeManageQrCode,
    vueQr,
    UCSelectorOrg,
    EipUserSelector
  },
  data() {
    return {
      orgs: [],
      searchTreeStr: "",
      departmentName: "全部",
      department: "",
      showTree: false,
      loadTree: true,
      showQr: true,
      queryCategory: "all",
      queryStr: "",
      categoryList: [],
      logo: require("@/assets/logo.jpg"),
      codeUrl: "",
      tableData: [],
      loading: true,
      isPhone: false,
      loadImg: false,
      total: 0,
      params: {
        pageBean: {
          page: 1,
          pageSize: 10,
          total: 0
        },
        querys: [
          {
            property: "deleted_",
            value: 0,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ]
      }
    };
  },
  watch: {
    queryStr: function(newVal, oldVal) {
      if (newVal) {
        let reg = new RegExp(/^[0-9]*$/);
        this.isPhone = reg.test(newVal);
      } else {
        this.isPhone = false;
      }
      if (newVal != oldVal) {
        this.setParams(newVal);
      }
    },
    searchTreeStr(val) {
      this.$refs.tree.filter(val);
    }
  },
  directives: {
    clickoutside: {
      bind: function(el, binding, vnode) {
        document.body.addEventListener("click", event => {
          if (!(el == event.target || el.contains(event.target))) {
            vnode.context[binding.expression](event);
          }
        });
      },
      unbind: function(el) {
        document.body.removeEventListener("click", el.event);
      }
    }
  },
  mounted() {
    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      let categoryList = res["categoryKey"];
      let obj = CurrentUser.getCategoryList(categoryList, true);
      this.categoryList = [{ name: "全部", key: "all" }];
      this.categoryList = this.categoryList.concat(obj.showCategoryList);
    });
    this.pageFind();
    this.loadOrgTree();
  },
  methods: {
    handleClose(e) {
      if (e.target.className != "tree-box") {
        this.showTree = false;
      }
    },
    handleRemove(e) {
      window.event ? (window.event.cancelBubble = true) : e.stopPropagation();
      this.queryCategory = "all";
      this.departmentName = "全部";
      this.setParams(this.queryStr);
      this.pageFind();
    },
    orgConfirm(data) {
      this.queryCategory = data[0].id;
      this.setParams(this.queryStr);
      this.pageFind();
    },
    onConfirm(arr, name) {
      let obj = arr[0];
      let params = {
        id: "",
        promoterAccount: obj.account,
        promoterName: obj.name,
        promoterId: obj.id,
        promoterMobile: obj.mobile,
        promoterDepartment: obj.departmentId,
        promoterDepartmentId: obj.departmentId,
        promoterDepartmentName: obj.departmentName
      };
      qrCodeManage.listSave(params).then(res => {
        if (res.data.state) {
          this.$message({
            type: "success",
            message: res.data.message
          });
          this.pageFind();
        }
      });
    },
    setParams(newVal) {
      if (this.isPhone && this.queryCategory == "all") {
        this.params = {
          pageBean: {
            page: 1,
            pageSize: 10,
            total: 0
          },
          querys: [
            {
              property: "deleted_",
              value: 0,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            },
            {
              property: "promoter_mobile_",
              value: newVal,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            }
          ]
        };
      } else if (this.isPhone && this.queryCategory != "all") {
        this.params = {
          pageBean: {
            page: 1,
            pageSize: 10,
            total: 0
          },
          querys: [
            {
              property: "deleted_",
              value: 0,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            },
            {
              property: "promoterDepartmentId",
              value: this.queryCategory,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            },
            {
              property: "promoter_mobile_",
              value: newVal,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            }
          ]
        };
      } else if (!this.isPhone && this.queryCategory == "all" && newVal) {
        this.params = {
          pageBean: {
            page: 1,
            pageSize: 10,
            total: 0
          },
          querys: [
            {
              property: "deleted_",
              value: 0,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            },
            {
              property: "promoter_name_",
              value: newVal,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            }
          ]
        };
      } else if (!this.isPhone && this.queryCategory != "all" && newVal) {
        this.params = {
          pageBean: {
            page: 1,
            pageSize: 10,
            total: 0
          },
          querys: [
            {
              property: "deleted_",
              value: 0,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            },
            {
              property: "promoterDepartmentId",
              value: this.queryCategory,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            },
            {
              property: "promoter_name_",
              value: newVal,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            }
          ]
        };
      } else if (!this.isPhone && this.queryCategory == "all" && !newVal) {
        this.params = {
          pageBean: {
            page: 1,
            pageSize: 10,
            total: 0
          },
          querys: [
            {
              property: "deleted_",
              value: 0,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            }
          ]
        };
      } else if (!this.isPhone && this.queryCategory != "all" && !newVal) {
        this.params = {
          pageBean: {
            page: 1,
            pageSize: 10,
            total: 0
          },
          querys: [
            {
              property: "deleted_",
              value: 0,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            },
            {
              property: "promoterDepartmentId",
              value: this.queryCategory,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            }
          ]
        };
      }
    },
    cancelBtn(scope) {
      scope._self.$refs[`popover-${scope.row.id}`].doClose();
    },
    showPopover(obj) {
      if (process.env.NODE_ENV == "development") {
        this.codeUrl = `https://aiuat.oppein.com/invest/#/?promoterId=${
          obj.promoterId
        }&visitTime=${new Date().getTime()}`;
      } else if (process.env.NODE_ENV == "pre_production") {
        this.codeUrl = `https://aiver.oppein.com/invest/#/?promoterId=${
          obj.promoterId
        }&visitTime=${new Date().getTime()}`;
      } else if (process.env.NODE_ENV == "production") {
        this.codeUrl = `https://ai.oppein.com/invest/#/?promoterId=${
          obj.promoterId
        }&visitTime=${new Date().getTime()}`;
      }
    },
    // 二维码重新生成
    rebuild(obj) {
      this.loadImg = true;
      let _this = this;
      setTimeout(function() {
        _this.showPopover(obj);
        _this.loadImg = false;
      }, 500);
    },
    // 二维码下载
    downLoad(id, obj) {
      let oQrcode = document.getElementById(id).getElementsByTagName("img")[0];
      let url = oQrcode.src;
      let a = document.createElement("a");
      let event = new MouseEvent("click");
      // 下载图名字
      a.download = obj.promoterName
        ? `${obj.promoterName}招商推广二维码`
        : "二维码";
      a.href = url;
      a.click();
      this.$message({
        message: "正在进行下载保存",
        type: "success"
      });
    },
    handleSizeChange(size) {
      //每页下拉显示数据
      this.params.pageBean.pageSize = size;
      this.pageFind();
    },
    handleCurrentChange(currentPage) {
      //点击第几页
      this.params.pageBean.page = currentPage;
      this.pageFind();
    },
    pageFind() {
      this.loading = true;
      qrCodeManage
        .listJson(this.params)
        .then(res => {
          if (res.data) {
            this.tableData = res.data.rows;
            this.total = res.data.total;
          }
          this.loading = false;
        })
        .catch(() => {
          this.loading = false;
        });
    },
    search() {
      this.pageFind();
    },
    // 重置
    refresh() {
      this.params = {
        pageBean: {
          page: 1,
          pageSize: 10,
          total: 0
        },
        querys: [
          {
            property: "deleted_",
            value: 0,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ]
      };
      this.queryCategory = "all";
      this.queryStr = "";
      this.departmentName = "全部";
      this.pageFind();
    },
    // 新增
    add() {
      this.$refs.EipUserSelector.$children[0].showDialog();
      // this.$router.push("/investPopularizeManageAdd");
    },
    // 下载模板
    downloadExcel() {
      var sUrl = window.location.origin + "/excel/investImportTemplate.xlsx";
      saveAs(sUrl, "招商推广人导入模板.xlsx");
    },
    // 导入列表
    importExcel() {
      this.$refs.fileToUpload.value = "";
      this.$refs.fileToUpload.click();
    },
    fileSelected() {
      var file = this.$refs.fileToUpload.files[0];
      var array = file.name.split(".");
      var ext = array[array.length - 1].toLocaleLowerCase();
      if (ext != "xlsx" && ext != "xls") {
        this.$message.error("请上传xlsx或xls文件");
        return;
      }
      let url = `${
        req.getContext().bpmRunTime
      }/investment/opCustomerPromoter/v1/excelImport`;
      var formData = new FormData();
      formData.append("file", file);
      req.post(url, formData, "multipart/form-data").then(res => {
        if (res.data.state) {
          this.$message.success(res.data.message);
          this.pageFind();
        }
      });
    },
    handleEdit(id) {
      this.$router.push("/investPopularizeManageEdit?id=" + id);
    },
    handleDelete(id) {
      this.loading = true;
      qrCodeManage
        .listDelete({ id: id })
        .then(res => {
          if (res.data.state) {
            this.$message({
              type: "success",
              message: res.data.message
            });
            this.pageFind();
          }
          this.loading = false;
        })
        .catch(() => {
          this.loading = false;
        });
    },
    // 组织树
    loadOrgTree() {
      this.loadTree = true;
      let querys = {
        orgType: "OPPEIN",
        type: "department"
      };
      this.$http
        .post(
          "${ucenterapi}/internal/org/getOrganizationalStructureList",
          querys
        )
        .then(rep => {
          let departmentList = utils.tile2nest(
            rep.data.data.departmentList,
            "id",
            "superiorId",
            "children"
          );
          this.orgs = [
            {
              name: "欧派家居集团",
              id: "-1",
              superiorId: "-1",
              children: departmentList
            }
          ];
          this.loadTree = false;
        })
        .catch(function(error) {
          this.loadTree = false;
        });
    },
    nodeClick(data, node) {
      if (node.isLeaf) {
        this.department = data;
        this.departmentName = data.name;

        this.showTree = false;
        this.queryCategory = this.department.id;
        this.setParams(this.queryStr);
        this.pageFind();
        this.searchTreeStr = "";
        this.loadOrgTree();
      } else {
        this.department = "";
        this.departmentName = "全部";
      }
    },
    filterNode(value, data) {
      if (!value) return true;
      return data.name.indexOf(value) !== -1;
    },
    sureSelect() {
      if (this.department) {
        this.showTree = false;
        this.queryCategory = this.department.id;
        this.setParams(this.queryStr);
        this.pageFind();
        this.searchTreeStr = "";
        this.loadOrgTree();
      } else {
        this.$message({
          type: "success",
          message: "请选择正确的部门！"
        });
      }
    }
  }
};
</script>
<style scoped>
.header {
  height: 34px;
}
.search {
  width: 240px;
  margin-left: 20px;
}
.text-right {
  text-align: right;
}
.text-center {
  text-align: center;
}
.margin-right {
  margin-right: 10px;
}
.imgStyle {
  width: 200px;
  height: 200px;
}
.imgStyle img {
  width: 100%;
  height: 100%;
}
.imgStyle + p {
  margin: 10px 0 0 0;
  text-align: center;
}
p.text-right {
  margin: 0;
}
p.text-right i {
  cursor: pointer;
  vertical-align: top;
}
.blue.el-button {
  color: #34a7fe;
}
.ruleForm {
  display: inline-block;
  margin: 0 10px;
}
.uCSelectorOrg {
  width: 300px;
  display: inline-block;
}
.box-card {
  position: absolute;
  left: 60px;
  width: 320px;
  /* height: 400px; */
  z-index: 99;
  background: white;
  overflow: hidden;
}
.box-card .box-card-tree {
  width: 100%;
  max-height: 300px;
  overflow: auto;
}
.min-height-500 {
  min-height: 500px;
}
.tree-box {
  display: inline-block;
  width: 300px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  height: 30px;
  line-height: 28px;
  padding: 0 10px;
  vertical-align: top;
  color: #c0c4cc;
  position: relative;
  cursor: pointer;
}
.tree-box:after {
  content: "";
  border: 7px solid transparent;
  border-top-color: #dcdfe6;
  position: absolute;
  right: 10px;
  bottom: 4px;
  margin-top: -20px;
}
.tree-box.black {
  color: #606266;
}
.tree-box i {
  background-color: #c0c4cc;
}
.tree-box .el-tag .el-icon-close::before {
  line-height: 17px;
}
</style>
