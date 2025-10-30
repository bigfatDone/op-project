<template>
  <div class="person-select" v-loading="loading">
    <search-area
      :paramsConfig="paramsConfig"
      @handle-search="getUserData"
      showSearchBtn="查询"
    ></search-area>
    <el-table
      ref="multipleTable"
      :data="tableData"
      style="width: 100%"
      height="49vh"
      border
      @select="selectChange"
      @select-all="selectChange"
      header-row-class-name="table-header"
    >
      <el-table-column
        align="center"
        type="selection"
        min-width="55"
      ></el-table-column>
      <el-table-column
        v-for="item in headerConfig"
        :key="item.prop"
        :label="item.label"
        :prop="item.prop"
        align="center"
        min-width="55"
      >
      </el-table-column>
    </el-table>
    <el-pagination
      class="pagination"
      :page-size="pagination.pageSize"
      :current-page.sync="pagination.pageNum"
      :pager-count="5"
      @current-change="getUserData()"
      layout="total, prev, pager, next, jumper"
      :total="pagination.total"
    >
    </el-pagination>
  </div>
</template>
<script>
import SearchArea from "@/components/list/SearchArea";
import uc from "@/api/uc";
export default {
  components: {
    SearchArea
  },
  props: {
    type: {
      type: String,
      default: "oppein" // oppein|agent
    },
    outList: {
      type: Array,
      default: () => [] // 外部权限列表，优先获取
    },
    selectList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      loading: false,
      tableData: [],
      pagination: {
        total: 0,
        pageSize: 10,
        pageNum: 1
      },
      currentSelectList: [],
      params: {}
    };
  },
  computed: {
    paramsConfig() {
      if (this.type === "agent") {
        return [
          {
            formType: "input",
            placeholder: "请输入名称",
            key: "name",
            type: "base"
          },
          {
            formType: "input",
            placeholder: "请输入工号",
            key: "account",
            type: "base"
          },
          {
            formType: "input",
            placeholder: "请输入组织编码",
            key: "orgNo",
            type: "base"
          },
          {
            formType: "input",
            placeholder: "请输入商场名称",
            key: "searchOrgName",
            type: "base"
          }
        ];
      } else {
        return [
          {
            formType: "input",
            placeholder: "请输入名称",
            key: "name",
            type: "base"
          },
          {
            formType: "input",
            placeholder: "请输入工号",
            key: "account",
            type: "base"
          },
          {
            formType: "input",
            placeholder: "请输入部门",
            key: "searchDepartmentName",
            type: "base"
          }
        ];
      }
    },
    headerConfig() {
      if (this.type === "agent") {
        return [
          { label: "姓名", prop: "name" },
          { label: "岗位", prop: "positionName" },
          { label: "组织编码", prop: "orgNo" },
          { label: "账号", prop: "no" },
          { label: "商场名称", prop: "orgName" },
          { label: "部门", prop: "departmentName" }
        ];
      } else {
        return [
          { label: "姓名", prop: "name" },
          { label: "岗位", prop: "positionName" },
          { label: "组织编码", prop: "orgNo" },
          { label: "账号", prop: "no" },
          { label: "商场名称", prop: "orgName" },
          { label: "部门", prop: "departmentName" }
        ];
      }
    }
  },
  watch: {
    selectList() {
      this.initSelected();
    }
  },
  methods: {
    selectChange(val) {
      const selectedList = [];
      const unSelectedList = [];
      const maxLength = Math.max(val.length, this.currentSelectList.length);
      if (maxLength === 0) return;
      for (let i = 0; i < maxLength; i++) {
        if (val[i] && !this.currentSelectList.some(c => c.id === val[i].id)) {
          selectedList.push(val[i]);
        }
        if (
          this.currentSelectList[i] &&
          !val.some(v => v.id === this.currentSelectList[i].id)
        ) {
          unSelectedList.push(this.currentSelectList[i]);
        }
      }
      this.currentSelectList = [...val];
      const _selectList = this.selectList
        .filter(x => !unSelectedList.some(i => i.id === x.id))
        .concat(selectedList);
      this.$emit("update:selectList", _selectList);
    },
    async getUserData(params) {
      if (this.outList.length > 0) {
        return this.outList;
      }
      if (params) {
        this.params = params;
      }
      const _params = Object.assign(
        {
          leaved: 0,
          delFlag: 0,
          pageNum: this.pagination.pageNum,
          pageSize: this.pagination.pageSize
        },
        this.params
      );
      if (this.type === "oppein") {
        _params.orgNo = "OPPEIN.COM";
      }
      _params.orgType = this.type.toLocaleUpperCase();
      this.loading = true;
      this.currentSelectList = [];
      let res;
      if (this.type === "agent") {
        res = await uc.getAllUserInfoPageListByCon(_params);
      } else {
        res = await uc.getUserInfoPageListByCon(_params);
      }
      if (res) {
        this.tableData = res.records;
        this.pagination.total = res.total;
      }
      this.initSelected();
      this.loading = false;
    },
    initSelected() {
      this.$refs.multipleTable.clearSelection();
      this.currentSelectList = [];
      for (let item of this.tableData) {
        if (this.selectList.some(x => x.id === item.id)) {
          this.$nextTick(() => {
            this.$refs.multipleTable.toggleRowSelection(item, true);
            this.currentSelectList.push(item);
          });
        }
      }
    }
  }
};
</script>
<style lang="scss" scoped>
.person-select {
  ::v-deep .table-header {
    line-height: 20px;
  }
  .pagination {
    float: right;
  }
}
</style>
