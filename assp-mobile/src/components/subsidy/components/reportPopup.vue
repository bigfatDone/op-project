<template>
  <div class="reportPopup">
    <div class="reportPopupContent">
      <div class="header">
        <van-icon name="apps-o" class="appsIcon" />
        <span>所属事业部</span>
      </div>
      <van-radio-group v-model="classify">
        <van-cell-group>
          <van-cell
            v-for="(item, index) in reportPopupList"
            :key="index"
            :title="item.classifyName"
            clickable
            @click="changeClassify(item)"
          >
            <template #right-icon>
              <van-radio :name="item.classify" />
            </template>
          </van-cell>
        </van-cell-group>
      </van-radio-group>
      <div class="header">
        <van-icon name="apps-o" class="appsIcon" />
        <span>填报类型</span>
      </div>
      <van-radio-group v-model="reportType">
        <van-cell-group>
          <van-cell
            v-for="(item, index) in reportTypeList"
            :key="index"
            :title="item.title"
            clickable
            @click="changeReportType(item)"
          >
            <template #right-icon>
              <van-radio :name="item.code" />
            </template>
          </van-cell>
        </van-cell-group>
      </van-radio-group>
      <div class="header">
        <van-icon name="apps-o" class="appsIcon" />
        <span>所属流程</span>
      </div>
      <van-radio-group v-model="flow">
        <van-cell-group>
          <van-cell
            v-for="(item, index) in flowList"
            :key="index"
            :title="item.title"
            clickable
            @click="changeFlow(item)"
          >
            <template #right-icon>
              <van-radio :name="item.code" />
            </template>
          </van-cell>
        </van-cell-group>
      </van-radio-group>
    </div>
    <div class="reportPopupFooter">
      <van-row>
        <van-col span="8">
          <van-button type="default" :block="btnBlock" @click="allSearch()"
            >全选</van-button
          >
        </van-col>
        <van-col span="8">
          <van-button type="default" :block="btnBlock" @click="resetSearch()"
            >重置</van-button
          >
        </van-col>
        <van-col span="8">
          <van-button type="warning" :block="btnBlock" @click="toSearch()"
            >确认</van-button
          >
        </van-col>
      </van-row>
    </div>
  </div>
</template>

<script>
import Vue from "vue";
import { Radio, RadioGroup, Cell, CellGroup, Col, Row } from "vant";

Vue.use(Radio);
Vue.use(RadioGroup);
Vue.use(Cell);
Vue.use(CellGroup);
Vue.use(Col);
Vue.use(Row);
export default {
  name: "reportPopup",
  props: ["popupList"],
  data() {
    return {
      classify: "",
      reportType: "",
      flow: "",
      reportPopupList: [],
      classifySelect: [],
      reportTypeList: [],
      flowList: [],
      btnBlock: true
    };
  },
  mounted() {
    this.filterPopupList();
    this.classify = this.$route.query.classify;
    if (this.classify) this.getInitSearch();
  },
  methods: {
    filterPopupList() {
      this.reportPopupList = [];
      this.popupList.forEach(item => {
        if (item.classifyEnterArr.length) {
          this.reportPopupList.push(item);
        }
      });
    },
    getInitSearch() {
      const classifyObj = this.reportPopupList.find(
        x => x.classify === this.classify
      );
      this.changeClassify(classifyObj, true);
      this.reportType = Number(this.$route.query.flowReportType);
      const reportTypeObj = this.reportTypeList.find(
        x => x.code === this.reportType
      );
      this.changeReportType(reportTypeObj, true);
      this.flow = this.$route.query.flow;
    },
    changeClassify(item, isInit) {
      if (this.classify === item.classify && !isInit) {
        this.resetSearch();
      } else {
        this.classify = item.classify;
        this.reportType = "";
        this.reportTypeList = item.classifyEnterArr;
        this.flow = "";
        this.flowList = [];
      }
    },
    changeReportType(item, isInit) {
      if (this.reportType === item.code && !isInit) {
        this.reportType = "";
        this.flow = "";
        this.flowList = [];
      } else {
        this.reportType = item.code;
        this.flow = "";
        this.flowList = item.enterArr;
      }
    },
    changeFlow(item) {
      if (this.flow === item.code) {
        this.flow = "";
      } else {
        this.flow = item.code;
      }
    },
    resetSearch() {
      this.classify = "";
      this.reportType = "";
      this.reportTypeList = [];
      this.flow = "";
      this.flowList = [];
    },
    toSearch() {
      this.$emit("popSearch", {
        classify: this.classify,
        reportType: this.reportType,
        flow: this.flow
      });
    },
    allSearch() {
      this.resetSearch();
      this.toSearch();
    }
  }
};
</script>

<style scoped>
.reportPopup {
  color: #333;
  height: 100vh;
  display: flex;
  flex-direction: column;
}
.reportPopup .header {
  height: 40px;
  display: flex;
  align-items: center;
  font-weight: bold;
}
.appsIcon {
  font-size: 24px;
  padding: 0 6px 0 8px;
}
.reportPopup >>> .van-radio__icon .van-icon {
  border: none;
}
.reportPopup >>> .van-radio__icon--checked .van-icon {
  color: #fff;
  background-color: #ff976a;
  border: none;
}
.reportPopupContent {
  flex: 1;
  overflow: scroll;
}
</style>
