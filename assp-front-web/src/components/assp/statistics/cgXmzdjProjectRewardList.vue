<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container style="margin: 0 auto">
      <el-header height="80px;">
        <div style="padding: 10px 0">
          <el-form inline label-position="right" size="mini">
            <el-form-item label="分类:">
              <ht-select
                v-model="proj_category"
                :options="projCategoryList"
                placeholder="请选择分类"
              />
            </el-form-item>
            <el-form-item label="目标达成激励">
              <el-input
                v-model="project_name"
                clearable
                placeholder="请输入目标达成激励模糊搜索"
              ></el-input>
            </el-form-item>
            <el-form-item label="点将师姓名">
              <el-input
                v-model="djs_name"
                clearable
                placeholder="请输入点将师姓名模糊搜索"
              ></el-input>
            </el-form-item>
            <el-form-item label="流程标题">
              <el-input
                v-model="inst_title"
                clearable
                placeholder="请输入流程标题模糊搜索"
              ></el-input>
            </el-form-item>
            <el-form-item label="流程编号">
              <el-input
                v-model="inst_id"
                clearable
                placeholder="请输入流程编号精准搜索"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-button icon="el-icon-search" @click="search(1)" type="primary"
                >查询
              </el-button>
              <el-button
                @click="exportExcel"
                icon="el-icon-right"
                type="primary"
                >导出
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-header>
      <el-main style="padding-top: 0">
        <el-table
          :data="tableData"
          border
          style="width: 100%"
          v-el-height-adaptive-table="{ bottomOffset: 100 }"
          height="400"
        >
          <el-table-column
            type="index"
            width="50"
            label="序号"
          ></el-table-column>
          <el-table-column
            v-for="(item, index) in filterVal"
            :label="item.label"
            :prop="item.key"
            :key="index"
            :width="item.width"
            align="center"
          >
            <template v-slot="{ row }" v-if="item.format">{{
              item.format(row[item.key], row)
            }}</template>
            <template v-slot="{ row }" v-else-if="item.isLink">
              <el-link @click="handleRowClick(row)" type="primary"
                >{{ row.instTitle }}
              </el-link>
            </template>
            <template v-slot="{ row }" v-else>
              {{ row[item.key] }}
            </template>
          </el-table-column>
        </el-table>
      </el-main>
      <el-footer height="50px">
        <el-row type="flex" justify="end">
          <el-pagination
            small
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
  </div>
</template>
<script>
import cgXmzdjMixin from "./cgXmzdjMixin";
export default {
  mixins: [cgXmzdjMixin],
  data() {
    return {
      exportTitle: "项目奖励表",
      searchUrl: "${portal}/assp/djsProjectBased/v1/listProjRewards",
      sorter: [
        {
          property: "temp.inst_id",
          direction: "DESC"
        },
        {
          property: "temp.end_time",
          direction: "DESC"
        }
      ],
      proj_category: "1",
      projCategoryList: [
        { key: "1", value: "预计项目" },
        { key: "2", value: "实际项目" }
      ],
      keyList: [
        "proj_category",
        "project_name",
        "belong_djs_name",
        "inst_title",
        "inst_id"
      ],
      operation: ["EQUAL", "LIKE", "LIKE", "LIKE", "EQUAL"],
      djs_name: "",
      project_name: "",
      filterVal: [
        { label: "流程编号", key: "instId", width: "150px" },
        {
          key: "instTitle",
          label: "流程标题",
          width: "250px",
          isLink: true
        },
        { key: "orgName", label: "商场名称" },
        { key: "orgId", label: "商场组织编码" },
        {
          key: "projCategory",
          format: (value, row) => {
            return value == "1" ? "预计项目" : "实际项目";
          },
          label: "分类"
        },
        { key: "projectName", label: "目标达成激励" },
        { key: "num", label: "数量" },
        { key: "price", label: "单价" },
        { key: "rewardAmount", label: "奖励金额" },
        { key: "belongDjsName", label: "所属点将师" },
        { key: "djsType", label: "点将师类型" },
        { key: "startTime", label: "点将申请时间", width: "140px" },
        { key: "endTime", label: "点将结束时间", width: "140px" }
      ]
    };
  }
};
</script>
<style lang="scss" scoped></style>
