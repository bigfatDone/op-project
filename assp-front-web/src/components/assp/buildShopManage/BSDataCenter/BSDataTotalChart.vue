<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container style="margin: 0 auto">
      <el-header height="80px;">
        <div>
          <el-form inline label-position="right" size="mini">
            <el-form-item> <BSTimeSelector v-model="seleTime" /></el-form-item>
            <el-form-item label="所属事业部">
              <BSClassifySelector
                ref="djRelation"
                v-model="businessOnlineId"
                :updateClassify="updateClassify"
                :type="0"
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
        <div :id="id" class="chart" style="width: 100%; height: 600px"></div>
      </el-main>
    </el-container>
  </div>
</template>

<script>
import req from "@/request.js";
import BSClassifySelector from "../Components/BSClassifySelector.vue";
import BSTimeSelector from "./BSTimeSelector.vue";

export default {
  components: {
    BSClassifySelector,
    BSTimeSelector
  },
  data() {
    return {
      id: "BSDataTotalChart",
      seleTime: [],
      fullscreenLoading: false,
      businessOnlineId: "",
      curClassifys: [],
      myChart: null
    };
  },
  computed: {},
  watch: {},
  mounted() {
    window.onresize = () => {
      this.myChart.resize();
    };
  },
  methods: {
    initChart(list) {
      let xAxisData = [];
      let legendData = ["项目总数", "已完结项目数", "超期项目"];
      let labelPosition = ["top", "top", "top"];
      let seriesData = [];
      const colorList = [
        "rgba(2, 167, 240, 1)",
        "rgba(245, 154, 35, 1)",
        "rgba(217, 0, 27, 1)"
      ];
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
      var allXAxisData = this.curClassifys;
      if (this.businessOnlineId) {
        var curClassify = this.curClassifys.find(obj => {
          return obj.orgBelongMarketClassify == this.businessOnlineId;
        });
        if (curClassify) allXAxisData = [curClassify];
      }
      allXAxisData.forEach(obj => {
        var item = list.find(tar => {
          return obj.orgBelongMarketClassify == tar.belongMarketClassify;
        });
        xAxisData.push(obj.orgBelongMarketClassifyName);
        seriesData[0].data.push(item ? item.sysNum : null);
        seriesData[1].data.push(item ? item.selfEndNum : null);
        seriesData[2].data.push(
          item ? item.selfPostponeNum + item.selfPostponeNum2 : null
        );
      });
      this.myChart = this.$echarts.init(document.getElementById(this.id));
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
            formatter: "{value}"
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
    setFirstTime(data) {
      if (!data || data.length) {
        this.search();
        return;
      }
      var newList = [];
      data.forEach(item => {
        if (item.templateName == "总体") {
          newList.push(item);
        }
      });
      this.initChart(newList);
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
        .post("${ssms}/projectStatistics/project", queryFilter)
        .then(res => {
          if (res && res.data && res.data.data) {
            this.formatData(res.data.data);
          } else {
            this.initChart([]);
          }
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    formatData(list) {
      var newList = [],
        codeList = [],
        totalIndex = -1;
      list.forEach(item => {
        if (codeList.indexOf(item.belongMarketClassify) == -1) {
          if (codeList.length) this.setTotalData(newList[totalIndex]);
          codeList.push(item.belongMarketClassify);
          let totalItem = { ...item };
          totalItem.subItem = [item];
          totalIndex++;
          newList.push(totalItem);
        } else {
          newList[totalIndex].subItem.push(item);
        }
      });
      this.setTotalData(newList[totalIndex]);
      this.initChart(newList);
    },
    setTotalData(totalItem) {
      let notShowKey = [
        "sysNum",
        // "sysEndNum",
        // "sysPostponeNum",
        "selfEndNum",
        "selfPostponeNum",
        "selfPostponeNum2"
      ];
      notShowKey.forEach(key => {
        totalItem[key] = 0;
      });
      totalItem.subItem.forEach(item => {
        notShowKey.forEach(key => {
          if (item[key]) totalItem[key] += item[key];
        });
      });
    },
    getQuerys() {
      var queryFilter = { pageNo: 1, pageSize: 500 };
      if (this.businessOnlineId) {
        queryFilter.belongMarketClassifies = [this.businessOnlineId];
      }
      if (this.seleTime && this.seleTime.length == 2) {
        queryFilter.dateTimes = [
          this.seleTime[0] + " 00:00:00",
          this.seleTime[1] + " 23:59:59"
        ];
      }
      return queryFilter;
    },
    updateClassify(data, orgClassify, userType, isGetData) {
      this.curClassifys = data;
    }
  }
};
</script>

<style lang="scss" scoped></style>
