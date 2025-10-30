<template>
  <el-container class="content">
    <el-main>
      <div class="tab-bar">
        <HeaderBar>
          <span slot="title">参会人信息</span>
        </HeaderBar>
        <div class="list_content">
          <div class="title">完善参与者信息</div>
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
              <el-select v-model="ruleForm.region" placeholder="请选择活动区域">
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
        <div class="list_foot center">
          <el-button
            type="primary"
            @click="submitForm('ruleForm')"
            round
            class="btn"
            >提交</el-button
          >
        </div>
      </div>
    </el-main>
  </el-container>
</template>

<script>
import {
  Search,
  Icon,
  Card,
  PullRefresh,
  Toast,
  List,
  Cell,
  Button,
  uploader,
  Divider
} from "vant";
import Vue from "vue";
Vue.use(Search);
Vue.use(Icon);
Vue.use(Card);
Vue.use(PullRefresh);
Vue.use(Toast);
Vue.use(List);
Vue.use(Cell);
Vue.use(Button);
Vue.use(uploader);
Vue.use(Divider);
export default {
  components: {},
  data() {
    return {
      fileList: [{ url: "https://img.yzcdn.cn/vant/leaf.jpg" }],
      dialogImageUrl: "",
      dialogVisible: false,
      disabled: false,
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
  methods: {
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
  height: calc(100% - 100px);
  overflow: hidden;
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
.demo-ruleForm {
  padding: 10px;
  height: calc(100% - 56px);
  overflow: auto;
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
.demo-ruleForm >>> .el-select {
  width: 100%;
}
</style>
