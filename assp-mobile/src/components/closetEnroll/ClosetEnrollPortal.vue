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
      <van-tab title="会议详情" :disabled="false" :name="0">
        <van-form
          input-align="right"
          label-width="65px"
          class="input_form"
          :class="{
            input_form_has_btn:
              (meetingDetails.status == 1 &&
                meetingDetails &&
                meetingDetails.participationType == 'ZDRYCY') ||
              (meetingDetails.status == 1 &&
                meetingDetails &&
                meetingDetails.participationType == 'ZDCY')
          }"
          v-model="meetingDetails"
        >
          <van-field
            v-model="meetingDetails.subject"
            label="会议名称"
            readonly
          />
          <van-field
            v-model="meetingDetails.content"
            type="textarea"
            label="会议内容"
            class="textarea"
            readonly
          />
          <van-field label="会议天数" readonly>
            <template #input>
              <span>{{ meetingDetails.days }}天</span>
            </template>
          </van-field>
          <van-field name="uploader" label="附件" class="upload">
            <template
              #input
              v-if="
                meetingDetails.attachmentInfo &&
                  meetingDetails.attachmentInfo.extName == 'pdf'
              "
            >
              <div
                class="pdf"
                @click="showPdf(meetingDetails.attachmentInfo.url)"
              >
                <img src="../../assets/img/pdf.png" alt="" />
              </div>
            </template>
            <template #input v-else>
              <van-uploader v-model="uploader" />
            </template>
          </van-field>
          <van-field
            v-model="meetingDetails.mobile"
            label="联系电话"
            readonly
            class="blue"
          >
          </van-field>
          <van-field label="会议地点" readonly>
            <template #input>
              <span @click="openMap">
                {{ meetingDetails.address }}
                <van-icon name="location" class="location" />
              </span>
            </template>
          </van-field>
          <van-field label="主办方" readonly>
            <template #input>
              {{ classidyLists[meetingDetails.orgBelongClassifyCode] }}
            </template>
          </van-field>
          <van-field label="会议时间" readonly class="time">
            <template #input>
              <p>
                {{ meetingDetails.meetingStaretTime }}
              </p>
              <span>&nbsp;至&nbsp;</span>
              <p>
                {{ meetingDetails.meetingEndDate }}
              </p>
            </template>
          </van-field>
          <van-field label="报名时间" readonly class="time">
            <template #input>
              <p>
                {{ meetingDetails.applyStaretTime }}
              </p>
              <span>&nbsp;至&nbsp;</span>
              <p>
                {{ meetingDetails.applyEndDate }}
              </p>
            </template>
          </van-field>
          <van-popup v-model="showMap" round class="map">
            <h1>使用地图打开</h1>
            <p>如果点击无反应，可能是您还没安装该APP</p>
            <ul>
              <li>
                <a :href="baiduMap">百度地图</a>
              </li>
              <li>
                <a :href="gaoDeMap">高德地图</a>
              </li>
            </ul>
          </van-popup>
        </van-form>
        <div
          class="button_box"
          v-if="
            (meetingDetails.status == 1 &&
              meetingDetails &&
              meetingDetails.participationType == 'ZDRYCY') ||
              (meetingDetails && meetingDetails.participationType == 'ZDCY')
          "
        >
          <van-button
            round
            type="info"
            native-type="submit"
            class="orange"
            v-if="
              meetingDetails.status == 1 &&
                meetingDetails &&
                meetingDetails.participationType == 'ZDRYCY'
            "
            @click="onSubmit"
            >确认与会人员信息</van-button
          >
          <van-button
            round
            block
            type="info"
            native-type="submit"
            class="orange"
            v-if="
              meetingDetails.status == 1 &&
                meetingDetails &&
                meetingDetails.participationType == 'ZDCY'
            "
            @click="onSubmit"
            >立即报名</van-button
          >
        </div>
        <van-overlay :show="showPdfStatus" @click="showPdfStatus = false">
          <div class="wrapper" @click.stop>
            <div id="pdf"></div>
            <div class="close" @click="showPdfStatus = false">
              <van-icon name="cross" />
            </div>
          </div>
        </van-overlay>
      </van-tab>
      <van-tab
        :title="`商场报名记录(${list.length})`"
        :disabled="false"
        :name="1"
      >
        <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
          <van-list
            v-model="loading"
            :finished="finished"
            finished-text="没有更多了"
            @load="onLoad"
          >
            <div class="card">
              <van-row v-for="item in list" :key="item.id" class="card_content">
                <van-col span="24" @click="goToCheck(item)">
                  <van-col span="12">
                    <van-icon
                      name="user-circle-o"
                      :color="
                        item.applicantGender == '0' ||
                        item.applicantGender == 'male'
                          ? '#81d3f8'
                          : '#ec808d'
                      "
                      class="user"
                    />
                    <span>{{ item.applicantName }}</span>
                  </van-col>
                  <van-col span="12" class="right">
                    <span
                      :class="{
                        red: item.status == 1 || item.status == 0,
                        green: item.status == 3,
                        gray: item.status == 4,
                        orange: item.status == 2
                      }"
                    >
                      {{ item.status | showStatusName }}
                    </span>
                    <van-icon name="arrow" />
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
import meetingManage from "@/api/meetingManage";
import { getAsspApiParams } from "@/helper";
import flow from "@/api/flow.js";
import uc from "@/api/uc";
import wx from "weixin-js-sdk";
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
        pageBean: { page: 1, pageSize: 10, total: 0 },
        querys: [
          // getAsspApiParams("ORG_NO_", "S000044", "AND", "EQUAL")
          // getAsspApiParams("ORG_NO_", "S005820", "AND", "EQUAL")
        ]
      },
      baiduMap: "",
      gaoDeMap: "",
      flowId: "",
      user: "",
      classidyLists: "",
      pageUrl: "",
      appid: ""
    };
  },
  mounted() {
    if (this.$route.query.active) {
      this.active = Number(this.$route.query.active);
    }
    this.getClassify();
    this.getMeetingDetails();
    this.initHeight();
    this.getFlowId();
    // 获取用户信息
    this.user = JSON.parse(sessionStorage.getItem("currentUser"));
    if (this.user.attributes) {
      this.params.querys = [
        getAsspApiParams(
          "ORG_NO_",
          this.user.attributes.departmentNo,
          "AND",
          "EQUAL"
        ),
        getAsspApiParams("MEETING_ID_", this.$route.query.id, "AND", "EQUAL")
      ];
      this.onLoad();
    }
  },
  watch: {},
  methods: {
    openMap() {
      let appidList = [
        "wxea839011f5c8c680",
        "wx336e815492665354",
        "wx8d7014ccc8432f8d"
      ];
      let currentUrl = [
        "https://masspuat.oppein.com",
        "https://masspver.oppein.com",
        "https://massp.oppein.com"
      ];
      currentUrl.map((item, index) => {
        if (process.env.VUE_APP_ASSP_MOBILE == item) {
          this.pageUrl =
            process.env.VUE_APP_ASSP_MOBILE + "/closetEnrollDetail";
          this.appid = appidList[index];
        }
      });
      // 判断是否微信环境
      const ua = window.navigator.userAgent.toLowerCase();
      if (
        ua.match(/MicroMessenger/i) &&
        ua.match(/MicroMessenger/i)[0] === "micromessenger"
      ) {
        let params = {
          appid: this.appid,
          url: window.location.href
        };
        meetingManage.getJsApiSignature(params).then(response => {console.log(response.status)
          if (response.status) {
            let result = response.data;
            wx.config({
              beta: true,
              debug: false,
              appId: result.appid,
              timestamp: result.timestamp,
              nonceStr: result.nonceStr,
              signature: result.signature,
              jsApiList: ["openLocation"]
            });
            wx.ready(() => {
              wx.openLocation({
                latitude: Number(this.meetingDetails.latitude), // 纬度，浮点数，范围为90 ~ -90
                longitude: Number(this.meetingDetails.longitude), // 经度，浮点数，范围为180 ~ -180。
                name: this.meetingDetails.address, // 位置名
                address: this.meetingDetails.address, // 地址详情说明
                scale: 1, // 地图缩放级别,整形值,范围从1~28。默认为最大
                infoUrl: "" // 在查看位置界面底部显示的超链接,可点击跳转
              });
            });
          }
        });
      } else {
        console.log('非微信登录')
        this.showMap = true;
      }
    },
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
      //监听完成事件
      // this.pdfh5.on("complete", function(status, msg, time) {
      //   console.log(
      //     "状态：" +
      //       status +
      //       "，信息：" +
      //       msg +
      //       "，耗时：" +
      //       time +
      //       "毫秒，总页数："
      //   );
      // });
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
      meetingManage
        .getOrganizersList(this.params)
        .then(response => {
          if (response) {
            this.loading = false;
            if (this.params.pageBean.page == 1) {
              this.list = response.rows;
            } else {
              this.list = this.list.concat(response.rows);
            }
            if (
              response.page == Math.ceil(response.total / response.pageSize) ||
              response.rows.length == 0
            ) {
              //数据全部加载完成
              this.finished = true;
            } else {
              this.finished = false;
              this.params.pageBean.page += 1;
            }
          }
        })
        .finally(() => {
          this.loading = false;
          this.refreshing = false;
        });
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
    getMeetingDetails() {
      let query = {
        id: this.$route.query.id,
        type: 0
      };
      meetingManage.getMeetingDetail(query).then(response => {
        if (response.state) {
          this.meetingDetails = response.value;
          this.$emit("getInfo", this.meetingDetails);
          if (
            response.value.attachmentInfo &&
            JSON.parse(response.value.attachmentInfo).length > 0
          ) {
            this.meetingDetails.attachmentInfo = JSON.parse(
              response.value.attachmentInfo
            )[0];
            this.uploader = [{ url: this.meetingDetails.attachmentInfo.url }];
          }
          // this.baiduMap = `baidumap://map/marker?location=${this.meetingDetails.latitude},${this.meetingDetails.longitude}&title=${this.meetingDetails.address}&content=${this.meetingDetails.address}`;
          this.baiduMap = `baidumap://map/direction?location=${this.meetingDetails.latitude},${this.meetingDetails.longitude}&origin=我的位置&destination=${this.meetingDetails.address}&mode=driving`;
          this.gaoDeMap = `amapuri://route/plan/?sid=&slat=&slon=&sname=&did=&dlat=${this.meetingDetails.latitude}&dlon=${this.meetingDetails.longitude}&dname=${this.meetingDetails.address}&dev=0&t=0`;
        }
      });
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
  padding: 10px;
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
.map p {
  margin: 0;
  line-height: 25px;
  color: #9c9c9c;
  font-weight: 700;
  font-size: 16px;
  margin-bottom: 10px;
}
.map ul li {
  border: 1px solid #eeeeee;
  border-left: 0;
  border-right: 0;
  line-height: 45px;
  color: #3e445f;
  font-weight: 900;
  font-size: 19px;
}
.map ul li:nth-last-child(1) {
  border-top: 0;
  margin-bottom: 15px;
}
.map ul li a {
  color: #3f52a5;
}
/* .card >>> .van-row {
  box-shadow: 1px 2px 5px rgb(0 0 0 / 0.35);
  height: 30px;
  margin-bottom: 10px;
  padding: 10px;
  font-size: 16px;
}
.card >>> .van-row .van-col {
  line-height: 30px;
  color: #333;
}
.card >>> .van-row .right .van-icon {
  font-size: 20px;
  vertical-align: 2px;
  color: #333;
}
.card >>> .van-row .van-icon.user {
  font-size: 26px;
}
.card >>> .van-row span {
  vertical-align: text-bottom;
  padding-left: 5px;
}
.card >>> .van-row .right {
  text-align: right;
}
.card >>> .van-row .right span {
  padding-right: 5px;
  color: red;
  font-size: 14px;
}
.card >>> .van-row .right span.gray {
  color: #aaaaaa;
}
.card >>> .van-row .right span.green {
  color: #95f204;
}
.card >>> .van-row .right span.red {
  color: red;
}
.card >>> .van-row .right span.orange {
  color: #f59a23;
} */

.card >>> .van-row.card_content {
  box-shadow: 1px 2px 5px rgb(0 0 0 / 0.35);
  /* height: 80px; */
  margin-bottom: 10px;
  padding: 10px;
  font-size: 16px;
  border-radius: 5px;
}
.card >>> .van-row.card_content .van-col {
  line-height: 30px;
  color: #333;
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
  padding-right: 5px;
  color: red;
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
</style>
