<template>
  <el-container class="content">
    <el-main>
      <div class="tab-bar">
        <HeaderBar>
          <span slot="title">缺席申请</span>
        </HeaderBar>
        <div class="list_content">
          <div class="title">缺席申请</div>
          <van-divider></van-divider>
          <el-form
            :model="ruleForm"
            :rules="rules"
            ref="ruleForm"
            label-width="100px"
            class="demo-ruleForm"
            label-position="top"
          >
            <el-form-item label="缺席理由" prop="resource">
              <el-input
                placeholder="请输入缺席理由"
                v-model="ruleForm.region"
                type="textarea"
              ></el-input>
            </el-form-item>
            <el-form-item label="附件" prop="desc">
              <van-uploader v-model="fileList" multiple />
            </el-form-item>
          </el-form>
        </div>
        <div class="list_foot center">
          <el-button
            type="primary"
            @click="submitForm('ruleForm')"
            round
            class="btn"
            >提交缺席申请</el-button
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
</style>
