<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container style="margin: 0 auto">
      <el-header height="80px;">
        <div style="padding: 10px 0">
          <el-form inline label-position="right" size="mini">
            <el-form-item label="分类:">
              <ht-select
                v-model="djs_category"
                :options="djsCategoryList"
                placeholder="请选择分类"
              />
            </el-form-item>
            <el-form-item label="点将师姓名">
              <el-input
                v-model="djs_name"
                clearable
                placeholder="请输入点将师姓名模糊搜索"
              ></el-input>
            </el-form-item>
            <el-form-item label="点将师类型:">
              <ht-select
                v-model="djs_type"
                clearable
                :options="djsTypeList"
                placeholder="请选择点将师类型"
              />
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
            align="center"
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
    let specialList = JSON.parse(sessionStorage.getItem("bpmDic"))[
      "OP-CG0_ZY_XMZDJ"
    ];
    return {
      djs_category: "1",
      djsCategoryList: [
        { key: "1", value: "预计点将师" },
        { key: "2", value: "实际点将师" }
      ],
      djs_name: "",
      djs_type: "",
      djsTypeList: [
        { key: "0", value: "内部点将师" },
        { key: "1", value: "外部点将师" }
      ],
      keyList: [
        "djs_category",
        "djs_name",
        "djs_type",
        "inst_title",
        "inst_id"
      ],
      operation: ["EQUAL", "LIKE", "EQUAL", "LIKE", "EQUAL"],
      exportTitle: "点将师费用表",
      searchUrl: "${portal}/assp/djsProjectBased/v1/listDjsFee",
      sorter: [
        {
          property: "temp.inst_id",
          direction: "DESC"
        },
        {
          property: "temp.dj_end_dt",
          direction: "DESC"
        }
      ],
      filterVal: [
        { label: "流程编号", key: "instId", width: "150px" },
        {
          key: "instTitle",
          label: "流程标题",
          width: "250px",
          isLink: true
        },
        { key: "orgName", label: "商场名称" },
        {
          key: "orgId",
          label: "商场组织编码"
        },
        {
          key: "djsCategory",
          format: (value, row) => {
            return value == "1" ? "预计点将师" : "实际点将师";
          },
          width: "90px",
          label: "分类"
        },
        { key: "djsName", label: "点将师姓名" },
        {
          key: "djsType",
          label: "点将师类型",
          width: "90px",
          format: (value, row) => {
            return value == 1 ? "外部点将师" : "内部点将师";
          }
        },
        {
          key: "speciality",
          label: "点将师专业",
          width: "150px",
          format: (value, row) => {
            let showData = specialList.find(item => item.key === value);
            return showData ? showData.name : value;
          }
        },
        { key: "belongDeptName", label: "所属部门", width: "150px" },
        { key: "belongCompany", label: "所属公司" },
        { key: "dailySubsidy", label: "住宿补贴" },
        { key: "baseFee", label: "基础费用" },
        {
          key: "djStartDt",
          label: "点将时间",
          format: (value, row) => {
            return value + " - " + row.djEndDt;
          },
          width: "160px"
        },
        { key: "totalServiceDays", label: "点将服务天数" },
        { key: "djFee", label: "点将师费用" },
        { key: "startTime", label: "点将申请时间", width: "140px" },
        { key: "endTime", label: "点将结束时间", width: "140px" }
      ]
    };
  }
};
</script>
<style lang="scss" scoped></style>
