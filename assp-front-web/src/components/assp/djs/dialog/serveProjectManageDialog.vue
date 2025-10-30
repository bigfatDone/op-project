<template>
  <div class="djsInput">
    <el-row class="tag-area">
      <el-col :span="24" class="tags">
        <el-tag
          :class="[{ cursor: list.name === '...更多' }, 'tag-item']"
          size="mini"
          type="text"
          v-for="(list, index) in selectedListsMore"
          :key="index"
          @click="openTable(list)"
          >{{ list.name }}</el-tag
        >
      </el-col>
      <el-col :span="24">
        <el-button type="primary" size="small" @click="openTable()">
          添加项目
        </el-button>
      </el-col>
    </el-row>
    <el-dialog
      width="60%"
      title="请选择服务项目"
      :visible.sync="dialogTableVisible"
      modal-append-to-body
      destroy-on-close
      :close-on-click-modal="false"
      append-to-body
    >
      <el-form
        v-if="isShowSearch"
        :model="serveForm"
        ref="serveForm"
        :inline="true"
        size="small"
      >
        <el-form-item label="项目所属组织">
          <el-select
            v-model="projectOrg"
            size="small"
            placeholder="请选择"
            clearable
          >
            <el-option label="创新发展" :value="2"></el-option>
            <el-option label="集团内部" :value="0"></el-option>
            <el-option label="终端商场" :value="1"></el-option>
            <el-option label="集团外部" :value="3"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="项目所属分类">
          <ht-select
            v-model="belongType"
            clearable
            placeholder="请选择"
            :options="belongTypeSelect"
            :props="{ key: 'key', value: 'name' }"
            :filterable="true"
          />
        </el-form-item>
        <el-form-item label="项目名称" prop="searchKey" class="serveFormStyle">
          <el-input
            v-model="serveForm.searchKey"
            placeholder="输入项目名称搜索"
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            size="small"
            icon="el-icon-search"
            @click="search()"
            >搜索</el-button
          >
        </el-form-item>
      </el-form>
      <el-table
        :data="data"
        ref="djsTable"
        row-key="id"
        border
        v-loading.fullscreen.lock="loading"
        style="width: 100%"
        :max-height="400"
        @select="handleSelect"
        @select-all="handleSelectionChange"
      >
        <el-table-column
          type="selection"
          width="55"
          :reserve-selection="true"
        />
        <el-table-column type="index" width="50" align="center" label="序号" />
        <el-table-column
          width="220"
          prop="name"
          label="项目名称"
          align="center"
        >
        </el-table-column>
        <el-table-column
          prop="projectOrg"
          label="项目所属组织"
          width="200"
          align="center"
        >
          <template slot-scope="scope">
            {{ scope.row.projectOrg | translateprojectOrg }}
          </template>
        </el-table-column>
        <el-table-column
          prop="category"
          label="所属分类"
          width="200"
          align="center"
        />
        <el-table-column label="项目服务对象" width="200" align="center">
          <template slot-scope="scope">
            {{ scope.row.projectScope | translateScope }}
          </template>
        </el-table-column>

        <el-table-column
          prop="flowKey"
          label="所属流程"
          width="200"
          align="center"
        >
          <template slot-scope="scope">
            {{ scope.row.flowKey | translateFlow }}
          </template>
        </el-table-column>
      </el-table>
      <el-row type="flex" justify="end">
        <el-pagination
          value-format="yyyy-MM-dd"
          small
          :disabled="loading"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pagination.page"
          :page-sizes="[5, 10, 20, 50, 100, 200, 300]"
          :page-size="pagination.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
        ></el-pagination>
      </el-row>
      <el-row>
        <div class="dialog-footer">
          <el-button @click="cancel()">取消</el-button>
          <el-button @click="confirm()" type="primary">确认</el-button>
        </div>
      </el-row>
    </el-dialog>
  </div>
</template>
<script>
import req from "@/request.js";
import { mapState } from "vuex";
import { getAsspApiParams } from "@/helper";

export default {
  name: "opDjSelect",
  props: {
    isShowSearch: {
      type: Boolean,
      default: false
    },
    projectScope: {
      type: Number,
      default: null
    },
    query: {
      type: Object,
      default() {
        return {
          businessLineId: "OP-CXFZ0",
          djType: "JTCXMSDJ"
        };
      }
    },
    // 参数是否必填，控制父组件的传参
    required: {
      type: Object,
      default() {
        return {
          businessLineId: true, // 事业部必填
          djType: false // 点将类型不必填
        };
      }
    },
    // 权限
    permission: {
      type: Object,
      default() {
        return {
          businessLineId: "r",
          djType: "w"
        };
      }
    },
    djsIdList: []
  },
  filters: {
    translateFlow(val) {
      let flowList = [
        {
          name: "先收费-经销商",
          key: "cxfzbxsf"
        },
        {
          name: "后收费-经销商",
          key: "cxfzbhsf"
        },
        {
          name: "项目点将-经销商",
          key: "jxsxmdj"
        },
        {
          name: "集团内部点将-集团",
          key: "jtnbdj"
        }
      ];
      let obj = flowList.find(item => item.key === val);
      return obj ? obj["name"] : "";
    },
    translateScope(val) {
      let projectScopeList = [
        { key: 0, name: "经销商人员点将" },
        { key: 1, name: "集团人员点将" }
      ];
      let obj = projectScopeList.find(item => item.key === val);
      return obj ? obj["name"] : "";
    },
    translateprojectOrg(val) {
      if (val !== "" && val !== null) {
        let lists = val.split(",").map(Number);
        let belongOrg = [
          {
            name: "创新发展",
            key: 0
          },
          {
            name: "终端商场",
            key: 1
          },
          {
            name: "集团内部",
            key: 2
          },
          {
            name: "集团外部",
            key: 3
          }
        ];
        let orgArr = [];
        lists.forEach(list => {
          orgArr.push(belongOrg.find(item => item.key === list).name);
        });
        return orgArr.join(",");
      }
    }
  },
  watch: {
    djsIdList: {
      handler(val) {
        if (val.length > 0) {
          this.selectedLists = val.map(val => {
            return {
              id: val.projectId,
              name: val.projectName
            };
          });
        } else {
          this.selectedLists = [];
        }
      },
      deep: true,
      immediate: true
    }
  },
  computed: {
    selectedListsMore() {
      let list = [];
      let selectedLists = JSON.parse(JSON.stringify(this.selectedLists));
      if (this.selectedLists.length > 5) {
        list = selectedLists.splice(0, 5);
        list.push({
          name: "...更多"
        });
      } else {
        list = this.selectedLists;
      }
      return list;
    }
  },
  data() {
    return {
      dialogTableVisible: false,
      data: [],
      loading: false,
      serveForm: {
        businessLineId: "",
        djType: "",
        searchKey: "",
        djsType: 3
      },
      pagination: {
        page: 1,
        pageSize: 10,
        total: 0
      },
      projectOrg: "",
      selectedLists: [],
      dicDjTypeList: [],
      djTypeSelect: [],
      djsList: {},
      oldSelectLists: [],
      marketClassify: [],
      djsType: [
        {
          name: "集团外部",
          key: 3
        },
        {
          name: "集团内部",
          key: 0
        },
        {
          name: "创新发展",
          key: 2
        },
        {
          name: "终端商场",
          key: 1
        }
      ],
      classification: "",
      belongTypeSelect: [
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
      ],
      belongType: ""
    };
  },
  created() {
    this.$store
      .dispatch("ucenterDic/myClassifyAndDjType", [1, 1])
      .then(resp => {
        this.marketClassify = resp;
        this.$store.dispatch("ucenterDic/getAllDjType").then(resp1 => {
          this.djsList = resp1;
        });
      });
  },
  methods: {
    formatDeptName(value) {
      return value ? value.split(",") : [];
    },
    initParams() {
      // 初始化，默认读组件传的参数
      Object.keys(this.query).map(key => {
        if (this.query[key]) {
          this.serveForm[key] = this.query[key];
        }
      });
      if (this.serveForm.businessLineId) {
        this.clickClassify(this.serveForm.businessLineId);
      }
    },
    clickClassify(orgBelongMarketClassify) {
      for (let i = 0; i < this.marketClassify.length; i++) {
        if (this.marketClassify[i].businessLineId == orgBelongMarketClassify) {
          this.djTypeSelect = this.marketClassify[i].djTypeList;
          return;
        }
      }
    },
    handleSizeChange: function(size) {
      //每页下拉显示数据
      this.pagination.pageSize = size;
      this.search("changePage");
    },
    handleCurrentChange: function(currentPage) {
      //点击第几页
      this.pagination.page = currentPage;
      this.search("changePage");
    },
    search(resetPage) {
      let pageBean = { pageBean: this.pagination };
      let querys = [];
      if (this.projectOrg !== "") {
        querys.push({
          property: "project_org",
          value: this.projectOrg,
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
      if (this.belongType) {
        querys.push({
          property: "category",
          value: this.belongType,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      querys.push({
        property: "status",
        value: 1,
        group: "main",
        operation: "EQUAL",
        relation: "AND"
      });
      querys.push({
        property: "projectScope",
        value: this.projectScope,
        group: "main",
        operation: "EQUAL",
        relation: "AND"
      });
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
          this.selectedShow();
        })
        .finally(() => {
          this.loading = false;
        });
    },
    // 全选选中/取消
    handleSelectionChange(val) {
      if (val.length > 1) {
        for (let i = 0; i < val.length; i++) {
          let index = this.selectedLists.findIndex(
            list => list.id === val[i].id
          );
          if (index === -1) {
            this.selectedLists.push(val[i]);
          }
        }
      }
      if (val.length === this.selectedLists.length - this.data.length) {
        for (let i = 0; i < this.data.length; i++) {
          let index = this.selectedLists.findIndex(
            list => list.id === this.data[i].id
          );
          if (index !== -1) {
            this.selectedLists.splice(index, 1);
          }
        }
      }
      this.$emit("sentSelectedLists", this.selectedLists);
    },
    // 单个选中取消
    handleSelect(val, row) {
      let index = this.selectedLists.findIndex(list => list.id === row.id);
      if (index !== -1 && this.selectedLists.length > 0) {
        this.selectedLists.splice(index, 1);
      } else {
        this.selectedLists.push(row);
      }
      this.$emit("sentSelectedLists", this.selectedLists);
    },
    cancel() {
      this.$refs.djsTable.clearSelection();
      this.selectedLists = JSON.parse(JSON.stringify(this.oldSelectLists));
      this.$emit("sentSelectedLists", this.oldSelectLists);
      this.dialogTableVisible = false;
    },
    confirm() {
      this.$emit("sentSelectedLists", this.selectedLists);
      this.dialogTableVisible = false;
    },
    openTable(list) {
      if (this.required.businessLineId && !this.query.businessLineId) {
        this.$message.warning("请选择事业部");
        return;
      }
      if (this.required.djType && !this.query.djType) {
        this.$message.warning("请选择点将类型");
        return;
      }
      if ((list && list.name === "...更多") || list === undefined) {
        this.dialogTableVisible = true;
        this.initParams();
        this.search();
      }
    },
    // 回显
    selectedShow(type) {
      console.log(this.djsIdList);
      let _this = this;
      this.$nextTick(() => {
        for (let i = 0; i < this.djsIdList.length; i++) {
          for (let j = 0; j < this.data.length; j++) {
            if (this.djsIdList[i].projectId === this.data[j].id) {
              _this.$refs.djsTable.toggleRowSelection(this.data[j], true);
            }
          }
        }
        if (type !== "changePage") {
          this.oldSelectLists = JSON.parse(JSON.stringify(this.selectedLists));
        }
      });
    },
    removeTag(index) {
      this.selectedLists.splice(index, 1);
      this.$emit("sentSelectedLists", this.selectedLists);
    }
  }
};
</script>
<style scoped lang="scss">
.tag-area {
  width: 300px;
  .tags {
    width: 100%;
    .tag-item {
      margin-right: 4px;
      &.cursor {
        cursor: pointer;
      }
    }
  }
}
.dialog-footer {
  text-align: center;
  margin-top: 25px;
}
::v-deep {
  .el-input__prefix {
    top: 8px;
    .el-tag {
      margin-right: 3px;
    }
  }
  .el-autocomplete {
    width: 385px;
  }
}
</style>
