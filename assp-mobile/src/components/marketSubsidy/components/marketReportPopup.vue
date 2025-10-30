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
      <template v-if="!isHideType">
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
      </template>
      <template v-if="!isHideYear">
        <div class="header">
          <van-icon name="apps-o" class="appsIcon" />
          <span>所属年份</span>
        </div>
        <van-radio-group v-model="year">
          <van-cell-group>
            <van-cell
              v-for="(item, index) in yearList"
              :key="index"
              :title="item.title"
              clickable
              @click="changeYear(item)"
            >
              <template #right-icon>
                <van-radio :name="item.code" />
              </template>
            </van-cell>
          </van-cell-group>
        </van-radio-group>
      </template>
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
import { Radio, RadioGroup, Cell, CellGroup, Col, Row, Toast } from "vant";

Vue.use(Radio);
Vue.use(RadioGroup);
Vue.use(Cell);
Vue.use(CellGroup);
Vue.use(Col);
Vue.use(Row);
export default {
  name: "marketReportPopup",
  props: ["popupList", "isHideType", "isMaterial", "reportRecordType"],
  data() {
    return {
      classify: "",
      reportType: "",
      year: "",
      reportPopupList: [],
      classifySelect: [],
      reportTypeList: [],
      yearList: [
        { title: "全部", code: "" },
        {
          title: new Date().getFullYear() - 2,
          code: new Date().getFullYear() - 2
        },
        {
          title: new Date().getFullYear() - 1,
          code: new Date().getFullYear() - 1
        },
        { title: "今年", code: new Date().getFullYear() },
        {
          title: new Date().getFullYear() + 1,
          code: new Date().getFullYear() + 1
        }
      ],
      btnBlock: true
    };
  },
  computed: {
    isHideYear() {
      return (
        this.isMaterial &&
        [2, 6].some(i => i == this.reportType) &&
        this.reportRecordType === 0
      );
    }
  },
  mounted() {
    this.filterPopupList();
    this.classify = this.$route.query.classify;
    if (this.classify) this.getInitSearch();
  },
  methods: {
    filterPopupList() {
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
      this.year = this.$route.query.year;
    },
    changeClassify(item, isInit) {
      if (this.classify === item.classify && !isInit) {
        this.resetSearch();
      } else {
        this.classify = item.classify;
        this.reportType = "";
        this.reportTypeList = item.classifyEnterArr.filter(i => {
          return !["调整补贴", "通用补贴(集团)", "通用补贴"].includes(i.title);
        });
        // 促销物料和厨电激励
        if (this.isMaterial && this.reportRecordType === 0) {
          if (this.classify == "OP-CG0") {
            this.reportTypeList.push(
              {
                code: 2,
                title: "申报填报"
              },
              {
                code: 6,
                title: "促销物料"
              }
            );
          } else if (
            ["OP-YG0", "OP-DJG1", "OP-MM0", "OP-GD0", "OB-OBL1"].includes(
              this.classify
            )
          )
            this.reportTypeList.push({
              code: 6,
              title: "促销物料"
            });
        }
      }
    },
    changeReportType(item, isInit) {
      if (this.reportType === item.code && !isInit) {
        this.reportType = "";
      } else {
        this.reportType = item.code;
      }
    },
    changeYear(item) {
      if (this.year === item.code) {
        this.year = "";
      } else {
        this.year = item.code;
      }
    },
    resetSearch() {
      this.classify = "";
      this.reportType = "";
      this.reportTypeList = [];
      this.year = "";
    },
    toSearch() {
      if (this.classify && !this.reportType) {
        Toast("请选择填报类型");
        return;
      }
      this.$emit("popSearch", {
        classify: this.classify,
        reportType: this.reportType,
        year: this.year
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
