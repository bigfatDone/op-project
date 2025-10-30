<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-form inline label-position="right" size="mini">
      <StatisticsType v-model="type" />
      <StatisticsType type="1" v-model="year" />
      <el-form-item label="所属事业部">
        <ht-select
          v-model="belong_market_classify"
          :options="marketClassify"
          @change="clickClassify"
          :props="{ key: 'businessLineId', value: 'businessLine' }"
          placeholder="请选择事业部"
        />
      </el-form-item>
      <el-form-item label="点将类型">
        <ht-select
          v-model="dj_type"
          :options="djsTypeSelect"
          :props="{ key: 'djType', value: 'djTypeName' }"
          placeholder="全部点将类型"
          multiple
        />
      </el-form-item>
      <el-form-item>
        <el-button icon="el-icon-search" @click="search()" type="primary"
          >搜索
        </el-button>
      </el-form-item>
    </el-form>
    <div
      :id="id"
      class="chart"
      :style="`width: 100%; height: ${tableHeight}px`"
    ></div>
  </div>
</template>

<script>
import req from "@/request.js";
import BSClassifySelector from "@/components/assp/buildShopManage/Components/BSClassifySelector.vue";
import StatisticsType from "../components/statisticsType.vue";

export default {
  components: {
    BSClassifySelector,
    StatisticsType
  },
  props: {
    djDataSortList: Array
  },
  data() {
    return {
      id: "djTypeChart",
      type: 0,
      year: parseInt(new Date().getFullYear()),
      marketClassify: [],
      djsTypeSelect: [],
      fullscreenLoading: false,
      belong_market_classify: "",
      dj_type: "",
      tableHeight: `${document.documentElement.clientHeight}` - 220,
      isInit: false
    };
  },
  mounted() {
    this.myChart = this.$echarts.init(document.getElementById(this.id));
  },
  methods: {
    initPage() {
      if (this.isInit) return;
      const offset = this.$el.getBoundingClientRect();
      const offsetTop = offset.top;
      const offsetBottom = offset.bottom;
      if (offsetTop <= window.innerHeight && offsetBottom >= 0) {
        this.isInit = true;
        this.getDjType();
      }
    },
    getDjType() {
      this.$store
        .dispatch("ucenterDic/myClassifyAndDjType", [1, 1])
        .then(resp => {
          resp.forEach(item => {
            var index = this.djDataSortList.indexOf(item.businessLineId);
            item.index = index == -1 ? 999 : index;
          });
          resp.sort((be, ne) => {
            return be.index - ne.index;
          });
          this.marketClassify = resp;
          if (this.marketClassify[0]) {
            this.belong_market_classify = this.marketClassify[0].businessLineId;
            this.djsTypeSelect = this.marketClassify[0].djTypeList;
            this.search();
          }
        });
    },
    clickClassify(businessLineId) {
      this.dj_type = "";
      this.djsTypeSelect = [];
      for (let i = 0; i < this.marketClassify.length; i++) {
        if (businessLineId == this.marketClassify[i]["businessLineId"]) {
          if (this.marketClassify[i]) {
            this.djsTypeSelect = this.marketClassify[i].djTypeList;
          }
          return;
        }
      }
    },
    search() {
      this.fullscreenLoading = true;
      let queryFilter = {};
      var searchKey = ["type", "year"];
      searchKey.forEach(key => {
        if (this[key] || key == "type") {
          queryFilter[key] = this[key];
        }
      });
      if (this.belong_market_classify) {
        queryFilter.belongMarketClassifyList = [this.belong_market_classify];
      }
      var djTypes = [];
      if (!this.dj_type) {
        djTypes = this.djsTypeSelect.map(item => {
          return item.djType;
        });
      } else {
        djTypes = this.dj_type.split(",");
      }
      queryFilter.djTypeList = djTypes;
      req
        .post("${portal}/assp/djStatistics/v1/djTypeTrend", queryFilter)
        .then(res => {
          var newData = [];
          if (res && res.data && res.data.status) {
            var newData = res.data.data || [];
          }
          this.initChart(newData);
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    initChart(list) {
      let xAxisData = [];
      for (let i = 1; i <= 12; i++) {
        xAxisData.push(`${i}月`);
      }
      let labelPosition = "top";
      let seriesData = [],
        legendData = [];
      const colorList = [
        "#ff9900",
        "rgba(255, 255, 0, 1)",
        "#5470c6",
        "#91cc75",
        "#fac858",
        "#ee6666",
        "#229999",
        "#9ba272",
        "#ff99ff",
        "#9a60b4",
        "#0099ff",
        "rgba(129, 211, 248, 1)",
        "rgba(149, 242, 4, 1)",
        "rgba(217, 0, 27, 1)"
      ];
      list.forEach(item => {
        legendData.push(item.djTypeName);
        seriesData.push({
          name: item.djTypeName,
          type: "line",
          data: this.setSeriesData(item.trendMonths),
          emphasis: {
            focus: "series",
            blurScope: "coordinateSystem"
          },
          label: {
            show: true,
            position: labelPosition,
            fontSize: 16
          }
        });
      });
      // 指定图表的配置项和数据
      let option = {
        backgroundColor: "#2c343c",
        tooltip: {
          trigger: "axis",
          axisPointer: {
            type: "shadow"
          }
        },
        legend: {
          data: legendData,
          top: "3%",
          textStyle: {
            color: "#fff",
            fontSize: 14
          }
        },
        grid: {
          left: "4%",
          right: "4%",
          bottom: "4%",
          top: "16%",
          containLabel: true
        },
        xAxis: {
          type: "category",
          axisTick: { show: false },
          data: xAxisData,
          axisLine: {
            lineStyle: {
              color: "#fff"
            }
          },
          axisLabel: {
            interval: 0,
            color: "#fff",
            fontSize: 14
          }
        },
        yAxis: {
          type: "value",
          axisLine: {
            lineStyle: {
              color: "#fff"
            }
          },
          axisLabel: {
            color: "#fff",
            fontSize: 14,
            formatter: "{value}"
          }
        },
        series: seriesData,
        color: colorList
      };
      this.myChart.clear();
      // 使用刚指定的配置项和数据显示图表。
      this.myChart.setOption(option);
    },
    setSeriesData(list) {
      var newList = [];
      for (let i = 1; i <= 12; i++) {
        newList.push(null);
      }
      if (list && list.length) {
        let min = parseInt(list[0].month) - 1;
        let max = 11;
        if (this.year == new Date().getFullYear()) {
          max = parseInt(new Date().getMonth());
        }
        let j = 0;
        for (let i = min; i <= max; i++) {
          let cur = parseInt(list[j].month) - 1;
          if (cur == i) {
            newList[i] = list[j].totalOrder || 0;
            if (j < list.length - 1) j++;
          } else {
            newList[i] = 0;
          }
        }
      }
      return newList;
    }
  }
};
</script>

<style lang="scss" scoped></style>
