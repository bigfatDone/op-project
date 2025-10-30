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
    classifyList: Array
  },
  data() {
    return {
      id: "processChart",
      type: 0,
      year: null,
      month: null,
      fullscreenLoading: false,
      belong_market_classify: "",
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
      // const offsetHeight = offset.height;
      // 进入可视区域
      // console.log(offsetTop,offsetBottom)
      if (offsetTop <= window.innerHeight && offsetBottom >= 0) {
        // console.log("进入可视区域");
        this.isInit = true;
        this.search();
      }
      // } else {
      //   console.log("移出可视区域");
      // }
    },
    search() {
      if (this.month && !this.year) {
        this.$message.warning("请先选择统计年份");
        return;
      }
      this.fullscreenLoading = true;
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
      req
        .post("${portal}/assp/djStatistics/v1/chart", queryFilter)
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
      let legendData = ["点将单总数量", "完结单数量"];
      let labelPosition = ["top", "top"];
      let seriesData = [];
      const colorList = ["rgba(2, 167, 240, 1)", "rgba(245, 154, 35, 1)"];
      legendData.forEach((item, index) => {
        seriesData.push({
          name: item,
          type: "bar",
          data: [],
          emphasis: {
            focus: "series",
            blurScope: "coordinateSystem"
          },
          barMaxWidth: 50,
          label: {
            show: true,
            position: labelPosition[index],
            fontSize: 16,
            color: colorList[index]
          }
        });
      });
      var allXAxisData = this.classifyList;
      if (this.belong_market_classify) {
        allXAxisData = [];
        var hasChoClassify = this.belong_market_classify.split(",");
        this.classifyList.forEach(obj => {
          if (hasChoClassify.includes(obj.orgBelongMarketClassify))
            allXAxisData.push(obj);
        });
      }
      allXAxisData.forEach(obj => {
        var item = list.find(tar => {
          return obj.orgBelongMarketClassify == tar.belongMarketClassify;
        });
        xAxisData.push(obj.orgBelongMarketClassifyName);
        seriesData[0].data.push(item ? item.totalOrder : null);
        seriesData[1].data.push(item ? item.endOrder : null);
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
          bottom: "2%",
          top: "15%",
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
            fontSize: 14,
            rotate: 35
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
    }
  }
};
</script>

<style lang="scss" scoped></style>
