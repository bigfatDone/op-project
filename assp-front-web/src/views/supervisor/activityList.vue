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
          <!-- <el-button
            size="mini"
            type="primary"
            @click="handleClickAll('changeStatus', 1)"
            v-if="hasPermission('yxxbttb_batch_online')"
            >批量上线</el-button
          >
          <el-button
            size="mini"
            type="primary"
            @click="handleClickAll('changeStatus', 0)"
            v-if="hasPermission('yxxbttb_batch_offline')"
            >批量下线</el-button
          >
          <el-button
            size="mini"
            type="danger"
            @click="handleClickAll('del')"
            v-if="hasPermission('yxxbttb_batch_del')"
            >批量删除</el-button
          > -->
          <el-button
            size="mini"
            type="primary"
            @click="handleClick(null, 'add')"
            v-if="hasPermission('supervisor_batch_add')"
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
        <!-- <el-table-column type="selection" width="55"> </el-table-column> -->
        <template v-for="(item, itemIndex) in tableHeader">
          <el-table-column
            v-if="item.type"
            :key="itemIndex"
            :type="item.type"
            width="55"
            align="center"
          ></el-table-column>
          <el-table-column
            v-else-if="item.label === '状态'"
            :key="itemIndex"
            :prop="item.prop"
            :label="item.label"
            :min-width="item.width"
            align="center"
          >
            <template slot-scope="scope">
              <span v-if="scope.row.status === 1">已上线</span>
              <span v-else style="color:red;">已下线</span>
            </template>
          </el-table-column>
          <el-table-column
            v-else
            :key="itemIndex"
            :prop="item.prop"
            :label="item.label"
            :min-width="item.width"
            align="center"
          ></el-table-column>
        </template>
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
              @click="handleClick(scope.row, 'changeStatus')"
              type="text"
              size="small"
            >
              <span v-if="scope.row.status === 1" style="color:gray;"
                >下线</span
              >
              <span v-else style="color:green;">上线</span>
            </el-button>
            <el-button
              :disabled="scope.row.processType === '1'"
              type="text"
              size="small"
              @click="handleClick(scope.row, 'del')"
              style="color:red;"
              >删除</el-button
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

export default {
  mixins: [Permission],
  components: {
    SubsidySelect,
    SearchArea
  },
  filters: {},
  data() {
    return {
      formKey: "yxhdtb",
      tableData: [],
      params: {
        pageBean: { page: 1, pageSize: 20, total: 0 },
        querys: []
      },
      selectedList: [],
      paramsConfig: [
        {
          formType: "select",
          placeholder: "所属流程",
          key: "process_key",
          type: "base",
          options: [
            {
              label: "广告补贴备案填报",
              value: "ggbtbatb"
            },
            {
              label: "督查任务填报",
              value: "dcrwtb"
            }
          ]
        },
        {
          formType: "daterange",
          key: "daterange",
          type: "base"
        },
        {
          formType: "input",
          key: "activity_name",
          placeholder: "请输入活动名称关键字",
          type: "base"
        }
      ],
      tableHeader: [
        {
          type: "index",
          label: "序号"
        },
        {
          prop: "activityName",
          label: "填报活动名称",
          width: 380
        },
        {
          prop: "processName",
          label: "所属流程",
          width: 180
        },
        {
          prop: "startDt",
          label: "填报开始时间",
          width: 180
        },
        {
          prop: "endDt",
          label: "填报截止时间",
          width: 180
        },
        {
          prop: "creator",
          label: "发布人",
          width: 120
        },
        {
          prop: "createDt",
          label: "发布时间",
          width: 180
        },
        {
          prop: "status",
          label: "状态",
          width: 180
        }
      ],
      searchParams: {},
      classidyLists: [],
      relationshipLists: [],
      loading: false
    };
  },
  watch: {
    // "searchParams.classify_code"(val) {
    //   if (val) {
    //     this.searchParams.type = "";
    //     this.searchParams.inst_status = "";
    //     this.searchParams.node_id = "";
    //     this.searchParams.process_key = "";
    //     this.searchParams.activity_name = "";
    //     this.searchParams.daterange = "";
    //     this.maintainRelationship("type");
    //   }
    // },
    "searchParams.type"(val) {
      if (val) {
        this.searchParams.inst_status = "";
        this.searchParams.node_id = "";
        this.searchParams.process_key = "";
        this.searchParams.activity_name = "";
        this.searchParams.daterange = "";
        // this.maintainRelationship("flow");
      }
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
        if (param[key] !== "" && key !== "daterange") {
          const operateList = {
            activity_name: "LIKE"
            // start_dt: "GREAT_EQUAL",
            // end_dt: "LESS_EQUAL"
          };
          querys.push(
            getAsspApiParams(
              key,
              param[key],
              "main",
              operateList[key] || "EQUAL",
              "AND"
            )
          );
        }
      }
      querys.push(getAsspApiParams("type", 0, "main", "EQUAL", "AND"));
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
          boAlias = "yxhdjbxx,dchd";
          formKey = "kfdd";
          query = {
            boAlias,
            formKey
          };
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
          path: `supervisorActivityPage/${action}`,
          query
        });
      }
      let params = {
        ids: row ? [row.id] : []
      };
      if (type === "del" || type === "changeStatus") {
        if (type === "del") {
          if (row.status) {
            this.$message.warning("上线的活动不能直接删除！");
            return;
          }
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
      // 如果 this.params.querys 的参数里没有 type ，这设置默认值 type = 0 备案督导   ---start
      let params = deepmerge({}, this.params);
      if (
        !params.querys.some(item => {
          return item.property === "type";
        })
      ) {
        params.querys.push(getAsspApiParams("type", 0, "main", "EQUAL", "AND"));
      }
      // 如果 this.params.querys 的参数里没有 type ，这设置默认值 type = 0  备案督导 ---end
      this.$store
        .dispatch("subsidyMarketing/activityCommonLists", this.params)
        .then(res => {
          if (res.status === 200) {
            this.loading = false;
            this.tableData = res.data.rows;
            this.params.pageBean.total = res.data.total;
          }
        });
    },
    transLateClassify(label) {
      switch (label) {
        case "OP-YG0":
          return "集成家具事业部";
        case "OP-WY0":
          return "卫浴营销事业部";
        case "OP-CG0":
          return "厨房事业部";
        case "OP-MM0":
          return "木门事业部";
        default:
          break;
      }
    },
    linktoDetailList(row) {
      this.$router.push({
        path: "/supervisorDetailList",
        query: { id: row.id }
      });
    }
  },
  created() {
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
