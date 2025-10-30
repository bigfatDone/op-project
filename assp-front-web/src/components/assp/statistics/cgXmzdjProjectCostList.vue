<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container style="margin: 0 auto">
      <el-header height="80px;">
        <div style="padding: 10px 0">
          <el-form inline label-position="right" size="mini">
            <el-form-item label="流程编号">
              <el-input
                v-model="inst_id"
                clearable
                placeholder="请输入流程编号精准搜索"
              ></el-input>
            </el-form-item>
            <el-form-item label="流程标题">
              <el-input
                v-model="inst_title"
                clearable
                placeholder="请输入流程标题模糊搜索"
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
      exportTitle: "项目费用表",
      searchUrl: "${portal}/assp/djsProjectBased/v1/listProjCost",
      sorter: [
        {
          property: "temp.end_time",
          direction: "DESC"
        }
      ],
      keyList: ["inst_title", "inst_id"],
      operation: ["LIKE", "EQUAL"],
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
        { key: "orgBelongClassifySalesName", label: "所属经销部" },
        { key: "expectedOnlineFee", label: "预计商场线上实付费用" },
        { key: "expectedOfflineFee", label: "预计商场线下应付费用" },
        { key: "expectCost", label: "预计点将费用" },
        { key: "actualOnlineFee", label: "实际商场线上实付费用" },
        { key: "actualOfflineFee", label: "实际商场线下应付费用" },
        { key: "actualCost", label: "实际点将费用" },
        { key: "startTime", label: "点将申请时间", width: "140px" },
        { key: "endTime", label: "点将结束时间", width: "140px" }
      ]
    };
  }
};
</script>
<style lang="scss" scoped></style>
