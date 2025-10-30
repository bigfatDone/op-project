<template>
  <el-dialog
    :append-to-body="true"
    title="选择服务牌价"
    :visible.sync="dialogVisible"
    :destroy-on-close="true"
  >
    <el-container>
      <el-header class="middle-header">
        <div style="padding: 10px 0">
          <el-row>
            <el-input
              size="small"
              style="max-width:236px"
              clearable
              placeholder="请输入名称查询"
              prefix-icon="el-icon-search"
              @keyup.enter.native="search"
              v-model="searchWord"
            ></el-input>
            <el-button
              style="margin-left: 20px"
              size="small"
              type="primary"
              icon="el-icon-search"
              @click="search"
              :disabled="loading"
              >查询
            </el-button>
          </el-row>
        </div>
      </el-header>
      <el-main style="padding:0">
        <el-table
          :data="data"
          v-loading="loading"
          @row-click="orgRowClick"
          @selection-change="orgTableSelection"
          ref="selectorTable"
          border
        >
          <el-table-column
            type="selection"
            align="center"
            width="50"
            v-if="!this.single"
          ></el-table-column>
          <el-table-column align="center" width="50" v-if="this.single">
            <template slot-scope="scope">
              <el-radio
                :label="scope.row.id"
                v-model="selectionLable"
                @change.native="selectionRow(scope.row)"
                >&nbsp
              </el-radio>
            </template>
          </el-table-column>
          <el-table-column
            type="index"
            width="60"
            align="center"
            label="序号"
          ></el-table-column>
          <el-table-column prop="serviceItemName" label="服务牌价名称" />
          <el-table-column label="计费类型">
            <template v-slot="{ row }">
              <el-tag v-if="row.chargeType == 1">按项目</el-tag>
              <el-tag v-else-if="row.chargeType == 2">按服务天数</el-tag>
              <el-tag v-else>㎡</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="businessOnlineName" label="所属事业部" />
          <el-table-column label="服务对象">
            <template v-slot="{ row }">
              {{ row.serviceType == "agent" ? "经销商" : "集团" }}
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
            :current-page="pageResult.page"
            :page-sizes="[10, 50, 100, 200, 300]"
            :page-size="pageResult.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pageResult.total"
          ></el-pagination>
        </el-row>
      </el-footer>
    </el-container>
    <div slot="footer" class="dialog-footer">
      <el-button type="primary" @click="onConfirm()" size="small"
        >确 定</el-button
      >
      <el-button @click="dialogVisible = false" size="small">取 消</el-button>
    </div>
  </el-dialog>
</template>

<script>
import req from "@/request.js";

export default {
  name: "HtSelectService",
  components: {},
  props: {
    query: {
      type: Object
    },
    single: {
      type: Boolean,
      default: false
    },
    selectLabel: String
  },
  data() {
    return {
      selectionLable: "",
      searchWord: "",
      loading: false,
      dialogVisible: false,
      data: [],
      pageResult: {
        page: 1,
        pageSize: 10,
        total: 0
      },
      resultList: []
    };
  },
  mounted() {
    this.search();
  },
  methods: {
    orgRowClick(row) {
      if (!this.single) {
        this.$refs.selectorTable.toggleRowSelection(row);
      } else {
        this.selectionLable = row.id;
        this.resultList = [];
        this.resultList.push(row);
      }
    },
    selectionRow(row) {
      this.resultList = [];
      this.resultList.push(row);
    },
    orgTableSelection(selection) {
      this.resultList = selection;
    },
    showDialog() {
      this.dialogVisible = true;
    },
    handleSizeChange: function(size) {
      //每页下拉显示数据
      this.pageResult.pageSize = size;
      this.search();
    },
    handleCurrentChange: function(currentPage) {
      //点击第几页
      this.pageResult.page = currentPage;
      this.search();
    },
    search() {
      this.loading = true;
      req
        .post("${portal}/assp/serviceItems/v1/getPageList", {
          pageBean: this.pageResult,
          businessOnlineId: this.query.businessLineId,
          djType: this.query.djType,
          searchKey: this.searchWord
        })
        .then(response => {
          let resData = response.data.data || {};
          this.data = resData.rows;
          this.pageResult = {
            page: resData.page,
            pageSize: resData.pageSize,
            total: resData.total
          };
        })
        .finally(() => (this.loading = false));
    },
    onConfirm() {
      this.dialogVisible = false;
      if (this.resultList.length == 0) {
        this.$message.error("请选择");
        return;
      }
      this.$emit("onConfirm", this.resultList, this.name);
      this.$emit("input", this.resultList);
    }
  }
};
</script>

<style scoped></style>
