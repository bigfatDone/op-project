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
                ><div style="font-size: 18px; color: #333;">
                  {{ item.title }}
                </div></el-col
              >
              <el-col :span="14"
                ><div style="font-size: 36px; color: #fff;text-align:center;">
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
    <div id="bsDataTotalProject" class="bsDataTotalWarp">
      <div class="bsDataTotalContent">
        <div class="bsDataTotalTitle">事业部项目总体情况表</div>
        <BSDataTotalProject :setTotalChart="setTotalChart" />
      </div>
    </div>
    <div id="bsDataTotalChart" class="bsDataTotalWarp">
      <div class="bsDataTotalContent">
        <div class="bsDataTotalTitle">事业部项目汇总情况</div>
        <BSDataTotalChart ref="totalChart" />
      </div>
    </div>
    <div id="bsDataTotalComp" class="bsDataTotalWarp">
      <div class="bsDataTotalContent">
        <div class="bsDataTotalTitle">事业部项目按期完成率趋势</div>
        <BSDataTotalComp />
      </div>
    </div>
    <div class="fixBtn">
      <div @click="scrollToTarget('#bsDataTotalProject')" class="scrollBox">
        <img :src="`${ossPath}/ASSP/SSMS/proProcess.png`" alt="" />
        <div>项目总体</div>
      </div>
      <div @click="scrollToTarget('#bsDataTotalChart')" class="scrollBox">
        <img :src="`${ossPath}/ASSP/SSMS/proInfo.png`" alt="" />
        <div>项目汇总</div>
      </div>
      <div @click="scrollToTarget('#bsDataTotalComp')" class="scrollBox">
        <img :src="`${ossPath}/ASSP/SSMS/tributaryInfo.png`" alt="" />
        <div>完成率</div>
      </div>
      <div @click="scrollToTarget('#bsDataTotal')">
        <i class="toTopBtn el-icon-caret-top"></i>
      </div>
    </div>
  </div>
</template>

<script>
import req from "@/request.js";
import BSDataTotalProject from "./BSDataTotalProject.vue";
import BSDataTotalChart from "./BSDataTotalChart.vue";
import BSDataTotalComp from "./BSDataTotalComp.vue";

export default {
  components: {
    BSDataTotalProject,
    BSDataTotalChart,
    BSDataTotalComp
  },
  data() {
    return {
      fullscreenLoading: false,
      ossPath: "https://mtdsrestest.oppein.com",
      totalData: [
        {
          title: "项目总数",
          total: 0,
          subAttr: [
            "完结项目数",
            "进行中项目数",
            "终止项目数",
            "暂停项目数",
            "超期项目数",
            "延期项目数"
          ],
          subData: [0, 0, 0, 0, 0, 0]
        },
        {
          title: "节点总数",
          total: 0,
          subAttr: ["完结节点数", "进行中节点数"],
          subData: [0, 0]
        },
        {
          title: "任务总数",
          total: 0,
          subAttr: [
            "已完成任务数",
            "未处理任务数",
            "未到达任务数",
            "逾期任务数"
          ],
          subData: [0, 0, 0, 0]
        }
      ],
      color: [
        "rgba(250, 205, 145, 0.74)",
        "rgba(0, 191, 191, 0.74)",
        "rgba(2, 167, 240, 0.74)"
      ]
    };
  },
  computed: {},
  watch: {},
  mounted() {
    this.fullscreenLoading = true;
    req
      .get("${ssms}/projectStatistics/info")
      .then(res => {
        if (res && res.data && res.data.data) {
          var data = res.data.data;
          this.totalData[0].total = data.projectNum;
          this.totalData[0].subData = [
            data.projectEnded,
            data.projectRunning,
            data.projectTerminated,
            data.projectPause,
            data.projectPostpone,
            data.projectDelayed
          ];
          this.totalData[1].total = data.nodeNum;
          this.totalData[1].subData = [
            data.nodeCompleted,
            data.nodeProcessing,
            data.nodeTodo
          ];
          this.totalData[2].total = data.taskNum;
          this.totalData[2].subData = [
            data.taskCompleted,
            data.taskTodo,
            data.taskNotArrived,
            data.taskPostpone
          ];
        }
      })
      .finally(() => {
        this.fullscreenLoading = false;
      });
  },
  methods: {
    scrollToTarget(id) {
      document.querySelector(id).scrollIntoView({
        behavior: "smooth",
        block: "start",
        inline: "nearest"
      });
    },
    setTotalChart(data) {
      this.$refs.totalChart.setFirstTime(data);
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
  display: block;
  width: 100%;
  padding-top: 60px;
  .bsDataTotalContent {
    box-shadow: 3px 3px 5px rgba(0, 0, 0, 0.35);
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
