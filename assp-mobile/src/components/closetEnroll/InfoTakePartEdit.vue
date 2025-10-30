<template>
  <el-container class="content">
    <el-main>
      <div class="tab-bar">
        <HeaderBar>
          <span slot="title">参会人信息</span>
        </HeaderBar>
        <div class="list_content">
          <el-tabs
            v-model="activeName"
            type="card"
            @tab-click="handleClick"
            class="warp"
          >
            <el-tab-pane label="表单信息" name="first">
              <div class="basic_content">
                <div class="title">基础信息</div>
                <van-cell-group class="basic">
                  <van-field
                    v-model="value"
                    input-align="right"
                    label="会议名称"
                    placeholder="请输入会议名称"
                  />
                  <van-field
                    v-model="value"
                    input-align="right"
                    label="提交人"
                    placeholder="请输入提交人"
                  />
                  <van-field
                    v-model="value"
                    input-align="right"
                    label="提交时间"
                    placeholder="请输入提交时间"
                  />
                  <van-field
                    v-model="value"
                    input-align="right"
                    label="状态"
                    placeholder="请输入状态"
                  />
                  <van-field
                    v-model="value"
                    input-align="right"
                    label="状态"
                    placeholder="请输入状态"
                  />
                </van-cell-group>
                <div class="title">报名信息</div>
                <van-divider></van-divider>
                <el-form
                  :model="ruleForm"
                  :rules="rules"
                  ref="ruleForm"
                  label-width="100px"
                  class="demo-ruleForm"
                  label-position="top"
                >
                  <el-form-item label="姓名" prop="name">
                    <el-input
                      placeholder="请输入姓名"
                      v-model="ruleForm.name"
                    ></el-input>
                  </el-form-item>
                  <el-form-item label="身份证号码" prop="region">
                    <el-input
                      placeholder="请输入身份证号码"
                      v-model="ruleForm.region"
                    ></el-input>
                  </el-form-item>
                  <el-form-item label="性别" required>
                    <el-radio-group v-model="ruleForm.name" size="small">
                      <el-radio label="男" border>男</el-radio>
                      <el-radio label="女" border>女</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  <el-form-item label="手机号码" prop="region">
                    <el-input
                      placeholder="请输入手机号码"
                      v-model="ruleForm.region"
                    ></el-input>
                  </el-form-item>
                  <el-form-item label="类型" required>
                    <el-radio-group v-model="ruleForm.name" size="small">
                      <el-radio label="参会人员" border>参会人员</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  <el-form-item label="来程交通工具" prop="region">
                    <el-select
                      v-model="ruleForm.region"
                      placeholder="请选择活动区域"
                    >
                      <el-option label="飞机" value="feiji"></el-option>
                      <el-option label="高铁" value="gaotie"></el-option>
                      <el-option label="大巴" value="daba"></el-option>
                      <el-option label="自驾" value="zijia"></el-option>
                    </el-select>
                  </el-form-item>
                  <el-form-item label="到达站名" prop="region">
                    <el-input
                      placeholder="请输入到达站名"
                      v-model="ruleForm.region"
                    ></el-input>
                  </el-form-item>
                  <el-form-item label="预计到达日期" prop="region">
                    <el-date-picker
                      type="date"
                      placeholder="选择日期"
                      v-model="ruleForm.date1"
                      style="width: 100%;"
                    ></el-date-picker>
                  </el-form-item>
                  <el-form-item label="预计到达时间" prop="region">
                    <el-time-picker
                      placeholder="选择时间"
                      v-model="ruleForm.date2"
                      style="width: 100%;"
                    ></el-time-picker>
                  </el-form-item>
                  <el-form-item label="12号住宿是否统一安排" required>
                    <el-radio-group v-model="ruleForm.name" size="small">
                      <el-radio label="是" border>是</el-radio>
                      <el-radio label="否" border>否</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  <el-form-item label="申请变更参与者理由" prop="resource">
                    <el-input
                      placeholder="请输入申请变更参与者理由"
                      v-model="ruleForm.region"
                      type="textarea"
                    ></el-input>
                  </el-form-item>
                </el-form>
              </div>
              <div class="list_foot center" v-if="showComplement">
                <el-button
                  type="primary"
                  @click="submitForm('ruleForm')"
                  round
                  class="btn complement"
                  >补全信息</el-button
                >
              </div>
              <div class="list_foot center" v-else>
                <el-button type="primary" @click="goToChange" round class="btn"
                  >更换参会人</el-button
                >
                <el-button type="primary" @click="goToAbsent" round class="btn"
                  >缺席申请</el-button
                >
                <el-button
                  type="primary"
                  @click="goToTakePart"
                  round
                  class="btn"
                  >确认参与</el-button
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
                        <div class="tag_title">起草节点</div>
                      </van-col>
                      <van-col span="24">
                        <van-col span="8" class="red">
                          <p>审核通过</p>
                        </van-col>
                        <van-col span="16" class="right">
                          <p>
                            审批意见。审批意见。审批意见。审批意见。审批意见。审批意见。
                          </p>
                        </van-col>
                      </van-col>
                      <van-col span="24">
                        <van-divider></van-divider>
                      </van-col>
                      <van-col span="24">
                        <van-col span="8">
                          <p>张三</p>
                        </van-col>
                        <van-col span="16" class="right">
                          <p>2020-09-09 18:00:00</p>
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
    </el-main>
  </el-container>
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
  Cell
} from "vant";
import Vue from "vue";
Vue.use(Icon);
Vue.use(Divider);
Vue.use(Tab);
Vue.use(Tabs);
Vue.use(CellGroup);
Vue.use(Field);
Vue.use(PullRefresh);
Vue.use(List);
Vue.use(Cell);
export default {
  components: {},
  data() {
    return {
      activeName: "first",
      value: "",
      refreshing: false,
      loading: false,
      finished: false,
      showComplement: null,
      list: [],
      statusArr: ["待审核", "待商场确认", "确认出席", "确认缺席", "待审核"],
      ruleForm: {
        name: "",
        region: "",
        date1: "",
        date2: "",
        delivery: false,
        type: [],
        resource: "",
        desc: ""
      },
      rules: {
        name: [
          { required: true, message: "请输入活动名称", trigger: "blur" },
          { min: 3, max: 5, message: "长度在 3 到 5 个字符", trigger: "blur" }
        ],
        region: [
          { required: true, message: "请选择活动区域", trigger: "change" }
        ],
        date1: [
          {
            type: "date",
            required: true,
            message: "请选择日期",
            trigger: "change"
          }
        ],
        date2: [
          {
            type: "date",
            required: true,
            message: "请选择时间",
            trigger: "change"
          }
        ],
        type: [
          {
            type: "array",
            required: true,
            message: "请至少选择一个活动性质",
            trigger: "change"
          }
        ],
        resource: [
          { required: true, message: "请选择活动资源", trigger: "change" }
        ],
        desc: [{ required: true, message: "请填写活动形式", trigger: "blur" }]
      }
    };
  },
  created() {},
  mounted() {
    if (this.$route.query.complement == 1) {
      this.showComplement = true;
    } else {
      this.showComplement = false;
    }
  },
  methods: {
    goToTakePart() {
      this.$router.push({ path: "infoTakePart", query: {} });
    },
    // 缺席申请
    goToAbsent() {
      this.$router.push({ path: "infoAbsent", query: {} });
    },
    // 申请新增人员
    goToApply() {
      this.$router.push("/work/startFlow/1/111");
      // this.$router.push({ path: "infoAddApply", query: {} });
    },
    // 更换参会人
    goToChange() {
      this.$router.push({ path: "infoChange", query: {} });
    },
    onLoad() {
      setTimeout(() => {
        if (this.refreshing) {
          this.list = [];
          this.refreshing = false;
        }
        for (let i = 0; i < 5; i++) {
          let obj = {
            id: this.list.length + 1,
            name: this.list.length + 1,
            status: this.list.length + 1,
            enrollTitle: this.statusArr[i],
            sexStatus: "boy"
          };
          this.list.push(obj);
        }
        this.loading = false;

        if (this.list.length >= 10) {
          this.finished = true;
        }
      }, 1000);
    },
    onRefresh() {
      // 清空列表数据
      this.finished = false;

      // 重新加载数据
      // 将 loading 设置为 true，表示处于加载状态
      this.loading = true;
      this.onLoad();
    },
    handleClick() {
      if (this.activeName == "second") {
        this.onRefresh();
      }
    },
    goToEnrollDetail(obj) {
      this.$router.push({ path: "closetEnrollDetail", query: { id: obj.id } });
    },
    submitForm(formName) {
      this.$refs[formName].validate(valid => {
        if (valid) {
          alert("submit!");
        } else {
          return false;
        }
      });
    },
    resetForm(formName) {
      this.$refs[formName].resetFields();
    }
  }
};
</script>
<style scoped>
.content {
  height: 100%;
}
.tab-bar {
  height: 100%;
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
.basic_content {
  height: calc(100% - 55px);
  overflow: auto;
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
  width: 90px;
}
.center .btn.complement {
  width: 80%;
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
  margin-right: 15px;
  padding: 8px 15px 0 15px;
  width: 100px;
  text-align: center;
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
</style>
