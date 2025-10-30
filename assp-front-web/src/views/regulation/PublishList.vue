<template>
  <div class="acticity-list">
    <div class="buttonSection">
      <div class="title">OA导航:</div>
      <el-row :gutter="20">
        <template v-for="(item, index) in paramsConfigOA">
          <el-col
            :span="item.span || 7"
            :key="index"
            v-if="
              item.type === 'base' || (isShowAdvance && item.type === 'advance')
            "
          >
            <el-select
              style="width:100%;"
              size="small"
              :clearable="
                item.isClearable === undefined ? true : item.isClearable
              "
              @change="handleSelect($event, item.key)"
              v-model="searchParams[item.key]"
              :placeholder="item.placeholder"
              :disabled="item.disabled"
              v-if="item.formType === 'select'"
            >
              <el-option
                v-for="item in item.options"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
            <el-select
              v-else-if="item.formType === 'selectorOrgTree'"
              ref="elOrgSelect"
              style="width:100%;"
              size="small"
              v-model="searchParams[item.key]"
              multiple
              :placeholder="item.placeholder"
              @focus="showUCSelectorOrgTree(item.key)"
              clearable
              collapse-tags
              class="select-service"
            >
              <el-option
                v-for="item in deptList[item.key]"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              >
              </el-option>
            </el-select>
          </el-col>
        </template>
        <el-button
          type="warning"
          size="small"
          @click="isShowAdvance = !isShowAdvance"
          >{{ isShowAdvance ? "收起" : "展开" }}</el-button
        >
      </el-row>
    </div>
    <div class="buttonSection">
      <div class="title">ASSP筛选:</div>
      <el-row :gutter="20">
        <template v-for="(item, index) in paramsConfig">
          <el-col :span="item.span || 7" :key="index">
            <el-select
              style="width:100%;"
              size="small"
              :clearable="
                item.isClearable === undefined ? true : item.isClearable
              "
              @change="handleSelect($event, item.key)"
              v-model="searchParams[item.key]"
              :placeholder="item.placeholder"
              :disabled="item.disabled"
              :multiple="item.multiple"
              :collapse-tags="item.collapseTags"
              v-if="item.formType === 'select'"
            >
              <el-option
                v-for="item in item.options"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
            <el-input
              size="small"
              clearable
              v-model="searchParams[item.key]"
              :placeholder="item.placeholder"
              v-if="item.formType === 'input'"
            ></el-input>
          </el-col>
        </template>
        <el-button type="warning" size="small" @click="search">查询</el-button>
      </el-row>
    </div>
    <div class="activeTable">
      <el-table
        :data="tableData"
        :row-class-name="addRowClass"
        border
        v-loading="loading"
        :max-height="maxHeight"
        size="mini"
        class="regulation-table"
        style="width: 100%"
      >
        <template v-for="(col, colIndex) in tableHead">
          <el-table-column
            v-if="col.type === 'index'"
            :key="colIndex"
            type="index"
            width="40"
          >
          </el-table-column>
          <el-table-column
            v-else-if="col.label === '制度名称'"
            :key="colIndex"
            :label="col.label"
            :width="col.width"
          >
            <template slot-scope="scope">
              <el-button type="text" @click="toDetail(scope.row)">
                <el-tooltip :content="scope.row[col.prop]" placement="top">
                  <span v-if="scope.row[col.prop].length <= 30">{{
                    scope.row[col.prop]
                  }}</span>
                  <span v-else>{{ scope.row[col.prop].slice(0, 30) }}...</span>
                </el-tooltip>
              </el-button>
            </template>
          </el-table-column>
          <el-table-column
            v-else-if="col.label === '是否废除'"
            :key="colIndex"
            :label="col.label"
            :width="col.width"
          >
            <template slot-scope="scope">
              {{ !scope.row[col.prop] ? "是" : "否" }}
            </template>
          </el-table-column>
          <el-table-column
            v-else-if="col.label === '发布人'"
            :key="colIndex"
            :label="col.label"
            :width="col.width"
          >
            <template slot-scope="scope">
              <span v-if="scope.row.status"> {{ scope.row[col.prop] }} </span>
            </template>
          </el-table-column>
          <el-table-column
            v-else-if="col.label === '状态'"
            :key="colIndex"
            :label="col.label"
            :width="col.width"
          >
            <template slot-scope="scope">
              <span v-if="scope.row[col.prop] === 1">已发布</span>
              <span v-else style="color:#f41919">未发布</span>
            </template>
          </el-table-column>
          <el-table-column
            v-else
            :key="colIndex"
            :label="col.label"
            :prop="col.prop"
            :width="col.width"
          >
          </el-table-column>
        </template>
        <el-table-column label="操作" width="160" fixed="right">
          <template slot-scope="scope">
            <div
              v-if="
                scope.row.contentStatus &&
                  hasPermission('regulation_operation') &&
                  hasRolePermission(scope.row)
              "
            >
              <el-button
                v-if="scope.row.published"
                type="text"
                size="mini"
                @click="onPublish(scope.row)"
                >编辑</el-button
              >
              <el-button
                v-if="!scope.row.published"
                type="text"
                size="mini"
                @click="onPublish(scope.row)"
                >发布</el-button
              >
              <el-button
                type="text"
                size="mini"
                v-if="scope.row.status"
                @click="onIsPublish(scope.row, 0)"
                >下线</el-button
              >
              <el-button
                type="text"
                size="mini"
                v-if="!scope.row.status && scope.row.published"
                @click="onIsPublish(scope.row, 1)"
                >上线</el-button
              >
            </div>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        @size-change="getLists"
        @current-change="getLists"
        :current-page.sync="params.pageBean.page"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="params.pageBean.pageSize"
        :total="params.pageBean.total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
    <uC-selector-org-tree
      v-if="orgDialog"
      :currentKey="currentKey"
      @onConfirm="orgConfirm"
      ref="UCSelectorOrgTree"
    ></uC-selector-org-tree>
  </div>
</template>
<script>
import SubsidySelect from "@/components/subsidy/SubsidySelect";
import SearchArea from "@/components/list/SearchArea.vue";
import { getAsspApiParams } from "@/helper";
import Permission from "@/mixins/permission";
import UCSelectorOrgTree from "@/components/dialog/UCSelectorOrgTree.vue";

export default {
  mixins: [Permission],
  components: {
    UCSelectorOrgTree,
    SubsidySelect,
    SearchArea
  },
  data() {
    return {
      maxHeight: 400,
      currentKey: "",
      orgDialog: true,
      formKey: "yxhdtb",
      tableData: [],
      params: {
        pageBean: { page: 1, pageSize: 20, total: 0, showTotal: true },
        querys: []
      },
      isShowAdvance: false,
      selectedList: [],
      deptList: {
        auth_dept_code: [],
        under_dept: []
      },
      paramsConfigOA: [
        {
          formType: "select",
          placeholder: "全部分级",
          key: "level_code",
          type: "base",
          defVal: "",
          options: []
        },
        {
          formType: "select",
          placeholder: "全部分类",
          key: "class_code",
          type: "base",
          options: []
        },
        {
          formType: "select",
          placeholder: "全部事业群",
          key: "line_code",
          type: "base",
          options: []
        },
        // {
        //   formType: "selectorOrgTree",
        //   placeholder: "全部发布部门",
        //   key: "auth_dept_code",
        //   type: "advance",
        //   options: []
        // },
        // {
        //   formType: "selectorOrgTree",
        //   placeholder: "全部归口管理部门",
        //   key: "under_dept",
        //   type: "advance",
        //   options: []
        // },
        {
          formType: "select",
          placeholder: "是否废除",
          key: "content_status",
          type: "advance",
          options: [
            {
              label: "是",
              value: "0"
            },
            {
              label: "否",
              value: "1"
            }
          ]
        }
      ],
      paramsConfig: [
        // {
        //   formType: "select",
        //   placeholder: "全部制度类型",
        //   key: "type",
        //   type: "base",
        //   defVal: "",
        //   options: [
        //     {
        //       label: "集团通用发布",
        //       value: "集团通用发布"
        //     },
        //     {
        //       label: "事业部发布",
        //       value: "事业部发布"
        //     }
        //   ]
        // },
        // {
        //   formType: "select",
        //   placeholder: "全部事业部",
        //   key: "classify_sales_id",
        //   type: "base",
        //   multiple: true,
        //   collapseTags: true,
        //   options: []
        // },
        {
          formType: "select",
          placeholder: "全部发布状态",
          key: "status",
          type: "base",
          options: [
            {
              label: "已发布",
              value: "1"
            },
            {
              label: "未发布",
              value: "0"
            }
          ]
        },
        {
          formType: "select",
          placeholder: "全部发布年份",
          key: "year",
          type: "base",
          options: []
        },
        {
          formType: "input",
          key: "title",
          placeholder: "请输入制度标题关键字",
          type: "base",
          span: 7,
          canSearch: true
        }
      ],
      searchParams: {},
      classidyLists: [],
      relationshipLists: [],
      loading: false,
      tableHead: [
        {
          label: "序号",
          type: "index"
        },
        {
          label: "制度名称",
          prop: "title",
          width: 430
        },

        {
          label: "制度编码",
          prop: "instCoding",
          width: 160
        },
        {
          label: "修订版次",
          prop: "editVer"
        },
        {
          label: "制度分类",
          prop: "classFullName",
          width: 280
        },
        {
          label: "制度分级",
          prop: "levelName"
        },
        {
          label: "事业群",
          prop: "lineName"
        },
        {
          label: "编制部门",
          prop: "authDeptName",
          width: 180
        },
        // {
        //   label: "归口管理部门",
        //   prop: "underDept",
        //   width: 160
        // },
        {
          label: "是否废除",
          prop: "contentStatus"
        },
        {
          label: "发布类型",
          prop: "type",
          width: 120
        },
        {
          label: "所属营销线",
          prop: "classifySalesName",
          width: 160
        },
        {
          label: "发布年份",
          prop: "year"
        },
        {
          label: "状态",
          prop: "status",
          width: 80
        },
        {
          label: "发布人",
          prop: "publisher",
          width: 80
        }
      ]
    };
  },
  watch: {},
  methods: {
    hasRolePermission(row) {
      const userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
      const authorities = userInfo.authorities.extractByKey("authority").join();
      // 行政制度管理员 超级管理员和运维管理员 可操作所有制度
      if (
        authorities.includes("regulationManager") ||
        authorities.includes("asspAdmin") ||
        authorities.includes("asspSysAdmin")
      ) {
        return true;
      }
      // 事业部制度管理员：制度分级=公司级，有操作按钮
      if (
        authorities.includes("DocumentMarketAdmin") &&
        row.levelName === "公司级"
      ) {
        return true;
      }
      // 集团制度管理员：制度分级=集团级，有操作按钮
      if (
        authorities.includes("DocumentGroupAdmin") &&
        row.levelName === "集团级"
      ) {
        return true;
      }
    },
    addRowClass({ row }) {
      if (!row.contentStatus) {
        return "color-gray";
      }
    },
    orgConfirm(data, name, key) {
      this.searchParams[key] = [];
      this.deptList[key] = this.deptList[key].concat(data);
      data.forEach(item => {
        if (key === "under_dept") {
          this.searchParams[key].push(item.name);
        } else {
          this.searchParams[key].push(item.id);
        }
      });
      this.orgDialog = false;
    },
    showUCSelectorOrgTree(key) {
      this.orgDialog = true;
      this.currentKey = key;
      setTimeout(() => {
        // this.$refs.elOrgSelect.blur();
        this.$refs.UCSelectorOrgTree.showDialog();
      }, 300);
    },
    handleSelect(event, key) {
      if (key === "type") {
        // this.searchParams.classify_sales_id = "";
        this.$set(this.searchParams, "classify_sales_id", []);
        if (!event) {
          this.paramsConfig[1].options = [];
        } else {
          this.$http
            .get("${portal}/assp/institution/v1/getLineTreeList", {
              type: event
            })
            .then(res => {
              if (res.status) {
                this.paramsConfig[1].options = res.data.rows.reduce(
                  (prev, cur) => {
                    cur.label = cur.name;
                    cur.value = cur.belongMarketClassify;
                    prev.push(cur);
                    return prev;
                  },
                  []
                );
              }
            })
            .catch(err => {
              console.log(err);
            });
        }
      }
    },
    toDetail(row) {
      this.$router.push({
        name: "PublishDetailView",
        query: {
          id: row.id,
          formKey: "jtzdfb",
          boAlias: "zdfb"
        }
      });
    },
    onPublish(row) {
      sessionStorage.setItem("regulationDetail", JSON.stringify(row));
      this.$router.push({
        name: "PublishDetail",
        params: {
          action: "add"
        },
        query: {
          id: row.id,
          formKey: "jtzdfb",
          boAlias: "zdfb"
        }
      });
    },
    onIsPublish(row, isPublish) {
      const status = isPublish ? "上线" : "下线";
      const path = isPublish
        ? "${portal}/assp/institution/v1/online"
        : "${portal}/assp/institution/v1/cancelPublish";
      this.$confirm(`此操作将${status}【${row.title}】, 是否继续?`, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          this.$http
            .get(path, {
              id: row.id
            })
            .then(res => {
              if (res.status) {
                this.$message({
                  type: "success",
                  message: "操作成功!"
                });
                this.getLists();
              }
            })
            .catch(err => {
              console.log(err);
            });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: `已取消${status}`
          });
        });
    },
    search() {
      // let querys = [];
      // let param = JSON.parse(JSON.stringify(this.searchParams));
      // for (const key in param) {
      //   if (param[key] !== "") {
      //     querys.push(getAsspApiParams(key, param[key], "main", "LIKE", "AND"));
      //   }
      // }
      // this.params.querys = querys;
      this.getLists();
    },
    getLists() {
      const querys = Object.keys(this.searchParams).reduce((prev, key) => {
        if (
          ["auth_dept_code", "under_dept", "classify_sales_id"].includes(key)
        ) {
          if (this.searchParams[key].length) {
            prev.push({
              property: key,
              value: this.searchParams[key],
              group: "main",
              operation: "IN",
              relation: "AND"
            });
          }
        } else if (this.searchParams[key]) {
          prev.push({
            property: key,
            value: this.searchParams[key],
            group: "main",
            operation: ["title", "year", "type"].includes(key)
              ? "LIKE"
              : "EQUAL",
            relation: "AND"
          });
        }
        return prev;
      }, []);
      const postData = {
        groupRelation: "AND",
        pageBean: this.params.pageBean,
        params: {},
        querys: querys,
        sorter: [
          {
            direction: "ASC",
            property: "id"
          }
        ]
      };
      this.loading = true;
      this.$http
        .post("${portal}/assp/institution/v1/listJson", postData)
        .then(res => {
          console.log(res);
          this.loading = false;
          if (res.status) {
            this.tableData = res.data.data.rows;
            this.tableData.map(item => {
              item.levelName = item.levelName && item.levelName.split("→")[0];
            });
            this.params.pageBean.total = res.data.data.total;
          }
        })
        .catch(err => {
          console.log(err);
        });
    },
    // 获取维护关系
    getOAselectData() {
      var _this = this;
      this.$http
        .get("${portal}/assp/institution/v1/oa/getSelectData")
        .then(res => {
          if (res.status === 200) {
            this.paramsConfigOA[0].options = res.data.data.INSTITUTIONLEVEL.reduce(
              (prev, cur) => {
                cur.label = cur.levelName;
                cur.value = cur.levelCode;
                prev.push(cur);
                return prev;
              },
              []
            );
            this.paramsConfigOA[1].options = res.data.data.INSTITUTIONCLASS.reduce(
              (prev, cur) => {
                cur.label = cur.className;
                cur.value = cur.classCode;
                prev.push(cur);
                return prev;
              },
              []
            );
            this.paramsConfigOA[2].options = res.data.data.INSTITUTIONLINE.reduce(
              (prev, cur) => {
                cur.label = cur.lineName;
                cur.value = cur.lineCode;
                prev.push(cur);
                return prev;
              },
              []
            );
          }
        });
    },
    linktoDetailList(row) {
      this.$router.push({
        path: "/detailList",
        query: { id: row.id }
      });
    },
    setYearOptions() {
      this.paramsConfig = this.paramsConfig.reduce((prev, cur) => {
        if (cur.key === "year") {
          const currentYear = new Date().getFullYear();
          for (let i = currentYear; i >= 2000; i--) {
            cur.options.push({
              label: i + "",
              value: i + ""
            });
          }
        }
        prev.push(cur);
        return prev;
      }, []);
    }
  },
  created() {
    this.getOAselectData();
    this.getLists();
    this.setYearOptions();
    setTimeout(() => {
      if (window.innerHeight) {
        this.maxHeight = window.innerHeight;
      } else if (document.body && document.body.clientHeight) {
        this.maxHeight = document.body.clientHeight;
      }
      this.maxHeight = this.maxHeight - (window !== top ? 125 : 250)
    });
  }
};
</script>
<style lang="scss" scope>
.color-green {
  color: green;
}
.regulation-table {
  .color-gray {
    color: #b2b2b2;
    .el-button {
      color: #b2b2b2;
    }
  }
}
.buttonSection {
  display: flex;
  border: 1px solid #f8f8f8;
  padding: 10px 5px 5px;
  align-items: center;
  .title {
    width: 100px;
    margin: 0;
  }
  .el-row {
    flex: 1;
    .el-col {
      margin-bottom: 5px;
    }
  }
}
.tableSeciton {
  margin-top: 30px;
  margin-bottom: 30px;
}
::v-deep {
  .el-pagination {
    text-align: right;
  }
}
</style>
