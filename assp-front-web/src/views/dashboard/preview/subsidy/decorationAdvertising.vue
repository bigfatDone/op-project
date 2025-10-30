<script>
import dayjs from "dayjs";
import ChartContainer from "@/views/dashboard/components/ChartContainer.vue";
import NodeViewDialog from "@/views/dashboard/components/NodeViewDialog.vue";
import ChartCard from "@/views/dashboard/components/ChartCard.vue";
import useDecorationSample from "@/views/dashboard/composables/useDecorationSample";
import subsidyReport from "@/api/subsidyReport";

import { mapActions } from "vuex";
export default {
  name: "decorationAdvertising",
  components: {
    ChartContainer,
    NodeViewDialog,
    ChartCard
  },
  provide() {
    return {
      searchForm: this.searchForm
    };
  },
  data() {
    return {
      loading: false,
      unwatch: null,
      chartDomList: [],
      yearList: [],
      searchForm: {
        year: dayjs().year(),
        startDt: "1".toString().padStart(2, "0"),
        endDt: dayjs()
          .month()
          .toString()
          .padStart(2, "0")
      },
      chartDomes: [],
      defaultDate: new Date(),
      monthList: []
    };
  },
  created() {
    this.yearList = ["单据完结年份", ...this.getYears()];
    this.onYear(dayjs().year(), false);
  },
  async mounted() {
    const _this = this;
    this.unwatch = this.$watch(
      () =>
        this.searchForm.year &&
        this.searchForm.startDt &&
        this.searchForm.endDt && [
          this.searchForm.startDt,
          this.searchForm.endDt
        ],
      function(val) {
        _this.renderChart(val);
      },
      { immediate: true }
    );
  },
  beforeDestroy() {
    if (this.unwatch) {
      this.unwatch();
    }
  },
  methods: {
    ...mapActions({
      setCurrentChartDomes: "dashboardStore/setCurrentChartDomes"
    }),
    async renderChart(val) {
      const { initChart, setChartData } = useDecorationSample();
      const _this = this;
      if (val && val.length) {
        _this.loading = true;
        _this.chartDomList = await _this.fetchData(val); // 获取图表数据
        _this.chartDomes = setChartData(_this.chartDomList); // 格式化图表数据
        // console.log("chartDomes", _this.chartDomes);
        _this.setCurrentChartDomes(_this.chartDomes); // 缓存store
        // 确保组件渲染完成后再初始化图表
        _this.$nextTick(() => {
          _this.chartDomes.forEach((item, pIndex) => {
            item.chartDomes.forEach((chart, cIndex) => {
              console.log(`initChart ${pIndex}_${cIndex}`, chart);
              initChart(`decorationSampleSubsidy_${pIndex}_${cIndex}`, chart);
            });
          });
          _this.loading = false;
        });
      }
    },
    getYears() {
      const currentYear = dayjs().year();
      const startYear = 2023;
      const yearsList = [];

      for (let year = currentYear; year >= startYear; year--) {
        yearsList.push(year);
      }

      return yearsList.sort((a, b) => a - b);
    },
    onYear(date, clear = true) {
      this.defaultDate = dayjs()
        .year(arguments[0])
        .toDate();
      let _monthList = [];
      if (clear) {
        this.searchForm.startDt = null;
        this.searchForm.endDt = null;
      }
      if (dayjs().year() === date) {
        const currentMonth = dayjs().month();
        _monthList = Array.from({ length: currentMonth }, (_, i) => {
          return (i + 1).toString().padStart(2, "0"); // 将月份格式化为两位数
        });
      } else {
        _monthList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
      }
      this.monthList = _monthList.map(m => {
        return {
          label: m + " 月",
          value: m
        };
      });
    },
    async fetchData(period) {
      const option = {
        year: this.searchForm.year,
        months: Array.from(
          { length: parseInt(period[1]) - parseInt(period[0]) + 1 },
          (_, i) => parseInt(period[0]) + i
        )
      };
      const { status, data } = await subsidyReport
        .reportSubsidy(option)
        .then(res => res.data);
      if (status) {
        return data;
      }
      return [];
    },
    padZero(num) {
      return num.toString().padStart(2, "0");
    },
    navigateToForm() {
      let titleYear =
        this.searchForm.endDt - this.searchForm.startDt === 11
          ? this.searchForm.year
          : `${this.searchForm.year}.${this.padZero(this.searchForm.startDt)}-${
              this.searchForm.year
            }.${this.padZero(this.searchForm.endDt)}`;
      const title = `${titleYear}装修样品+广告补贴情况报表`;
      this.$router.push({
        path: "/decorationAdvertisingForm",
        query: {
          title
        }
      });
    }
  }
};
</script>

<template>
  <div class="dashboard-container">
    <el-row style="margin-bottom: 5px;">
      <el-col :span="4">
        <el-select
          v-model="searchForm.year"
          @change="onYear"
          placeholder="请选择年份"
          clearable
        >
          <el-option
            v-for="(item, index) in yearList"
            :key="index"
            :disabled="index === 0"
            :label="item"
            :value="item"
          ></el-option>
        </el-select>
      </el-col>
      <el-col :span="8" style="display: flex; align-items: center;">
        <div style="margin-right: 10px;">单据完结月份</div>
        <el-select
          v-model="searchForm.startDt"
          popper-class="date-select"
          placeholder="开始月份"
          clearable
        >
          <el-option
            v-for="date in monthList"
            :key="date.value"
            :label="date.label"
            :value="date.value"
          ></el-option>
        </el-select>
        <span style="margin: 0 10px;">至</span>
        <el-select v-model="searchForm.endDt" placeholder="结束月份" clearable>
          <el-option
            v-for="date in monthList"
            :key="date.value"
            :label="date.label"
            :value="date.value"
            :disabled="searchForm.startDt && date < searchForm.startDt"
          ></el-option>
        </el-select>
      </el-col>
    </el-row>
    <div
      class="chart-container loading-tip"
      v-if="!loading && chartDomes.length === 0"
    >
      <i class="el-icon-warning-outline" /> 选择年月份加载统计图表
    </div>
    <div class="chart-container" v-loading="loading">
      <el-card
        shadow="never"
        v-for="(item, pIndex) in chartDomes"
        :key="pIndex"
      >
        <template #header>
          <div
            class="text-center"
            style="text-align: center;font-size: 16px;font-weight: bold;"
          >
            {{ item.name }}
          </div>
        </template>
        <chart-card
          v-for="(chart, cIndex) in item.chartDomes"
          :chart-dom="chart"
          :element-id="`decorationSampleSubsidy_${pIndex}_${cIndex}`"
          :key="cIndex"
          @show="
            value => $refs.nodeViewDialog.show(value, item.businessTypeCode)
          "
          show-node
        />
      </el-card>
    </div>
    <div class="action-panel">
      <el-button type="primary" @click="navigateToForm"
        >通过OA发送当前数据</el-button
      >
      <el-button
        type="primary"
        @click="$router.push('/decorationAdvertisingLogs')"
        >查看历史发送记录</el-button
      >
    </div>
    <node-view-dialog ref="nodeViewDialog" />
  </div>
</template>

<style scoped lang="scss">
@import "index";
.dashboard-container {
  padding-bottom: 80px;
  ::v-deep .el-card__header {
    padding: 5px 20px;
    border: none;
  }
  ::v-deep .el-card__body {
    padding: 0 20px 5px;
  }
}
.chart-container {
  min-height: calc(100vh - 260px);
}
.loading-tip {
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #999999;
  gap: 10px;
}
</style>
