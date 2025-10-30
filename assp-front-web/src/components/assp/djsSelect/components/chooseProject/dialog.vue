<template>
  <el-dialog
    v-loading="dialogLoading"
    :close-on-click-modal="false"
    :title="`请选择${name}`"
    @close="handleClose"
    class="projectList"
    width="700px"
    :visible.sync="dialogVisible"
  >
    <el-container style="margin: 0 auto;">
      <el-header height="60px;">
        <el-form :inline="true" label-position="right" size="small">
          <el-form-item v-if="djType === 'KCDJ'" label="所属分类">
            <el-select v-model="category">
              <el-option label="提升类培训" value="提升类培训"></el-option>
              <el-option label="计件类服务" value="计件类服务"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-input
              class="search"
              size="small"
              clearable
              :placeholder="`请输入${name}名称进行搜索`"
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
              @click="getServiceProject(true)"
              >搜索
            </el-button>
          </el-form-item>
        </el-form>
      </el-header>
      <el-main>
        <!-- v-el-height-adaptive-table="{ bottomOffset: 100 }" -->
        <el-table
          :data="projectList"
          ref="table"
          border
          style="width: 100%"
          height="380"
        >
          <el-table-column
            type="index"
            width="80"
            align="center"
            label="序号"
          />
          <af-table-column prop="name" :label="`${name}名称`" align="center">
          </af-table-column>
          <el-table-column
            prop="category"
            align="center"
            label="所属分类"
            width="150"
          >
          </el-table-column>
          <el-table-column align="center" label="操作" width="150">
            <template slot-scope="scope">
              <el-button
                type="primary"
                size="small"
                @click="onConfirm(scope.row)"
                >发起点将</el-button
              >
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
    <div slot="footer" class="dialog-footer">
      <el-button @click="dialogVisible = false">取 消</el-button>
      <!-- <el-button type="primary" @click="onConfirm()">确认</el-button> -->
    </div>
  </el-dialog>
</template>
<script>
import req from "@/request.js";
export default {
  components: {},
  props: ["djType", "djsId", "markets"],
  data() {
    return {
      dialogLoading: false,
      dialogVisible: true,
      queryStr: "",
      category: "",
      pagination: {
        page: 1,
        pageSize: 10,
        showTotal: true,
        total: 0
      },
      projectList: []
    };
  },
  created() {
    this.getServiceProject();
  },
  computed: {
    name() {
      if (this.djType === "XMDJ") {
        return "项目";
      }
      return "课程";
    }
  },
  methods: {
    getServiceProject(resetPage) {
      this.dialogLoading = true;
      if (resetPage) {
        this.pagination = { page: 1, pageSize: 10, total: 0 };
      }
      // 根据点将师id和项目上线状态查询服务项目
      let params = {
        groupRelation: "AND",
        pageBean: this.pagination,
        querys: [
          {
            property: "pd.djs_id",
            value: this.djsId,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          },
          {
            property: "status",
            value: 1,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          },
          {
            property: "dj_type",
            value: this.djType,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          },
          {
            group: "main",
            operation: "EQUAL",
            property: "markets",
            relation: "AND",
            value: this.markets
          }
        ],
        sorter: [
          {
            direction: "DESC",
            property: "last_update_dt"
          }
        ]
      };
      if (this.queryStr) {
        params.querys.push({
          property: "name",
          value: this.queryStr,
          group: "main",
          operation: "LIKE",
          relation: "AND"
        });
      }
      if (this.category) {
        params.querys.push({
          property: "category",
          value: this.category,
          group: "main",
          operation: "LIKE",
          relation: "AND"
        });
      }
      this.$store.dispatch("dj/djsServiceProject", params).then(res => {
        console.log(res);
        this.dialogLoading = false;
        if (res.status) {
          if (res.data.rows.length) {
            this.projectList = res.data.rows;
          } else {
            // this.dialogVisible = false;
            this.projectList = [];
            this.$alert(
              "点将师没有可服务的项目，不可发起点将，请联系管理员！",
              "",
              {
                center: true,
                confirmButtonText: "我知道了"
              }
            );
          }
        }
      });
    },
    handleSizeChange(size) {
      //每页下拉显示数据
      this.pagination.pageSize = size;
      this.getServiceProject();
    },
    handleCurrentChange(currentPage) {
      //点击第几页
      this.pagination.page = currentPage;
      this.getServiceProject();
    },
    async onConfirm(row) {
      const response = await req.get(
        "${portal}/assp/serviceProject/v1/getJson?id=" + row.id
      );
      let project = response.data.data;
      this.$emit("returnValue", project);
      this.handleClose();
    },
    handleClose() {
      this.dialogVisible = false;
      this.$emit("close");
    }
  }
};
</script>
<style lang="scss"></style>
