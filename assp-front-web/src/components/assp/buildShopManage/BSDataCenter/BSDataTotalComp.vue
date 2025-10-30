<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container style="margin: 0 auto">
      <el-header height="80px;">
        <div>
          <el-form inline label-position="right" size="mini">
            <el-form-item label="统计年份">
              <ht-select
                v-model="curYear"
                placeholder="选择统计年份"
                :options="allYears"
              />
            </el-form-item>
            <el-form-item label="所属事业部">
              <BSClassifySelector
                ref="djRelation"
                v-model="businessOnlineId"
                :updateClassify="updateClassify"
              />
            </el-form-item>
            <el-form-item>
              <el-button icon="el-icon-search" @click="search(1)" type="primary"
                >查询
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-header>
      <el-main style="padding-top: 0">
        <div :id="id" class="chart" style="width: 100%; height: 600px;"></div>
      </el-main>
    </el-container>
  </div>
</template>

<script>
import req from "@/request.js";
import BSClassifySelector from "../Components/BSClassifySelector.vue";

export default {
  name: "BSProjectOrder",
  components: {
    BSClassifySelector
  },
  data() {
    var curYear = new Date().getFullYear();
    var allYears = [];
    for (let year = curYear; year >= 2022; year--) {
      allYears.push({ key: year, value: year });
    }
    return {
      id: "BSDataTotalComp",
      tableData: [],
      fullscreenLoading: false,
      businessOnlineId: "",
      curClassifys: [],
      curYear: curYear,
      allYears: allYears
    };
  },
  computed: {},
  watch: {
    businessOnlineId(nval, old) {
      this.search();
    }
  },
  mounted() {
    window.onresize = () => {
      this.myChart.resize();
    };
  },
  methods: {
    initChart(list) {
      var allData = [];
      for (let key in list) {
        let index = key.split("-")[1];
        if (!index) continue;
        allData[index] = list[key];
      }
      let xAxisData = [];
      let classifyList = [];
      let legendData = this.curClassifys.map(item => {
        classifyList.push(item.orgBelongMarketClassify);
        return item.orgBelongMarketClassifyName;
      });
      let labelPosition = "top";
      let seriesData = [];
      const colorList = [
        "rgba(129, 211, 248, 1)",
        "rgba(245, 154, 35, 1)",
        "rgba(255, 255, 0, 1)",
        "rgba(217, 0, 27, 1)",
        "rgba(149, 242, 4, 1)"
      ];
      legendData.forEach((item, index) => {
        seriesData.push({
          name: item,
          type: "line",
          data: [],
          emphasis: {
            focus: "series",
            blurScope: "coordinateSystem"
          },
          label: {
            show: true,
            position: labelPosition,
            fontSize: 16,
            color: colorList[index % 5],
            formatter: "{c}%"
          }
        });
      });
      var flag = false;
      var totalEndList = [], postponeNumList = [];
      allData.forEach((item, index) => {
        if (!item || !item.length) {
          if (flag) {
            xAxisData.push(index + "月");
            seriesData.forEach((item, classifyIndex) => {
              seriesData[classifyIndex].data.push(0);
            });
          }
          return;
        }
        flag = true;
        xAxisData.push(index + "月");
        let totalEnd = [], postponeNum = [], isNull = [];
        seriesData.forEach(item => {
          totalEnd.push(0);
          postponeNum.push(0);
          isNull.push(false);
        });
        item.forEach(obj => {
          let classifyIndex = classifyList.indexOf(obj.belongMarketClassify);
          if (classifyIndex != -1) {
            isNull[classifyIndex] = true;
            if (obj.selfEndNum) totalEnd[classifyIndex] += obj.selfEndNum;
            if (obj.selfPostponeNum) postponeNum[classifyIndex] += obj.selfPostponeNum;
          }
        });
        totalEndList.push(totalEnd);
        postponeNumList.push(postponeNum);
        seriesData.forEach((item, index) => {
          let itemValue = null;
          if (isNull[index]) {
            itemValue = totalEnd[index]
              ? parseFloat(
                ((totalEnd[index] - postponeNum[index]) /
                  totalEnd[index] * 100
                ).toFixed(2))
              : 0
          }
          item.data.push(itemValue);
        });
      });
      this.myChart = this.$echarts.init(document.getElementById(this.id));
      // 指定图表的配置项和数据
      let option = {
        backgroundColor: "#2c343c",
        tooltip: {
          trigger: "axis",
          axisPointer: {
            type: "shadow"
          },
          formatter: function(params) {
            var relVal = params[0].name;
            for (var i = 0, l = params.length; i < l; i++) {
              let totalEnd = totalEndList[params[i].dataIndex][params[i].seriesIndex];
              let postponeNum = postponeNumList[params[i].dataIndex][params[i].seriesIndex];
              let value =
                params[i].value || params[i].value == 0 ? params[i].value : "-";
              relVal +=
                "<br/>" +
                params[i].marker +
                params[i].seriesName +
                ": " +
                value +
                "% (" + (totalEnd - postponeNum) + "/" + totalEnd + ")";
            }
            return relVal;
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
            formatter: "{value}%"
          }
        },
        series: seriesData,
        color: colorList
        // [
        //   "#5470c6",
        //   "#91cc75",
        //   "#fac858",
        //   "#ee6666",
        //   "#73c0de",
        //   "#3ba272",
        //   "#fc8452",
        //   "#9a60b4",
        //   "#ea7ccc"
        // ]
      };
      // 使用刚指定的配置项和数据显示图表。
      this.myChart.setOption(option);
    },
    hasPower() {
      if (!this.curClassifys || !this.curClassifys.length) {
        this.$message.warning("您没有此菜单的数据权限！");
        return false;
      }
      return true;
    },
    search() {
      if (!this.hasPower()) return;
      this.fullscreenLoading = true;
      let queryFilter = this.getQuerys();
      req
        .post("${ssms}/projectStatistics/projectTrend", queryFilter)
        .then(res => {
          if (res && res.data && res.data.data) {
            this.initChart(res.data.data);
          } else {
            this.initChart([]);
          }
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    getQuerys() {
      var queryFilter = { pageNo: 1, pageSize: 500 };
      if (this.businessOnlineId) {
        queryFilter.belongMarketClassifies = [this.businessOnlineId];
      }
      if (this.curYear) {
        queryFilter.year = this.curYear;
      }
      return queryFilter;
    },
    updateClassify(data, orgClassify, userType, isGetData) {
      this.curClassifys = data;
      this.search();
    }
  }
};
</script>

<style lang="scss" scoped></style>
