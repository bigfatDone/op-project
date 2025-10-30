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
            @click="handleClickAll('changeStatus', 1)"
            v-if="hasPermission('yxxbttb_batch_online')"
            >批量上线</el-button
          >
          <el-button
            type="primary"
            @click="handleClickAll('changeStatus', 0)"
            v-if="hasPermission('yxxbttb_batch_offline')"
            >批量下线</el-button
          >
          <el-button
            type="danger"
            :disabled="disabledBatchDel"
            @click="handleClickAll('del')"
            v-if="hasPermission('yxxbttb_batch_del')"
            >批量删除</el-button
          >
          <el-button
            type="primary"
            @click="handleClick(null, 'add')"
            v-if="hasPermission('yxxbttb_batch_add')"
            >+ 创建活动</el-button
          >
        </template>
      </search-area>
    </div>
    <div class="activeTable">
      <el-table
        :data="tableData"
        border
        v-loading="loading"
        height="70vh"
        style="width: 100%"
        class="tableSeciton"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55"> </el-table-column>
        <el-table-column prop="activityName" label="活动名称" width="200">
        </el-table-column>
        <el-table-column prop="classifyName" label="所属事业部" width="120">
        </el-table-column>
        <el-table-column
          prop="type"
          label="填报类型"
          width="120"
          align="center"
        >
          <template slot-scope="scope">
            <span>{{ scope.row.type | transLateType }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="processName" label="所属流程" width="120">
        </el-table-column>
        <el-table-column
          prop="startDt"
          label="填报开始时间"
          width="160"
          align="center"
        >
        </el-table-column>
        <el-table-column
          prop="endDt"
          label="填报截止时间"
          width="160"
          align="center"
        >
        </el-table-column>
        <el-table-column
          prop="createDt"
          label="创建时间"
          width="160"
          align="center"
        >
        </el-table-column>
        <el-table-column prop="status" label="状态" align="center">
          <template slot-scope="scope">
            <span v-if="scope.row.status === 1">上线</span>
            <span v-else>下线</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="creator"
          label="创建人"
          width="120"
          align="center"
        >
        </el-table-column>
        <el-table-column fixed="right" label="操作" width="300" align="center">
          <template slot-scope="scope">
            <el-button
              type="text"
              size="small"
              @click="linktoDetailList(scope.row)"
              >填报申请明细</el-button
            >
            <el-button
              type="text"
              size="small"
              @click="handleClick(scope.row, 'edit')"
              >编辑</el-button
            >

            <el-button
              v-if="scope.row.status && hasPermission('activityListDownline')"
              @click="handleClick(scope.row, 'changeStatus')"
              type="text"
              size="small"
            >
              下线
            </el-button>
            <el-button
              v-if="!scope.row.status && hasPermission('activityListOnline')"
              @click="handleClick(scope.row, 'changeStatus')"
              type="text"
              size="small"
            >
              上线
            </el-button>
            <el-button
              v-if="hasPermission('activityListDelete')"
              type="text"
              size="small"
              :disabled="scope.row.processType == 1"
              @click="handleClick(scope.row, 'del')"
              >删除</el-button
            >
            <el-button
              type="text"
              size="small"
              v-if="scope.row.type == 6"
              @click="exportInfoList(scope.row)"
              >导出未填</el-button
            >
          </template>
        </el-table-column>
      </el-table>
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
  </div>
</template>
<script>
import SubsidySelect from "@/components/subsidy/SubsidySelect";
import SearchArea from "@/components/list/SearchArea.vue";
import { getAsspApiParams } from "@/helper";
import Permission from "@/mixins/permission";
import deepmerge from "deepmerge";
import subsidyMixin from "./subsidyMixin";
import req from "@/request";
import { downloadFile } from "@/helper/tool";
import { classifySort } from "@/helper/constant";
import dayjs from "dayjs";

export default {
  mixins: [Permission, subsidyMixin],
  components: {
    SubsidySelect,
    SearchArea
  },
  data() {
    return {
      formKey: "yxhdtb",
      disabledBatchDel: false, // 常用活动不能批量删除
      tableData: [],
      params: {
        pageBean: { page: 1, pageSize: 20, total: 0 },
        querys: []
      },
      selectedObj: {},
      selectedList: [],
      paramsConfig: [
        {
          formType: "select",
          placeholder: "所属事业部",
          key: "classify_code",
          type: "base",
          defVal: "",
          options: []
        },
        {
          formType: "select",
          placeholder: "填报类型",
          key: "type",
          type: "base",
          options: []
        },
        {
          formType: "select",
          placeholder: "所属流程",
          key: "process_key",
          type: "base",
          options: []
        },
        {
          formType: "daterange",
          key: "daterange",
          type: "base"
        },
        {
          formType: "input",
          key: "activity_name",
          placeholder: "请输入活动名称",
          type: "base",
          canSearch: true
        }
      ],
      searchParams: {
        type: 1
      },
      classidyLists: [],
      relationshipLists: [],
      loading: false
    };
  },
  watch: {
    "searchParams.classify_code"(val) {
      // if (val) {
      this.searchParams.type = "";
      this.searchParams.inst_status = "";
      this.searchParams.node_id = "";
      this.searchParams.process_key = "";
      this.searchParams.activity_name = "";
      this.searchParams.daterange = "";
      this.maintainRelationship("type");
      // }
    },
    "searchParams.type"(val) {
      // if (val) {
      this.searchParams.inst_status = "";
      this.searchParams.node_id = "";
      this.searchParams.process_key = "";
      this.searchParams.activity_name = "";
      this.searchParams.daterange = "";
      this.maintainRelationship("flow");
      // }
    }
  },
  methods: {
    handleSelectionChange(lists) {
      this.disabledBatchDel = lists.some(item => {
        return item.processType === "1";
      });
      this.selectedList = lists.map(item => {
        return item.id;
      });
    },
    handleSelect(e) {
      this.selectedObj[e.key] = e.value;
      console.log(this.selectedObj);
    },
    search() {
      let querys = [];
      let param = JSON.parse(JSON.stringify(this.searchParams));
      if (param.daterange !== "" && param.daterange !== null) {
        // param.start_dt = param.daterange[0];
        // param.end_dt = param.daterange[1];
        querys.push(
          getAsspApiParams(
            "start_dt",
            param.daterange,
            "datetime",
            "BETWEEN",
            "AND"
          )
        );
      }
      for (const key in param) {
        if (
          param[key] !== "" &&
          key !== "start_dt" &&
          key !== "end_dt" &&
          key !== "daterange"
        ) {
          querys.push(getAsspApiParams(key, param[key], "main", "LIKE", "AND"));
        }
        // else if (key === "start_dt") {
        //   querys.push(
        //     getAsspApiParams(key, param[key], "main", "GREAT_EQUAL", "AND")
        //   );
        // } else if (key === "end_dt") {
        //   querys.push(
        //     getAsspApiParams(key, param[key], "main", "LESS_EQUAL", "AND")
        //   );
        // }
      }
      this.params.querys = querys;
      this.getLists();
    },
    handleClick(row, type) {
      if (type === "add" || type === "edit") {
        let action = "";
        let id = "";
        let boAlias = "";
        let formKey = "";
        let query = {};
        if (type === "add") {
          action = "add";
        } else {
          id = row.id;
          boAlias = row.boAlias;
          formKey = row.formKey;
          action = "edit";
          query = {
            boAlias,
            formKey,
            id
          };
        }
        this.$router.push({
          path: `activityPage/${action}`,
          query
        });
      }
      let params = {
        ids: row ? [row.id] : []
      };
      if (type === "del" || type === "changeStatus") {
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
          params.status = row.status === 1 ? 0 : 1;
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
      // 如果 this.params.querys 的参数里没有 type ，这设置默认值 type > 0  区分备案督查的 ---start
      let params = deepmerge({}, this.params);
      if (
        !params.querys.some(item => {
          return item.property === "type";
        })
      ) {
        params.querys.push(getAsspApiParams("type", 0, "main", "GREAT", "AND"));
      }
      // 如果 this.params.querys 的参数里没有 type ，这设置默认值 type > 0    ---end
      // 所属事业线为空
      if (
        !params.querys.some(item => {
          return item.property === "classify_code";
        })
      ) {
        params.querys.push(
          getAsspApiParams(
            "classify_code",
            this.paramsConfig[0].options.map(i => i.value),
            "main",
            "IN",
            "AND"
          )
        );
      }
      const userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
      let allBelongClassify = userInfo.allBelongClassify;
      if (
        allBelongClassify.length > 0 ||
        userInfo.authorities.some(
          val =>
            val.authority === "asspAdmin" ||
            val.authority === "asspSysAdmin" ||
            val.authority === "asspGroupAdmin"
        )
      ) {
        this.$store
          .dispatch("subsidyMarketing/activityCommonLists", params)
          .then(res => {
            if (res.status === 200) {
              this.loading = false;
              this.tableData = res.data.rows;
              this.params.pageBean.total = res.data.total;
            }
          });
      }
    },
    // 获取维护关系
    async maintainRelationship(type) {
      var _this = this;
      let res = await this.$store.dispatch(
        "subsidyMarketing/shopFlowSelectListJson",
        {}
      );
      if (res.status === 200) {
        let classifyList = [];
        if (!type) {
          this.relationshipLists = res.data.value;
          classifyList = res.data.value.map(item => {
            return {
              value: item.businessOnlineId,
              label: _this.transLateClassify(item)
            };
          });
          classifyList = reduceFn(classifyList);
          classifyList = classifyList.sort((a, b) => {
            let aIndex = classifySort.findIndex(x => x === a.value);
            let bIndex = classifySort.findIndex(x => x === b.value);
            aIndex = aIndex > -1 ? aIndex : 100;
            bIndex = bIndex > -1 ? bIndex : 100;
            return aIndex - bIndex;
          });

          _this.paramsConfig[0].options = classifyList;
        }
        let typeList = [];
        // 按事业部过滤数据权限
        const userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
        let allBelongClassify = userInfo.allBelongClassify;
        if (
          !userInfo.authorities.some(
            val =>
              val.authority === "asspAdmin" ||
              val.authority === "asspSysAdmin" ||
              val.authority === "asspGroupAdmin"
          )
        ) {
          // 将欧伯尼事业部转化成木门
          if (allBelongClassify.indexOf("OP-MM0") < 0) {
            let index = allBelongClassify.findIndex(x => x === "OP-OBN0");
            if (index > -1) {
              allBelongClassify.splice(index, 1, "OP-MM0");
            }
          }
          let classifyLists = _this.paramsConfig[0].options;
          let belonClassify = [];
          allBelongClassify.forEach(item => {
            belonClassify = [
              ...classifyLists.filter(val => val.value === item)
            ].concat(belonClassify);
          });
          _this.paramsConfig[0].options = belonClassify;
        }
        if (type === "type") {
          let relationshipLists = this.relationshipLists.filter(
            item => item.businessOnlineId === _this.searchParams.classify_code
          );
          typeList = relationshipLists.map(item => {
            return {
              value: item.businessType,
              label: _this.transLateType(item.businessType)
            };
          });
          _this.paramsConfig[1].options = reduceFn(typeList);
        }
        let flowList = [];
        if (type === "flow") {
          let relationshipLists = this.relationshipLists.filter(
            item =>
              item.businessOnlineId === _this.searchParams.classify_code &&
              item.businessType === _this.searchParams.type
          );
          flowList = relationshipLists.map(item => {
            return {
              value: item.flowDefKey,
              label: item.flowDefName
            };
          });
          _this.paramsConfig[2].options = reduceFn(flowList);
        }
      }
      // 数组对象去重
      function reduceFn(params) {
        var result = [];
        var obj = {};
        for (var i = 0; i < params.length; i++) {
          if (!obj[params[i].value]) {
            result.push(params[i]);
            obj[params[i].value] = true;
          }
        }
        return result;
      }
    },
    linktoDetailList(row) {
      console.log(row.type);
      switch (row.type) {
        case 6:
          this.$router.push({
            path: "/promotionalMaterial",
            query: { id: row.id, processKey: row.processKey }
          });
          break;
        default:
          if (["CDCPXSJLTZBLC", "ZQNGBB", "ZJBB", 'ZYTGNGBBLC'].includes(row.processKey)) {
            this.$router.push({
              path: "/promotionalMaterial",
              query: { id: row.id, processKey: row.processKey, classifyCode: row.classifyCode }
            });
          } else if (row.processKey == "CDDLSKHTZBLC") {
            this.$router.push({
              path: "/cdDetailList",
              query: { id: row.id, activityName: row.activityName }
            });
          } else {
            this.$router.push({
              path: "/detailList",
              query: { id: row.id, processKey: row.processKey }
            });
          }
      }
    },
    // 导出未填报
    exportInfoList(row) {
      const activityId = row.id;
      const isFirst = row.classifyCode === "OP-YG0";
      const exportType = isFirst ? "shop" : "org";
      const exportShopSheets = [
        {
          sheetName: "门店未填报",
          headers: [
            {
              headerName: "商场编码",
              field: "orgNo"
            },
            {
              headerName: "商场名称",
              field: "orgName"
            },
            {
              headerName: "店面名称",
              field: "shopName"
            },
            {
              headerName: "店面编码",
              field: "shopCode"
            }
          ]
        }
      ];
      const exportOrgNoSheets = [
        {
          sheetName: "门店未填报",
          headers: [
            {
              headerName: "商场编码",
              field: "orgNo"
            },
            {
              headerName: "商场名称",
              field: "orgName"
            }
          ]
        }
      ];
      const exportSheets = isFirst ? exportShopSheets : exportOrgNoSheets;
      req
        .post(
          window.apiageway + `/apply/promoStoreRange/exportNotFill`,
          {
            activityId,
            exportType,
            exportFileName: isFirst ? "门店未填报" : "商场未填报",
            exportSheets
          },
          "blob"
        )
        .then(res => {
          if (res.status === 200) {
            const exportFileName = `${row.activityName}${
              isFirst ? "门店未填报" : "商场未填报"
            }列表_${dayjs().format("YYYY-MM-DD_HHmmss")}.xlsx`;
            //兼容IE11
            if (window.navigator.msSaveBlob) {
              window.navigator.msSaveBlob(res.data, exportFileName);
            } else {
              downloadFile(res.data, exportFileName);
            }
            this.loading = false;
          }
        });
    }
  },
  async created() {
    await this.maintainRelationship();
    this.getLists();
  }
};
</script>
<style lang="scss" scoped>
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
