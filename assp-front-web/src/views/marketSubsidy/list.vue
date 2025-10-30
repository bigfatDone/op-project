<template>
  <div class="acticity-list">
    <div class="buttonSection">
      <search-area
        :params.sync="searchParams"
        :paramsConfig="paramsConfig"
        @handle-search="search"
        @handle-select="handleSelect"
        :showSearchBtn="true"
        ref="searchArea"
      >
        <template v-slot:button>
          <el-button
            type="primary"
            @click="handleClick(null, 'add')"
            v-if="hasPermission('assp_subsidy_add_project')"
            >+ 创建补贴项目</el-button
          >
        </template>
      </search-area>
    </div>
    <div class="activeTable">
      <op-table :data="tableData" table-id="project" route-name-id>
        <op-column
          v-for="column in tableHeader"
          :key="column.prop"
          :type="column.type"
          :width="column.width"
          :label="column.label"
          :template="column.template"
          :tooltip-template="column.tooltipTemplate"
          :prop="column.prop"
          :fixed="column.fixed"
          :show-tooltip="column.showTooltip"
        ></op-column>
        <op-column
          label="操作"
          fixed="right"
          :width="420"
          init-displayed-column
        >
          <template slot-scope="scope">
            <el-dropdown
              v-if="
                scope.row !== 2 && hasPermission('assp_subsidy_update_form')
              "
            >
              <span class="el-dropdown-link">
                <el-upload
                  action=""
                  :show-file-list="false"
                  :auto-upload="false"
                  :on-change="file => importJSON(file, scope.row)"
                  style="margin-right: 8px;"
                >
                  <el-button slot="trigger" size="mini" type="text"
                    >更新表单<i class="el-icon-arrow-down el-icon--right"></i
                  ></el-button>
                </el-upload>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item>
                  <el-button type="text" @click="exportJSON(scope.row)"
                    >下载JSON</el-button
                  >
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
            <el-button
              @click="handleClick(scope.row, 'view')"
              type="text"
              size="small"
            >
              查看
            </el-button>
            <el-button
              @click="handleClick(scope.row, 'audit')"
              type="text"
              size="small"
              v-if="
                scope.row.status == 1 &&
                  hasPermission('assp_subsidy_handle_project')
              "
            >
              审核
            </el-button>
            <!-- <el-button
              @click="handleClick(scope.row, 'audit')"
              type="text"
              size="small"
              v-if="
                scope.row.status == 3 &&
                  hasPermission('assp_subsidy_handle_project')
              "
            >
              审批
            </el-button> -->
            <el-button
              type="text"
              size="small"
              @click="handleClick(scope.row, 'edit')"
              v-else-if="
                scope.row.status != 1 &&
                  hasPermission('assp_subsidy_edit_project')
              "
              >修改</el-button
            >
            <el-button
              type="text"
              size="small"
              @click="handleClickFlow(scope.row, 'edit')"
              v-if="hasPermission('assp_subsidy_edit_flow')"
              >设置审批流程</el-button
            >
            <el-button
              type="text"
              size="small"
              @click="handleClickJump(scope.row)"
              v-if="hasPermission('assp_subsidy_show_version')"
              >全部版本</el-button
            >
            <el-button
              type="text"
              size="small"
              @click="handleEditApprove(scope.row)"
              v-if="hasPermission('assp_subsidy_edit_approver')"
              >编辑审核人</el-button
            >
            <!-- <el-button
              @click="handleCopyClick(scope.row, 'changeStatus')"
              type="text"
              size="small"
            >
              复制
            </el-button> -->
            <el-button
              type="text"
              size="small"
              @click="handleClickDelete(scope.row)"
              v-if="
                scope.row.status === 0 &&
                  hasPermission('assp_subsidy_delete_flow')
              "
              >删除草稿</el-button
            >
          </template>
        </op-column>
      </op-table>
      <el-pagination
        @size-change="getLists()"
        @current-change="getLists()"
        :current-page.sync="params.pageBean.page"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="params.pageBean.pageSize"
        :total="params.pageBean.total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
    <customerServiceRobot sessionAsk="查补贴"></customerServiceRobot>
  </div>
</template>
<script>
import SubsidySelect from "@/components/subsidy/SubsidySelect";
import customerServiceRobot from "@/components/customerServiceRobot/index";
import SearchArea from "@/components/list/SearchArea.vue";
import { getAsspApiParams } from "@/helper";
import Permission from "@/mixins/permission";
import deepmerge from "deepmerge";
import { BUTIE_TYPE } from "@/helper/constant";
import subsidyMarketing from "@/api/subsidyMarketing";
import PageBus from "@/components/eipControl/bus/PageBus.js";

import { defineComponent } from "vue-demi";
import { useMergeClassify } from "./composables/useMergeClassify";
import StartSpecialReport from "@/views/marketSubsidy/components/StartSpecialReport";
import EditApprove from "@/views/marketSubsidy/components/EditApprove";

export default defineComponent({
  mixins: [Permission],
  components: {
    SubsidySelect,
    SearchArea,
    customerServiceRobot
  },
  data() {
    return {
      formKey: "yxhdtb",
      tableData: [],
      params: {
        pageBean: { page: 1, pageSize: 20, total: 0 },
        type: "",
        searchKey: ""
      },
      selectedList: [],
      paramsConfig: [
        {
          formType: "select",
          placeholder: "所属事业部",
          key: "classifyCode",
          type: "base",
          options: []
        },
        {
          formType: "select",
          placeholder: "所属年份",
          key: "year",
          type: "base",
          options: (function() {
            const currentYear = new Date().getFullYear();
            return [
              {
                value: currentYear - 3,
                label: currentYear - 3
              },
              {
                value: currentYear - 2,
                label: currentYear - 2
              },
              {
                value: currentYear - 1,
                label: currentYear - 1
              },
              {
                value: currentYear,
                label: "今年"
              }
            ];
          })()
        },
        {
          formType: "select",
          placeholder: "全部补贴类型",
          key: "subType",
          type: "base",
          options: Object.keys(BUTIE_TYPE).map(key => {
            key = {
              value: key,
              label: BUTIE_TYPE[key]
            };
            return key;
          })
        },
        {
          formType: "input",
          key: "searchKey",
          placeholder: "请输入补贴项目名称关键字",
          type: "base"
        }
      ],
      tableHeader: [
        {
          type: "index",
          label: "序号"
        },
        {
          prop: "projectName",
          label: "补贴项目名称",
          width: 380
        },
        {
          prop: "classifyName",
          label: "所属事业部",
          width: 180
        },
        {
          prop: "typeName",
          label: "补贴类型",
          width: 180
        },
        {
          prop: "status",
          label: "状态",
          width: 80,
          template: (h, props) => {
            // status 0 草稿 1 待确认 2 已审批 3 待审批  4 驳回
            const statusName = {
              0: "草稿",
              1: "待确认",
              2: "已审批",
              3: "待审批",
              4: "驳回"
            };
            const statusColor = {
              0: "green",
              1: "red",
              2: "black",
              3: "red",
              4: "red"
            };
            return h("div", [
              h(
                "span",
                {
                  style: {
                    color: statusColor[props.row.status]
                  }
                },
                statusName[props.row.status]
              )
            ]);
          }
        },
        {
          prop: "versionNo",
          label: "当前版本号",
          width: 120
        },
        {
          prop: "mainversionNo",
          label: "生效版本号",
          width: 120,
          template: (h, props) => {
            const text = props.row.mainProject
              ? props.row.mainProject.versionNo
              : "";
            return h("div", [
              h(
                "el-button",
                {
                  props: {
                    type: "text",
                    size: "small"
                  },
                  on: {
                    click: () => {
                      this.handleClick(props.row, "view", "main");
                    }
                  }
                },
                text
              )
            ]);
          }
        },
        {
          prop: "year",
          label: "所属年份",
          width: 180
        },
        {
          prop: "lastUpdator",
          label: "更新人",
          width: 120
        },
        {
          prop: "auditDt",
          label: "生效时间",
          width: 180
        },
        {
          prop: "creator",
          label: "创建人",
          width: 120
        },
        {
          prop: "createDt",
          label: "创建时间",
          width: 180
        },
        {
          prop: "businessApprover",
          label: "业务确认",
          width: 120
        }
      ],
      searchParams: {},
      classidyLists: [],
      relationshipLists: [],
      loading: false
    };
  },
  setup() {
    const { getProjectMergeClassify, getSortClassify } = useMergeClassify();
    return {
      getProjectMergeClassify,
      getSortClassify
    };
  },
  watch: {
    "searchParams.classifyCode"(val, oldVal) {
      this.searchParams.subType = "";
      if (!val) return;
      this.maintainRelationship().then(res => {
        this.paramsConfig[2].options = res.reduce((prev, next) => {
          if (!prev.some(x => x.value === next.businessType)) {
            prev.push({
              value: next.businessType,
              label: next.businessTypeName
            });
          }
          return prev;
        }, []);
      });
    }
  },
  methods: {
    handleSelectionChange(lists) {
      this.selectedList = lists.map(item => {
        return item.id;
      });
    },
    handleSelect() {},
    search() {
      this.params.pageBean.page = 1;
      this.getLists();
    },
    handleClick(row, type, extra) {
      let query = { id: row && row.id };
      if (extra == "main") {
        query.id = row.mainProject.id;
      }
      console.log(query);
      this.$router.push({
        path: `marketSubsidyDetail/${type}/one/one`,
        query
      });
    },
    handleClickFlow(row) {
      const { id, formKey, defKey } = row;
      let query = { id, formKey, defKey, flowEdit: true };
      this.$router.push({
        path: `marketSubsidyDetail/edit/three/three`,
        query
      });
    },
    handleClickJump(row) {
      const { id, projectKey } = row;
      let query = { id, projectKey };
      this.$router.push({
        path: `marketSubsidyVersionList`,
        query
      });
    },
    async handleEditApprove(row) {
      let user = {
        businessApprover: row.businessApprover,
        businessApproverId: row.businessApproverId,
        groupApprover: row.groupApprover,
        groupApproverId: row.groupApproverId
      };
      let params = await EditApprove({
        approveUser: user,
        id: row.id
      });
      if (params.isEdit) this.getLists();
    },
    handleClickDelete(row) {
      this.$confirm("确定删除该草稿？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.$store
          .dispatch("subsidyMarketing/subsidiesProjectRemove", { ids: row.id })
          .then(res => {
            if (res.status === 200) {
              this.getLists();
              this.$message({
                type: "success",
                message: "删除成功!"
              });
            }
          });
      });
    },
    importJSON(file, row) {
      const _file = file.raw;
      const reader = new FileReader();
      const that = this;
      const { formVersion, formBizTableName, id, projectName } = row;
      reader.readAsText(_file);
      reader.onload = function() {
        subsidyMarketing
          .setProjectDraftFormJSON({
            id: id,
            formBizTableName: "", // 不传 formBizTableName ,不更新修改人信息
            formVersion: formVersion,
            formData: this.result
          })
          .then(res => {
            that.$message.success(`${projectName}：${res.data.message}`);
          })
          .catch(error => {
            that.$message.error(error.message);
          });
      };
    },
    async exportJSON(row) {
      const { id, projectName } = row;
      const res = await this.$store.dispatch(
        "subsidyMarketing/getProjectJson",
        {
          id: id
        }
      );
      this.disabled = false;
      if (res.status) {
        const data = res.data.data;
        const text = data.formData;
        const name = projectName;
        const dataStr = `data:text/json;charset=utf-8,${encodeURIComponent(
          text
        )}`;
        const eleLink = document.createElement("a");
        eleLink.download = `${name}-${new Date().valueOf()}.json`;
        eleLink.style.display = "none";
        eleLink.setAttribute("href", dataStr);
        // 触发点击
        document.body.appendChild(eleLink);
        eleLink.click();
        // 然后移除
        document.body.removeChild(eleLink);
      }
    },
    handleCopyClick(row) {
      console.log(row);
    },
    handleClickAll(type, status) {
      if (this.selectedList.length < 1) {
        return false;
      }
      let params = {
        ids: this.selectedList
      };
      if (type === "del") {
        params.deleted = 1;
        this.$confirm("删除后不可恢复，请确认是否继续删除?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
          .then(() => {
            sentRequest();
          })
          .catch(() => {});
      } else {
        params.status = status === 1 ? 1 : 0;
        this.$confirm("是否更改状态?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
          .then(() => {
            sentRequest();
          })
          .catch(() => {});
      }
      let _this = this;
      function sentRequest() {
        _this.$store
          .dispatch("subsidyMarketing/updateOneColumn", params)
          .then(res => {
            if (res.status === 200) {
              let resText = type === "del" ? "删除" : "修改状态";
              _this.$message.success(`${resText}成功`);
              _this.getLists();
            }
          })
          .catch({});
      }
    },
    getLists() {
      this.loading = true;
      let param = JSON.parse(JSON.stringify(this.searchParams));
      let postData = {};
      if (param.classifyCode) {
        postData.classifyCodeList = [param.classifyCode];
      } else {
        postData.classifyCodeList = this.paramsConfig[0].options.map(
          item => item.value
        );
      }
      if (param.year) postData.year = param.year;
      postData.type = param.subType;
      postData.searchKey = param.searchKey;
      postData.pageBean = {
        page: this.params.pageBean.page,
        pageSize: this.params.pageBean.pageSize
      };
      subsidyMarketing.subsidiesProjectList(postData).then(res => {
        if (res.status) {
          let data = res.data;
          this.loading = false;
          this.tableData = data.rows;
          this.params.pageBean.total = data.total;
        }
      });
    },
    linktoDetailList(row) {
      this.$router.push({
        path: "/supervisorDetailList",
        query: { id: row.id }
      });
    },
    // 获取维护关系
    maintainRelationship() {
      const postData = {
        groupRelation: "AND",
        params: {},
        querys: [
          {
            property: "TYPE",
            value: 1,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ],
        sorter: [
          {
            direction: "ASC",
            property: "id"
          }
        ]
      };
      if (this.searchParams.classifyCode) {
        postData.querys.push(
          getAsspApiParams(
            "businessOnlineId",
            this.searchParams.classifyCode,
            "main",
            "EQUAL",
            "AND"
          )
        );
      }
      return new Promise((resolve, reject) => {
        this.$store
          .dispatch("subsidyMarketing/shopFlowSelectListJson2", postData)
          .then(res => {
            if (res.status === 200) {
              resolve(res.data.rows);
            }
          });
      });
    },
    async getPermissionLineCo() {
      const res1 = await this.maintainRelationship();
      let relationshipLine = new Set();
      res1.map(item => {
        relationshipLine.add(item.businessOnlineId);
      });
      const res = await subsidyMarketing.getPermissionLineCo();
      if (res.status) {
        const options = res.data
          .filter(item => {
            return relationshipLine.has(item.belongMarketClassify);
          })
          .map(item => {
            item = {
              value: item.belongMarketClassify,
              label: item.belongDepartmentName || item.name
            };
            return item;
          });
        this.paramsConfig[0].options = this.getSortClassify(
          this.getProjectMergeClassify(options)
        );
      }
    }
  },
  activated() {
    if (this.paramsConfig[0].options.length > 0) {
      this.getLists();
    }
  },
  created() {
    this.getPermissionLineCo().then(() => {
      this.getLists();
    });
    PageBus.$on("listPage", () => {
      this.search();
    });
  }
});
</script>
<style lang="scss" scoped>
.tableSeciton {
  margin-top: 30px;
  margin-bottom: 30px;
}
// ::v-deep {
//   .el-pagination {
//     text-align: right;
//   }
// }
</style>
