<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-form inline label-position="right" size="mini">
      <StatisticsType v-model="type" />
      <StatisticsType type="1" v-model="year" :clearable="true" />
      <StatisticsType type="2" v-model="month" :clearable="true" />
      <el-form-item label="所属事业部">
        <BSClassifySelector
          ref="djRelation"
          :classifyList="classifyList"
          v-model="belong_market_classify"
          :multiple="true"
          placeholder="全部事业部"
        />
      </el-form-item>
      <el-form-item>
        <el-button icon="el-icon-search" @click="search()" type="primary"
          >搜索
        </el-button>
      </el-form-item>
      <el-form-item>
        <el-button
          v-if="hasPermission('totalTableExport')"
          icon="el-icon-right"
          @click="exportExcel"
          type="primary"
          >导出
        </el-button>
      </el-form-item>
    </el-form>
    <el-table
      :row-style="rowStyle"
      ref="mainTable"
      :data="tableData"
      border
      row-key="id"
      :max-height="tableHeight"
      :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
    >
      <el-table-column type="index" width="50" align="center" label="序号" />
      <el-table-column
        v-for="(item, index) in tableHead"
        :width="item.width"
        :property="item.key"
        :align="item.align || 'center'"
        :fixed="item.fixed"
        :key="index"
      >
        <template slot="header">
          {{ item.label }}
          <el-tooltip :content="item.content" v-if="item.content">
            <i class="el-icon-question"></i>
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
import req from "@/request.js";
import BSClassifySelector from "@/components/assp/buildShopManage/Components/BSClassifySelector.vue";
import StatisticsType from "../components/statisticsType.vue";
import Permission from "@/mixins/permission.js";
import { downloadFile } from "@/helper/tool";

export default {
  mixins: [Permission],
  components: {
    BSClassifySelector,
    StatisticsType
  },
  props: {
    classifyList: Array
  },
  data() {
    return {
      type: 0,
      year: null,
      month: null,
      tableData: [],
      oriData: [],
      fullscreenLoading: false,
      belong_market_classify: "",
      tableHeight: `${document.documentElement.clientHeight}` - 200,
      tableHead: [
        {
          width: "152",
          key: "belongMarketClassifyName",
          label: "所属事业部",
          align: "left"
          // fixed: true
        },
        {
          width: "120",
          key: "djTypeName",
          label: "点将类型"
          // fixed: true
        },
        {
          key: "totalOrder",
          label: "点将总单量",
          tooltip: "此数据已剔除掉终止的单"
        },
        {
          key: "endOrder",
          label: "完结单量"
        },
        {
          key: "runningOrder",
          label: "正常运行中单量"
        },
        {
          key: "backOrder",
          label: "驳回单量"
        },
        {
          key: "stopOrder",
          label: "终止单量"
        },
        {
          key: "passOrder",
          label: " 一次性通过单量",
          content: "指全程没有过驳回的单量"
        },
        {
          key: "passOrderRate",
          label: "一次性单量通过率"
        },
        {
          key: "nonPassOrder",
          label: " 非一次性通过单量",
          content: "指全程有过驳回的单量"
        },
        {
          key: "nonPassOrderRate",
          label: "非一次性单量通过率"
        },
        {
          key: "passOrderDays",
          label: "一次性通过单量平均耗时天数（天）"
        },
        {
          key: "nonPassOrderDays",
          label: "非一次性通过单量平均耗时天数（天）"
        },
        {
          key: "passOrderNumber",
          label: "一次性通过单量均处理人数（人）"
        },
        {
          key: "nonPassOrderNumber",
          label: "非一次性通过单量均处理人数（人）"
        },
        {
          key: "endOrderExpectDays",
          label: "已完结单预计点将总天数（天）"
        },
        {
          key: "endOrderActualityDays",
          label: "已完结单实际点将总天数（天）"
        },
        {
          key: "endOrderActualityAverageDays",
          label: "已完结单实际点将平均天数（天）"
        }
      ]
    };
  },
  filters: {},
  computed: {},
  watch: {
    // tableData: {
    //   handler() {
    //     this.$nextTick(() => {
    //       this.$refs.mainTable.doLayout();
    //     });
    //   },
    //   deep: true
    // }
  },
  mounted() {
    this.search();
  },
  methods: {
    rowStyle({ row, rowIndex }) {
      if (row.children) {
        return { height: "42px", fontWeight: "bold" };
      }
      return { height: "42px" };
    },
    getQuerys() {
      if (this.month && !this.year) {
        this.$message.warning("请先选择统计年份");
        return;
      }
      let queryFilter = {};
      var searchKey = ["type", "year", "month"];
      searchKey.forEach(key => {
        if (this[key] || key == "type") {
          queryFilter[key] = this[key];
        }
      });
      if (this.belong_market_classify) {
        queryFilter.belongMarketClassifyList =
          this.belong_market_classify.split(",");
      }
      return queryFilter;
    },
    search() {
      let queryFilter = this.getQuerys();
      if (!queryFilter) return;
      this.fullscreenLoading = true;
      req
        .post("${portal}/assp/djStatistics/v1/listJson", queryFilter)
        .then(res => {
          var newData = [];
          this.oriData = [];
          if (res && res.data && res.data.status) {
            var allData = res.data.data || [];
            this.oriData = allData;
            allData.forEach((item, index) => {
              let newItem = { id: `key${index}` };
              for (let key in item) {
                newItem[key] =
                  key == "passOrderRate" || key == "nonPassOrderRate"
                    ? this.filterRate(item[key])
                    : this.filterNull(item[key]);
              }
              if (item.djType == "total") {
                newItem.children = [];
                newData.push(newItem);
              } else {
                newData[newData.length - 1].children.push(newItem);
              }
            });
            newData.sort((before, next) => {
              return next.totalOrder - before.totalOrder;
            });
          }
          this.tableData = newData;
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    filterNull(value) {
      return value == null || value == undefined ? "/" : value;
    },
    filterRate(value) {
      if (value == null || value == undefined) return "/";
      // let fixed = value == 0 || value == 1 ? 0 : 2;
      // return (value * 100).toFixed(fixed) + "%";
      return value + "%";
    },
    exportExcel() {
      let queryFilter = this.getQuerys();
      if (!queryFilter) return;
      const loading = this.$loading({
        lock: true,
        text: "正在导出点将总体统计表",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      req
        .post("${portal}/assp/djStatistics/v1/export", queryFilter, "blob")
        .then(res => {
          downloadFile(res.data, "点将总体统计表.xlsx");
        })
        .finally(() => {
          loading.close();
        });
    },
    formatJson(filterVal, jsonData) {
      return jsonData.map(v =>
        filterVal.map(j => {
          return v[j.key.trim()];
        })
      );
    }
  }
};
</script>

<style lang="scss" scoped></style>
