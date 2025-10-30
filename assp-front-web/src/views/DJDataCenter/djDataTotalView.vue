<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <div id="bsDataTotal">
      <el-row :gutter="25">
        <el-col
          :span="8"
          class="bsDataTotalItem"
          v-for="(item, index) in totalData"
          :key="index"
        >
          <div class="bsDataTotalItemTop" :style="'background:' + color[index]">
            <el-row>
              <el-col :span="10"
                ><div style="font-size: 18px; color: #333">
                  {{ item.title }}
                </div></el-col
              >
              <el-col :span="14"
                ><div style="font-size: 36px; color: #fff; text-align: center">
                  {{ item.total }}
                </div></el-col
              >
            </el-row>
          </div>
          <div class="bsDataTotalItemBot">
            <el-row :gutter="5">
              <el-col
                :sm="24"
                :md="12"
                :xl="8"
                v-for="(obj, i) in item.subAttr"
                :key="i"
                ><div class="bsDataTotalItemvalue">
                  {{ obj }}&nbsp;&nbsp;{{ item.subData[i] }}
                </div></el-col
              >
            </el-row>
          </div>
        </el-col>
      </el-row>
    </div>
    <div id="bsDataTotalTable" class="bsDataTotalWarp">
      <div class="bsDataTotalTitle">总体统计表</div>
      <TotalTable v-if="classifyList.length" :classifyList="classifyList" />
    </div>
    <div id="bsDataTotalComp" class="bsDataTotalWarp">
      <div class="bsDataTotalTitle">单据统计图</div>
      <ProcessChart
        ref="processChart"
        v-if="classifyList.length"
        :classifyList="classifyList"
      />
    </div>
    <div id="bsDataTotalProject" class="bsDataTotalWarp">
      <div class="bsDataTotalTitle">事业部趋势表</div>
      <BusinessChart
        ref="businessChart"
        v-if="classifyList.length"
        :classifyList="classifyList"
         :djDataSortList="djDataSortList"
      />
    </div>
    <div id="bsDataTotalChart" class="bsDataTotalWarp">
      <div class="bsDataTotalTitle">事业部点将类型趋势表</div>
      <DjTypeChart ref="djTypeChart" :djDataSortList="djDataSortList" />
    </div>
    <div class="fixBtn">
      <div @click="scrollToTarget('#bsDataTotalTable')" class="scrollBox">
        <img :src="`${ossPath}/ASSP/SSMS/more.png`" alt="" />
        <div>总体表</div>
      </div>
      <div @click="scrollToTarget('#bsDataTotalComp')" class="scrollBox">
        <img :src="`${ossPath}/ASSP/SSMS/tributaryInfo.png`" alt="" />
        <div>单据图</div>
      </div>
      <div @click="scrollToTarget('#bsDataTotalProject')" class="scrollBox">
        <img :src="`${ossPath}/ASSP/SSMS/proProcess.png`" alt="" />
        <div>事业部</div>
      </div>
      <div @click="scrollToTarget('#bsDataTotalChart')" class="scrollBox">
        <img :src="`${ossPath}/ASSP/SSMS/proInfo.png`" alt="" />
        <div>点将类型</div>
      </div>
      <div @click="scrollToTarget('#bsDataTotal')">
        <i class="toTopBtn el-icon-caret-top"></i>
      </div>
    </div>
  </div>
</template>

<script>
import req from "@/request.js";
import BusinessChart from "./subView/businessChart.vue";
import DjTypeChart from "./subView/djTypeChart.vue";
import ProcessChart from "./subView/processChart.vue";
import TotalTable from "./subView/totalTable.vue";

export default {
  components: {
    BusinessChart,
    DjTypeChart,
    ProcessChart,
    TotalTable
  },
  data() {
    return {
      fullscreenLoading: false,
      ossPath: "https://mtdsrestest.oppein.com",
      totalData: [
        {
          title: "点将总单量",
          total: 0,
          subAttr: ["完结单数", "运行中单数", "终止单数", "驳回单数"],
          subData: [0, 0, 0, 0, 0, 0]
        },
        {
          title: "任务总数量",
          total: 0,
          subAttr: ["已办结任务数量", "在途任务数"],
          subData: [0, 0]
        }
      ],
      classifyList: [],
      djDataSortList: [],
      color: ["rgba(250, 205, 145, 0.74)", "rgba(0, 191, 191, 0.74)"]
    };
  },
  computed: {},
  watch: {},
  created() {
    this.getAllClassify();
  },
  mounted() {
    this.fullscreenLoading = true;
    req.get("${portal}/assp/djStatistics/v1/getTotalOrder").then(res => {
      if (res && res.data && res.data.data) {
        var data = res.data.data;
        this.totalData[0].total = data.totalOrder;
        this.totalData[0].subData = [
          data.endOrder,
          data.runningOrder,
          data.stopOrder,
          data.backOrder
        ];
      }
    });
    req
      .get("${portal}/assp/djStatistics/v1/getTotalTask")
      .then(res => {
        if (res && res.data && res.data.data) {
          var data = res.data.data;
          this.totalData[1].total = data.totalTask;
          this.totalData[1].subData = [data.endTask, data.runningTask];
        }
      })
      .finally(() => {
        this.fullscreenLoading = false;
      });
    window.addEventListener(
      "scroll",
      () => {
        this.$refs.processChart && this.$refs.processChart.initPage();
        this.$refs.businessChart && this.$refs.businessChart.initPage();
        this.$refs.djTypeChart && this.$refs.djTypeChart.initPage();
      },
      true
    );
    window.onresize = () => {
      this.$refs.processChart
        && this.$refs.processChart.myChart
        && this.$refs.processChart.myChart.resize();
      this.$refs.businessChart
        && this.$refs.businessChart.myChart
        && this.$refs.businessChart.myChart.resize();
      this.$refs.djTypeChart
        && this.$refs.djTypeChart.myChart
        && this.$refs.djTypeChart.myChart.resize();
    };
  },
  methods: {
    getAllClassify() {
      req.get("${portal}/assp/flowSelect/v1/getAllDjTypeOrg").then(res => {
        console.log(res);
        var allDjType = res && res.data && res.data.data ? res.data.data : [];
        var classifyList = [];
        var classifyCodes = [];
        allDjType.forEach(item => {
          if (!classifyCodes.includes(item.businessLineId)) {
            classifyCodes.push(item.businessLineId);
            classifyList.push({
              orgBelongMarketClassify: item.businessLineId,
              orgBelongMarketClassifyName: item.businessLine
            });
          }
        });
        this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
          var djDataSort = res["djDataSort"] || [];
          djDataSort.sort((be, ne) => {
            return parseInt(be.key) - parseInt(ne.key);
          });
          this.djDataSortList = djDataSort.map(item => {
            return item.name;
          });
          classifyList.forEach(item => {
            var index = this.djDataSortList.indexOf(item.orgBelongMarketClassify);
            item.index = index == -1 ? 999 : index;
          });
          classifyList.sort((be, ne) => {
            return be.index - ne.index;
          });
          this.classifyList = classifyList;
        });
      });
    },
    scrollToTarget(id) {
      document.querySelector(id).scrollIntoView({
        behavior: "smooth",
        block: "start",
        inline: "nearest"
      });
    }
  }
};
</script>

<style lang="scss" scoped>
#bsDataTotal {
  display: block;
  width: 100%;
  padding-top: 8px;
}
.bsDataTotalWarp {
  box-sizing: border-box;
  display: block;
  width: 100%;
  margin-top: 60px;
  box-shadow: 3px 3px 5px rgba(0, 0, 0, 0.35);
  padding: 0 20px 20px;
  .bsDataTotalTitle {
    line-height: 80px;
    font-family: "Arial Negreta", "Arial Normal", "Arial", sans-serif;
    font-weight: 700;
    font-style: normal;
    font-size: 22px;
    color: #000000;
    text-align: center;
  }
}
.bsDataTotalItemTop {
  box-sizing: border-box;
  height: 100px;
  line-height: 100px;
  padding: 0 20px;
  font-weight: 700;
}
.bsDataTotalItemBot {
  box-sizing: border-box;
  min-height: 100px;
  padding: 28px 22px 4px;
  background-color: #fff;
  box-shadow: 3px 3px 5px rgba(0, 0, 0, 0.35);
  .bsDataTotalItemvalue {
    color: #333;
    margin-bottom: 18px;
    line-height: 16px;
  }
}
.fixBtn {
  position: fixed;
  right: 5px;
  bottom: 50px;
  box-shadow: 0px 0px 10px rgb(0 0 0 / 35%);
  border-radius: 99px;
  background-color: #fff;
  padding: 20px 10px 10px 10px;
  text-align: center;
  z-index: 100;
  opacity: 0.4;
  .scrollBox {
    border-bottom: 1px solid #eee;
    padding: 10px 0;
    cursor: pointer;
    img {
      width: 40px;
    }
  }
  .toTopBtn {
    font-size: 30px;
    cursor: pointer;
  }
}
.fixBtn:hover {
  opacity: 1;
}
</style>
