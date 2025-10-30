<template>
  <div class="content">
    <div class="tab-bar">
      <HeaderBar>
        <span slot="title">参会人信息</span>
      </HeaderBar>
    </div>
    <div class="list_content">
      <el-tabs
        v-model="activeName"
        type="card"
        @tab-click="handleClick"
        class="warp"
      >
        <el-tab-pane label="表单信息" name="first">
          <div
            :class="{
              has_btn: enrollObj.STATUS_ == 0 || enrollObj.STATUS_ == 1
            }"
          >
            <div class="title">基础信息</div>
            <van-cell-group class="basic">
              <van-field label="会议名称" readonly>
                <template #input>
                  <span class="blue">
                    {{ enrollObj.SUBJECT_ }}
                  </span>
                </template>
              </van-field>
              <van-field label="提交人" readonly>
                <template #input>
                  <span class="blue">
                    {{ applyObj.submitter }}
                  </span>
                </template>
              </van-field>
              <van-field label="提交时间" readonly>
                <template #input>
                  <span class="blue">
                    {{ applyObj.instCreateTime }}
                  </span>
                </template>
              </van-field>
              <van-field label="状态" readonly>
                <template #input>
                  <span
                    :class="{
                      red: enrollObj.STATUS_ == 1 || enrollObj.STATUS_ == 0,
                      green: enrollObj.STATUS_ == 3,
                      gray: enrollObj.STATUS_ == 4,
                      orange: enrollObj.STATUS_ == 2
                    }"
                  >
                    {{ enrollObj.STATUS_ | showStatusName }}
                  </span>
                </template>
              </van-field>
              <van-field readonly input-align="right" label="节点">
                <template #input>
                  <span class="orange">
                    {{ applyObj.nodeNames }}
                  </span>
                </template>
              </van-field>
            </van-cell-group>
            <div class="title">报名信息</div>
            <van-divider></van-divider>
            <el-form
              label-width="100px"
              class="demo-ruleForm"
              label-position="top"
            >
              <el-form-item label="姓名" required>
                <el-input
                  readonly
                  v-model="enrollObj.APPLICANT_NAME_"
                ></el-input>
              </el-form-item>
              <el-form-item label="身份证号码" required>
                <el-input
                  readonly
                  v-model="enrollObj.APPLICANT_ID_CARD_"
                ></el-input>
              </el-form-item>
              <el-form-item label="性别" required>
                <el-radio-group
                  readonly
                  v-model="enrollObj.APPLICANT_GENDER_"
                  size="small"
                >
                  <el-radio disabled label="0" border>男</el-radio>
                  <el-radio disabled label="1" border>女</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item label="手机号码" required>
                <el-input
                  readonly
                  v-model="enrollObj.APPLICANT_MOBILE_"
                ></el-input>
              </el-form-item>
              <el-form-item label="类型" required>
                <el-radio-group
                  readonly
                  v-model="enrollObj.APPLICANT_TYPE_"
                  size="small"
                >
                  <el-radio disabled label="0" border>参观人员</el-radio>
                  <el-radio disabled label="1" border>参会人员</el-radio>
                  <el-radio disabled label="2" border class="noright"
                    >参会参观人员</el-radio
                  >
                </el-radio-group>
              </el-form-item>
              <el-form-item label="来程交通工具" required>
                <el-select
                  disabled
                  v-model="enrollObj.TRANSPORTATION_TYPE_"
                  placeholder=""
                >
                  <el-option label="飞机" value="0"></el-option>
                  <el-option label="高铁" value="1"></el-option>
                  <el-option label="大巴" value="2"></el-option>
                  <el-option label="自驾" value="3"></el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="到达站名" required>
                <el-input readonly v-model="enrollObj.ARRIVED_SITE_"></el-input>
              </el-form-item>
              <el-form-item label="预计到达日期" required>
                <el-input
                  readonly
                  prefix-icon="el-icon-date"
                  v-model="enrollObj.EXPECTED_ARRIVAL_DATE_"
                ></el-input>
              </el-form-item>
              <el-form-item label="预计到达时间" required>
                <el-input
                  readonly
                  prefix-icon="el-icon-time"
                  v-model="enrollObj.EXPECTED_ARRIVAL_TIME_"
                ></el-input>
              </el-form-item>
              <el-form-item label="住宿是否统一安排" required>
                <el-radio-group
                  readonly
                  v-model="enrollObj.ARRANGING_HOTELS_"
                  size="small"
                >
                  <el-radio disabled label="1" border>是</el-radio>
                  <el-radio disabled label="0" border>否</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item label="住宿是否有特殊要求" required>
                <el-input
                  readonly
                  v-model="enrollObj.HOTEL_SPECIAL_REQUIREMENT_"
                  type="textarea"
                ></el-input>
              </el-form-item>
            </el-form>
          </div>
          <div class="btn" v-if="enrollObj.STATUS_ == 1">
            <van-button round type="info" class="orange" @click="goToTakePart"
              >补全信息</van-button
            >
          </div>
          <div class="btn" v-if="enrollObj.STATUS_ == 0">
            <van-button round type="info" class="orange" @click="goToChange"
              >更换参会人</van-button
            >
            <van-button round type="info" class="orange" @click="goToAbsent"
              >缺席申请</van-button
            >
            <van-button round type="info" class="orange" @click="goToTakePart"
              >确认参与</van-button
            >
          </div>
        </el-tab-pane>
        <el-tab-pane label="处理记录" name="second">
          <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
            <van-list
              v-model="loading"
              :finished="finished"
              finished-text="没有更多了"
              @load="onLoad"
            >
              <div class="card">
                <van-row v-for="item in list" :key="item.id">
                  <van-col span="24">
                    <div class="tag_title">{{ item.statusVal }}</div>
                  </van-col>
                  <van-col span="24">
                    <van-col span="11" class="red">
                      <p>{{ item.taskName }}&nbsp;</p>
                    </van-col>
                    <van-col span="13" class="right">
                      <p>&nbsp;{{ item.opinion }}</p>
                    </van-col>
                  </van-col>
                  <van-col span="24">
                    <van-divider></van-divider>
                  </van-col>
                  <van-col span="24">
                    <van-col span="8">
                      <p>{{ item.qualfiedNames }}&nbsp;</p>
                    </van-col>
                    <van-col span="16" class="right">
                      <p>&nbsp;{{ item.completeTime }}</p>
                    </van-col>
                  </van-col>
                </van-row>
              </div>
            </van-list>
          </van-pull-refresh>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script>
import {
  Icon,
  Divider,
  Tab,
  Tabs,
  CellGroup,
  Field,
  PullRefresh,
  List,
  Cell,
  Button
} from "vant";
import Vue from "vue";
import meetingManage from "@/api/meetingManage.js";
import { getAsspApiParams } from "@/helper";
Vue.use(Icon);
Vue.use(Divider);
Vue.use(Tab);
Vue.use(Tabs);
Vue.use(CellGroup);
Vue.use(Field);
Vue.use(PullRefresh);
Vue.use(List);
Vue.use(Cell);
Vue.use(Button);
export default {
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
      activeName: "first",
      value: "",
      refreshing: false,
      loading: false,
      finished: false,
      list: [],
      enrollObj: "",
      params: {
        pageBean: { page: 1, pageSize: 10, total: 0 },
        querys: []
      },
      applyObj: ""
    };
  },
  created() {},
  mounted() {
    this.$nextTick(() => {
      document.querySelector(".el-main.base-main").style.height = "100%";
      document.querySelector(".el-main.base-main").style.overflow = "hidden";
    });
    // 获取用户信息
    this.user = JSON.parse(sessionStorage.getItem("currentUser"));
    this.params.querys = [
      getAsspApiParams(
        "ORG_NO_",
        this.user.attributes.departmentNo,
        "AND",
        "EQUAL"
      ),
      getAsspApiParams("ID_", this.$route.query.id, "AND", "LIKE")
    ];
    this.getListById();
  },
  methods: {
    // 获取活动人员信息
    getListById() {
      meetingManage.getOrganizersList(this.params).then(response => {
        if (response) {
          this.applyObj = response.rows[0];
          this.getInstFormAndBO();
        }
      });
    },
    getInstFormAndBO() {
      meetingManage
        .getInstFormAndBO({
          instId: this.$route.query.instId,
          nodeId: "",
          includData: true
        })
        .then(response => {
          if (response && response.data) {
            this.enrollObj = response.data.bmlxxx;
            this.enrollObj.SUBJECT_ = this.$route.query.subject;
          }
        });
    },
    onLoad() {
      if (this.refreshing) {
        this.list = [];
        this.refreshing = false;
      }
      meetingManage
        .getOpinionsById({
          instId: this.$route.query.instId
        })
        .then(response => {
          this.loading = false;
          this.finished = true;
          this.list = response;
        });
    },
    onRefresh() {
      // 清空列表数据
      this.finished = false;
      this.loading = true;
      this.onLoad();
    },
    handleClick() {
      if (this.activeName == "second") {
        this.onRefresh();
      }
    },
    // 确认参与/补全信息
    goToTakePart() {
      if (this.applyObj.status == 0) {
        // 状态修改：确认参与==>补全信息
        Promise.all([
          meetingManage.updateOneColumn({
            ids: [this.applyObj.id],
            key: "status",
            value: "1"
          })
          // meetingManage.updateOneColumn({
          //   ids: [this.applyObj.id],
          //   key: "determineJoin",
          //   value: "1"
          // })
        ]).then(response => {
          if (response) {
            this.goToAppoint("确认参与");
          }
        });
      } else {
        this.goToAppoint("补全信息");
      }
    },
    goToAppoint(subject) {
      sessionStorage.setItem("meetingInfo", this.applyObj.meetingId);
      this.$router.push({
        path:
          "/taskCloset/" +
          this.applyObj.taskId +
          "/0?applyType=0&subject=" +
          subject
      });
    },
    // 缺席申请
    goToAbsent() {
      sessionStorage.setItem("meetingInfo", this.applyObj.meetingId);
      this.$router.push({
        path:
          "/taskCloset/" +
          this.applyObj.taskId +
          "/0?applyType=3&subject=缺席申请"
      });
    },
    // 更换参会人
    goToChange() {
      sessionStorage.setItem("meetingInfo", this.applyObj.meetingId);
      this.$router.push({
        path:
          "/taskCloset/" +
          this.applyObj.taskId +
          "/0?applyType=2&subject=更换参会人"
      });
    }
  }
};
</script>
<style scoped>
.content {
  height: 100%;
  overflow: hidden;
}
.tab-bar {
  height: 46px;
}
.list_content {
  height: calc(100% - 51px);
  padding-top: 5px;
  overflow: hidden;
}
.list_content >>> .el-tabs--card > .el-tabs__header .el-tabs__nav {
  border: 0;
}
.list_content >>> .el-tabs--card > .el-tabs__header .el-tabs__item.is-active {
  border: 1px solid #e4e7ed;
  border-bottom: 0;
  border-radius: 5px 5px 0 0;
}
.list_content
  >>> .el-tabs--card
  > .el-tabs__header
  .el-tabs__item.is-active::after {
  content: "";
  width: 100%;
  height: 1px;
  background: white;
  position: absolute;
  left: 0;
  bottom: -1px;
}
.list_content
  >>> .el-tabs--card
  > .el-tabs__header
  .el-tabs__item.is-active:first-child {
  border-right: 0;
}
.list_content >>> .el-tabs__item.is-active {
  color: #303133;
}
.list_content >>> .el-tabs__nav-scroll {
  margin-left: 1px;
}
.list_content >>> .el-tabs__item {
  height: 30px;
  line-height: 30px;
}
.title {
  line-height: 35px;
  font-size: 16px;
  padding: 0 10px;
}
.title::before {
  content: "";
  width: 5px;
  height: 15px;
  display: inline-block;
  background: #f59a23;
  margin-right: 5px;
  vertical-align: text-top;
}
.van-divider {
  margin: 0;
}
.list_foot {
  padding: 10px;
}
.center {
  text-align: center;
}
.center .btn {
  background: #f59a23;
  color: white;
  border-color: #f59a23;
  width: 70%;
}
.basic >>> .van-cell::after {
  right: 0;
  left: 0;
}
.demo-ruleForm {
  padding: 10px;
  /* height: calc(100% - 56px);
  overflow: auto; */
}
.demo-ruleForm >>> .el-form-item--small.el-form-item {
  margin-bottom: 2px;
}
.demo-ruleForm >>> .el-form-item__label {
  padding: 0;
}
.demo-ruleForm >>> .el-form-item__error {
  right: 10px;
  left: auto;
  top: 10px;
}
.demo-ruleForm >>> .el-radio-button {
  margin-right: 10px;
}
.demo-ruleForm >>> .el-radio-group .el-radio--small.is-bordered {
  margin-right: 5px;
  padding-top: 8px;
  width: 90px;
  text-align: center;
}
.demo-ruleForm >>> .el-radio-group .el-radio--small.is-bordered.noright {
  margin-right: 0;
}
.demo-ruleForm >>> .el-radio-group .el-radio__label {
  padding: 0;
}
.demo-ruleForm >>> .el-radio__input {
  display: none;
}
.demo-ruleForm >>> .el-radio.is-bordered.is-checked {
  border-color: #f59a23;
}
.demo-ruleForm >>> .el-radio__input.is-checked + .el-radio__label {
  color: #f59a23;
}
.demo-ruleForm >>> textarea.el-textarea__inner {
  resize: none;
}
.demo-ruleForm >>> .el-input--small .el-input__inner {
  background: #f2f2f2;
}
.demo-ruleForm >>> .el-select {
  width: 100%;
}
.warp {
  height: 100%;
  overflow: hidden;
}
.warp >>> .el-tabs__header {
  margin: 0;
}
.warp >>> .el-tabs__content {
  overflow: auto;
  height: calc(100% - 31px);
}
.warp >>> .el-tab-pane {
  height: 100%;
}
.card {
  padding: 10px;
}
.card >>> .van-row {
  box-shadow: 1px 2px 5px rgb(0 0 0 / 0.35);
  margin-bottom: 10px;
  padding: 10px 10px 0 10px;
  border-radius: 5px;
}
.card .tag_title::before {
  content: "";
  width: 7px;
  height: 7px;
  border-radius: 50%;
  display: inline-block;
  background: #f59a23;
  margin-top: 3px;
  margin-right: 5px;
  vertical-align: text-top;
}
.card >>> .van-row p {
  margin: 5px 0;
  line-height: 22px;
}
.card .red {
  color: #d9001b;
}
.card .right {
  text-align: right;
}

.btn {
  text-align: center;
  width: 100%;
  margin-bottom: 10px;
}
.btn .orange {
  background: #f59a23;
  border-color: #f59a23;
  display: inline-block;
  height: 35px;
  line-height: 35px;
  padding: 0 20px;
  margin: 0 5px;
  color: white;
}
.has_btn {
  height: calc(100% - 46px);
  overflow: auto;
}
.blue {
  color: #02a7f0;
  width: 100%;
  text-align: right;
}
span.green {
  color: #95f204;
  width: 100%;
  text-align: right;
}
span.orange {
  color: #facd91;
  width: 100%;
  text-align: right;
}
span.gray {
  color: #aaaaaa;
  width: 100%;
  text-align: right;
}
span.red {
  color: #d9001b;
  width: 100%;
  text-align: right;
}
</style>
