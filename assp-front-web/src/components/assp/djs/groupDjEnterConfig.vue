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
          <el-form-item>
            <el-input
              size="small"
              clearable
              placeholder="请输入姓名搜索"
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
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              size="small"
              @click="showUCUserDialog"
              icon="el-icon-plus"
              >新增人员
            </el-button>
          </el-form-item>
        </el-form>
      </el-header>
      <el-main>
        <el-table
          v-el-height-adaptive-table="{ bottomOffset: 100 }"
          :data="data"
          ref="table"
          border
          v-loading.fullscreen.lock="loading"
          height="400"
        >
          <el-table-column
            type="index"
            width="50"
            align="center"
            label="序号"
          />
          <el-table-column prop="busiName" label="姓名" />
          <el-table-column prop="busiNo" label="工号" />
          <el-table-column prop="deptName" label="所属部门" />
          <el-table-column prop="lastUpdator" label="更新人" />
          <el-table-column prop="lastUpdateDt" label="更新时间">
            <template v-slot="{ row }">
              <span>{{
                row.lastUpdateDt | dataFormat("YYYY-MM-DD HH:mm:ss")
              }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="creator" label="创建人" />
          <el-table-column prop="createDt" label="创建时间">
            <template v-slot="{ row }">
              <span>{{
                row.createDt | dataFormat("YYYY-MM-DD HH:mm:ss")
              }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" fixed="right">
            <template v-slot="{ row }">
              <el-button
                type="danger"
                @click="handleDelete(row)"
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
    <EipUserSelector
      v-show="false"
      ref="EipUserSelector"
      @onConfirm="onConfirmUserSelector"
      result-array
      append-to-body
      permission="w"
      :single="true"
    />
  </div>
</template>

<script>
import req from "@/request.js";

import EipUserSelector from "@/components/eipControl/selector/EipUserSelector.vue";
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;

export default {
  name: "djsInfoList",
  components: {
    HtSelectDic,
    EipUserSelector
  },
  data() {
    return {
      data: [],
      loading: false,
      queryStr: "",
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      currentUserDepartObj: {
        depart: [],
        departName: []
      }
    };
  },
  mounted() {
    const userInfo = this.$currentUser.currentUser();
    this.currentUserDepartObj.depart = userInfo.attributesList[0].parentIds.split(
      ","
    );
    this.currentUserDepartObj.departName = userInfo.attributesList[0].parentIdsName.split(
      "."
    );
    this.search(true);
  },
  methods: {
    showUCUserDialog() {
      this.$refs.EipUserSelector.showUcUserSelector();
    },
    validDepart(id) {
      return new Promise(resolve => {
        this.loading = true;
        let url = `${window.apiageway}/ucenterapi/internal/department/selectDepartmentListByAccountId`;
        req
          .get(url, { accountId: id })
          .then(res => {
            this.loading = false;
            if (res.data.status) {
              const userDepart = res.data.data[0].parentIds.split(",");
              const userDepartName = res.data.data[0].parentIdsName.split(".");
              if (userDepart[1] === this.currentUserDepartObj.depart[1] || this.$currentUser.isAsspAdmin()) {
                resolve({
                  userDepart: userDepart,
                  userDepartName: userDepartName
                });
              } else {
                this.$message(
                  `您只能选择"${this.currentUserDepartObj.departName[1]}"下的用户`
                );
              }
            }
          })
          .finally(() => {
            this.loading = false;
          });
      });
    },
    async onConfirmUserSelector(resultArray) {
      const userDepart = await this.validDepart(resultArray[0].id);
      const ajaxParams = [];
      resultArray.forEach(item => {
        ajaxParams.push({
          deptId: userDepart.userDepart[1],
          deptName: userDepart.userDepartName[1],
          busiType: "USER",
          busiId: item.id,
          busiNo: item.account,
          busiName: item.name
        });
      });
      this.loading = true;
      let url = `${window.context.portal}/assp/djPeopleRight/v2/saveBatch`;
      req
        .post(url, ajaxParams)
        .then(res => {
          this.loading = false;
          if (res.data.status) {
            this.$message.success("新增成功");
            this.search();
          }
        })
        .finally(() => {
          this.loading = false;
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
    getQuerys() {
      let querys = [
        {
          property: "deleted",
          value: 0,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        }
      ];
      if (!this.$currentUser.isAsspAdmin()) {
        querys.push({
          property: "dept_id",
          value: this.currentUserDepartObj.depart[1],
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.queryStr) {
        querys.push({
          property: "busi_name",
          value: this.queryStr,
          group: "main",
          operation: "LIKE",
          relation: "AND"
        });
      }
      return querys;
    },
    search(resetPage) {
      if (resetPage) {
        this.pagination = { page: 1, pageSize: 20, total: 0 };
      }
      let pageBean = {
        pageBean: this.pagination,
        sorter: [{ direction: "DESC", property: "lastUpdateDt" }]
      };
      pageBean.querys = this.getQuerys();
      this.loading = true;
      req
        .post("${portal}/assp/djPeopleRight/v2/query", pageBean)
        .then(response => {
          this.data = response.data.data.rows || [];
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
    handleDelete(row) {
      this.$confirm(`是否删除"${row.busiName}"`, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.loading = true;
        req
          .post("${portal}/assp/djPeopleRight/v2/removeByIdList", [row.id])
          .then(response => {
            if (response.data.status) {
              this.$message.success("删除成功");
              this.search();
            }
          })
          .finally(() => {
            this.loading = false;
          });
      });
    }
  }
};
</script>

<style scoped>
.el-form-item--small.el-form-item {
  margin-bottom: 9px;
}
</style>
