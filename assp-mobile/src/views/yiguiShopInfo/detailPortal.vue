<template>
  <el-scrollbar :style="'height:' + formContentHeight + 'px;'">
    <van-tabs
      v-model="active"
      @change="onChangeTabs"
      line-width="50%"
      color="#F59A23"
      title-active-color="#F59A23"
      class="tabs"
    >
      <van-tab title="店面信息" :disabled="false" :name="0">
        <el-collapse v-model="activeNames">
          <el-collapse-item title="商场基本信息" name="1">
            <van-form
              input-align="right"
              label-width="150px"
              class="input_form"
              :class="{ formSpread: formSpread === true }"
              v-model="meetingDetails"
            >
              <van-field
                v-model="meetingDetails.orgName"
                label="商场名称"
                readonly
              />
              <van-field
                v-model="meetingDetails.orgSimpleName"
                label="商场简称"
                readonly
              />
              <van-field
                v-model="meetingDetails.orgNo"
                label="商场编码"
                readonly
              />
              <van-field
                v-model="meetingDetails.departmentName"
                class="specialColor"
                label="所属部门"
                readonly
              />
              <van-field
                v-model="meetingDetails.orgLevel"
                label="市场级别"
                readonly
              />
              <van-field
                v-model="meetingDetails.belongSalesType"
                label="经销商类型（衣柜）"
                class="specialColor"
                readonly
              />
            </van-form>
          </el-collapse-item>
          <el-collapse-item title="店面基础信息" name="2">
            <van-form
              input-align="right"
              label-width="120px"
              class="input_form"
              :class="{ formSpread: formSpread === true }"
              v-model="meetingDetails"
            >
              <van-field
                v-model="meetingDetails.shopName"
                label="店面名称"
                readonly
              />
              <van-field
                v-model="meetingDetails.shopNo"
                label="店面编码"
                readonly
              />
              <van-field
                v-model="meetingDetails.shopTypeDesc"
                label="店面类型"
                readonly
              />
              <van-field
                v-model="meetingDetails.marketName"
                label="卖场名称"
                class="specialColor"
                readonly
              />
              <van-field
                v-model="meetingDetails.marketType"
                class="specialColor"
                label="卖场类型"
                readonly
              />
              <van-field
                v-model="meetingDetails.shopLocationDesc"
                label="店面位置类型"
                readonly
              />
              <van-field
                v-model="meetingDetails.shopStatus"
                label="店面状态"
                readonly
              />
            </van-form>
          </el-collapse-item>
          <el-collapse-item title="店面整改期限" name="3">
            <el-table
              :row-style="{ height: '46px' }"
              :data="meetingDetails.rectificationPeriodList"
              style="width: 100%"
            >
              <el-table-column
                prop="rectificationType"
                label="应整改类型"
                width="250"
              >
                <template slot-scope="scope">
                  {{ translateRectificationType(scope.row.rectificationType) }}
                </template>
              </el-table-column>
              <el-table-column
                prop="shouldRectificationDate"
                label="应整改期限"
                align="center"
              >
              </el-table-column>
            </el-table>
          </el-collapse-item>
          <el-collapse-item title="店面面积信息" name="4">
            <van-form
              input-align="right"
              label-width="120px"
              class="input_form"
              :class="{ formSpread: formSpread === true }"
              v-model="meetingDetails"
            >
              <van-field
                v-model="meetingDetails.wardrobeArea"
                class="specialColor"
                label="集成家居面积m²"
                readonly
              />
              <van-field
                v-model="meetingDetails.floorNum"
                class="specialColor"
                label="店面楼层数"
                readonly
              />
              <van-field
                v-model="meetingDetails.totalArea"
                class="specialColor"
                label="总面积m²"
                readonly
              />
              <van-field
                v-model="meetingDetails.oneArea"
                class="specialColor"
                label="一楼面积m²"
                readonly
              />
              <van-field
                v-model="meetingDetails.twoArea"
                class="specialColor"
                label="二楼面积m²"
                readonly
              />
              <van-field
                v-model="meetingDetails.moreArea"
                class="specialColor"
                label="三楼及以上面积m²"
                readonly
              />
              <van-field
                v-model="meetingDetails.cupboardArea"
                class="specialColor"
                label="橱柜营业面积m²"
                readonly
              />
              <van-field
                v-model="meetingDetails.doorsArea"
                class="specialColor"
                label="木门营业面积m²"
                readonly
              />
              <van-field
                v-model="meetingDetails.homeAccessoryArea"
                class="specialColor"
                label="家配专区面积m²"
                readonly
              />
            </van-form>
          </el-collapse-item>
        </el-collapse>
      </van-tab>
      <van-tab title="整改记录" :disabled="false" :name="1">
        <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
          <van-list
            v-model="loading"
            :finished="finished"
            finished-text="没有更多了"
            @load="onLoad"
          >
            <div class="card">
              <van-row class="header">
                <van-col span="12">整改类型</van-col>
                <van-col span="12">整改年月</van-col>
              </van-row>
              <van-row
                v-for="(item, index) in list"
                :key="item.id"
                class="card_content"
              >
                <van-col span="24">
                  <van-col span="1">
                    <span>{{ index + 1 }}</span>
                  </van-col>
                  <van-col span="11">
                    <span>{{ item.changeType }}</span>
                  </van-col>
                  <van-col span="12" class="right">
                    <span>
                      {{ item.changeYear }}
                    </span>
                  </van-col>
                </van-col>
              </van-row>
            </div>
          </van-list>
        </van-pull-refresh>
      </van-tab>
    </van-tabs>
  </el-scrollbar>
</template>
<script>
import {
  Tab,
  Tabs,
  Button,
  Icon,
  Form,
  field,
  uploader,
  popup,
  DatetimePicker,
  PullRefresh,
  List,
  Cell,
  Divider,
  Overlay
} from "vant";
import Vue from "vue";
import Pdfh5 from "pdfh5";
import "pdfh5/css/pdfh5.css";
import yiguiShopInfo from "@/api/yiguiShopInfo";
import flow from "@/api/flow.js";
import uc from "@/api/uc";
Vue.use(Tabs);
Vue.use(Tab);
Vue.use(Button);
Vue.use(Icon);
Vue.use(Form);
Vue.use(field);
Vue.use(uploader);
Vue.use(popup);
Vue.use(DatetimePicker);
Vue.use(PullRefresh);
Vue.use(List);
Vue.use(Cell);
Vue.use(Divider);
Vue.use(Overlay);
export default {
  name: "ClosetEnrollPortal",
  components: {},
  filters: {
    showStatusName(val) {
      const nameList = [
        "待商场确认",
        "待补全信息",
        "待审核",
        "确认出席",
        "确认缺席"
      ];
      if (val || val == 0 || val == "0") {
        return nameList[val];
      }
      return "";
    }
  },
  data() {
    return {
      phone: "",
      showPdfStatus: false,
      pdfh5: null,
      meetingDetails: {},
      showMap: false,
      formContentHeight: 300,
      active: 0,
      meetName: "",
      uploader: [],
      timeStatus: "",
      refreshing: false,
      loading: false,
      finished: false,
      list: [],
      params: {
        pageNo: 1,
        shopBelongMarketClassifyList: ["OP-YG0"],
        shopIdList: [],
        shopIsPhysicalShop: 1
      },
      baiduMap: "",
      gaoDeMap: "",
      flowId: "",
      user: "",
      classidyLists: "",
      pageUrl: "",
      appid: "",
      formSpread: false,
      activeNames: ["3", "4"],
      changeTypes: []
    };
  },
  mounted() {
    if (this.$route.query.active) {
      this.active = Number(this.$route.query.active);
    }
    this.getClassify();
    this.initHeight();
    this.getFlowId();
    // 获取用户信息
    this.user = JSON.parse(sessionStorage.getItem("currentUser"));
    this.getChangeType();
    this.onLoad();
  },
  watch: {},
  methods: {
    getFlowId() {
      let querys = [
        {
          property: "defKey",
          value: "yjjxszdbmlc",
          group: "main",
          operation: "LIKE",
          relation: "AND"
        },
        {
          property: "is_main_",
          value: "Y",
          group: "main",
          operation: "LIKE",
          relation: "AND"
        }
      ];
      let data = {
        pagination: {
          page: 1,
          pageSize: 100,
          total: 0
        },
        querys
      };
      flow.getFlowId(data).then(response => {
        if (response) {
          this.flowId = response.rows[0].defId;
        }
      });
    },
    showPdf(url) {
      this.showPdfStatus = true;
      this.pdfh5 = new Pdfh5("#pdf", {
        pdfurl: url
      });
    },
    goToCheck(obj) {
      let submitInfo = {
        id: obj.id,
        instId: obj.instId,
        subject: this.meetingDetails.subject
      };
      this.$router.push({ path: "infoTakePartCheck", query: submitInfo });
    },
    onLoad() {
      if (this.active === 0) {
        this.getShopInfo();
      } else {
        this.changeRecord();
      }
    },
    onRefresh() {
      this.params.pageBean.page = 1;
      // 清空列表数据
      this.finished = false;

      // 重新加载数据
      // 将 loading 设置为 true，表示处于加载状态
      this.loading = true;
      this.onLoad();
    },
    initHeight() {
      if (window.innerHeight) {
        this.formContentHeight = window.innerHeight - 46;
      } else if (document.body && document.body.clientHeight) {
        this.formContentHeight = document.body.clientHeight;
      }
    },
    // 选项格式化函数
    formatter(type, value) {
      if (type === "year") {
        return `${value}年`;
      } else if (type === "month") {
        return `${value}月`;
      } else if (type === "day") {
        return `${value}日`;
      }
      return value;
    },
    onChangeTabs() {},
    onSubmit() {
      this.user.meetingId = this.meetingDetails.id;
      sessionStorage.setItem("flowQueryUser", JSON.stringify(this.user));
      sessionStorage.setItem("meetingInfo", this.meetingDetails.id);
      let orgInfo = {
        ORG_NO_: this.user.attributes.departmentNo
      };
      sessionStorage.setItem("orgInfo", JSON.stringify(orgInfo));
      if (
        this.meetingDetails &&
        this.meetingDetails.participationType == "ZDCY"
      ) {
        this.$router.push({
          path: "/agentStart/" + this.flowId + "/0?subject=0"
        });
      } else {
        this.$router.push({
          path: "toConferenceList",
          query: { id: this.$route.query.id }
        });
      }
    },
    // 获取全部事业部
    getClassify() {
      uc.getLineTreeList().then(res => {
        if (res) {
          this.classidyLists = {};
          res.forEach(v => {
            this.classidyLists[v.belongMarketClassify] = v.belongDepartmentName;
          });
        }
      });
    },
    getShopInfo() {
      let shopId = this.$route.query.shopId;
      this.params.shopIdList = [shopId];
      yiguiShopInfo
        .ShopInfoDetail(this.params)
        .then(response => {
          if (response) {
            this.loading = false;
            if (this.params.pageNo == 1) {
              this.meetingDetails = response.data;
            } else {
              this.meetingDetails = this.meetingDetails.concat(response.data);
            }
            if (
              response.page == Math.ceil(response.total / response.pageSize) ||
              response.data == 0
            ) {
              //数据全部加载完成
              this.finished = true;
            } else {
              this.finished = false;
              this.params.pageNo += 1;
            }
          }
        })
        .finally(() => {
          this.loading = false;
          this.refreshing = false;
        });
    },
    changeRecord() {
      let query = {
        shopId: this.$route.query.shopId
      };
      yiguiShopInfo.listByCon(query).then(response => {
        if (response.status) {
          this.list = response.data;
          this.finished = true;
          this.loading = false;
        }
      });
    },
    // 获取整改类型
    getChangeType() {
      uc.selectDictListByType("ROOT_ASSP_reform_type").then(res => {
        if (res.data) {
          this.changeTypes = res.data;
        }
      });
    },
    // 翻译整改类型
    translateRectificationType(value) {
      let text = this.changeTypes.find(item => item.value === value);
      return text.label;
    }
  }
};
</script>
<style scoped>
.van-cell__title {
  width: 100%;
}
.van-search {
  padding: 5px 2px;
}
.input_form {
  height: 100%;
  overflow: auto;
}
.input_form.input_form_has_btn {
  height: calc(100% - 65px);
}
.tabs >>> .van-tab {
  border-bottom: 1px solid #646566;
}
.noborder.van-cell::after {
  display: none;
}
.textarea >>> textarea {
  min-height: 20px;
}
.time >>> .van-field__control:read-only {
  display: block;
  line-height: 20px;
}
.time >>> .van-field__control:read-only p {
  margin: 0;
}
.time >>> .van-field__control:read-only p.gray {
  color: #c8c9cc;
}
.upload >>> .van-uploader__upload,
.upload >>> .van-uploader__preview-delete {
  display: none;
}
.upload >>> .van-uploader__preview {
  margin: 0;
}
.button_box {
  text-align: center;
  padding: 14px;
}
button.orange {
  background: #f59a23;
  border-color: #f59a23;
  width: 70%;
  display: inline-block;
  height: 35px;
  line-height: 35px;
}
.blue {
  color: #02a7f0;
}
.blue >>> .van-field__control {
  color: #02a7f0;
}
.el-scrollbar >>> .el-scrollbar__view,
.tabs {
  height: 100%;
  overflow: hidden;
}
.tabs >>> .van-tabs__content {
  height: calc(100% - 44px);
  overflow: auto;
}
.tabs >>> .van-tab__pane {
  height: 100%;
}
.card {
  padding: 10px 16px;
}
.map {
  width: 65%;
  text-align: center;
  font-size: 16px;
  padding: 10px;
}
.map h1 {
  font-weight: 900;
  font-size: 20px;
  margin: 15px 0;
}
.header {
  text-align: center;
  line-height: 30px;
  color: #aaaaaa;
}
.card >>> .van-row.card_content {
  text-align: center;
  margin-bottom: 10px;
  color: #646566;
  font-size: 14px;
}
.van-cell:after {
  border-bottom: 1px solid #eee;
}
.van-row:after {
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
  display: block;
  content: " ";
  pointer-events: none;
  right: 16px;
  bottom: 0;
  left: 16px;
  border-bottom: 1px solid #eee !important;
  -webkit-transform: scaleY(0.5);
  transform: scaleY(0.5);
}

.card >>> .van-row.card_content .van-col {
  line-height: 30px;
}
.card >>> .van-row.card_content .right .van-icon {
  font-size: 20px;
  vertical-align: 2px;
  color: #333;
}
.card >>> .van-row.card_content .van-icon.user {
  font-size: 26px;
}
.card >>> .van-row.card_content span {
  vertical-align: text-bottom;
  padding-left: 5px;
}
.card >>> .van-row.card_content .right {
  text-align: right;
}
.card >>> .van-row.card_content .right span {
  font-size: 15px;
}
.card >>> .van-row.card_content .right span.gray {
  color: #aaaaaa;
}
.card >>> .van-row.card_content .right span.green {
  color: #95f204;
}
.card >>> .van-row.card_content .right span.red {
  color: red;
}
.card >>> .van-row.card_content .right span.orange {
  color: #f59a23;
}
.card >>> .van-row.card_content .van-divider {
  margin: 0 0 5px 0;
}
.card >>> .van-row.card_content button {
  background: white;
  color: #f59a23;
  height: 30px;
  line-height: 30px;
  border-color: #f59a23;
  margin: 0 5px;
}
.location {
  font-size: 20px;
  vertical-align: middle;
  color: #02a7f0;
}
.location_content {
  margin: 0 auto;
}
.center {
  text-align: center;
}
.pdf {
  width: 80px;
  height: 80px;
}
.pdf img {
  width: 100%;
  height: 100%;
}
#pdf,
.wrapper {
  height: 100%;
  width: 100%;
}
.wrapper .close {
  position: absolute;
  right: -30px;
  top: -30px;
  z-index: 999;
  width: 60px;
  height: 60px;
  border: 1px solid;
  border-radius: 50%;
  line-height: 88px;
  font-size: 16px;
  text-indent: 4px;
  color: #969799;
  background: #c8c9cc;
  color: white;
}
.specialColor >>> .van-field__label {
  /* color: #f59a23cc !important; */
}
.handleIcon {
  text-align: center;
  font-size: 18px;
  transform: rotate(0);
}
.handleIconRotate {
  transform: rotate(180deg);
}
.van-form {
  /* height: 580px; */
  overflow: hidden;
}
.formSpread {
  height: auto;
  overflow: auto;
}
.handleIcon div:last-child {
  position: relative;
  top: -14px;
}
>>> .el-collapse-item__content {
  padding-bottom: 0;
}
>>> .el-collapse {
  padding: 0 15px;
}
</style>
