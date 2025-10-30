<template>
  <div>
    <el-container>
      <el-header>
        <el-row>
          <el-col :span="18">
            <span class="title"></span><span>新增招商推广人</span>
          </el-col>
          <el-col :span="6" class="text-right">
            <el-button
              size="small"
              icon="el-icon-plus"
              type="primary"
              @click="save"
              >保存
            </el-button>
            <el-button
              size="small"
              icon="el-icon-back"
              type="primary"
              @click="back"
              >返回
            </el-button>
          </el-col>
        </el-row>
        <el-divider></el-divider>
      </el-header>
      <el-main>
        <el-form
          :model="ruleForm"
          :rules="rules"
          ref="ruleForm"
          v-form
          label-width="100px"
        >
          <el-row>
            <el-form-item label="所属事业部:" prop="category">
              <ht-select
                v-model="ruleForm.category"
                :options="categoryList"
                placeholder="全部"
                :filterable="true"
                :props="{ key: 'key', value: 'name' }"
                style="display: inline-block;"
              ></ht-select>
              <span class="relative">
                <i class="arrow"></i>
                <i class="border"></i>
                必填，下拉显示事业部数据，超管能看到全部事业部，事业部管理员仅能选择当前账号对应的事业部
              </span>
            </el-form-item>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="招商推广人:" prop="investmentCommissioner">
                <EipUserSelector
                  :single="true"
                  @onConfirm="onConfirm"
                  v-model="ruleForm.investmentCommissioner"
                  :config="{
                    id: 'ruleForm.investmentCommissionerId',
                    fullname: 'ruleForm.investmentCommissioner',
                    mobile: 'ruleForm.investmentCommissionerMobile',
                    account: 'ruleForm.investmentCommissionerAccount'
                  }"
                ></EipUserSelector>
                <el-input
                  v-model="ruleForm.investmentCommissioner"
                  v-show="false"
                ></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="手机号:" prop="investmentCommissionerMobile">
                <el-input
                  v-model="ruleForm.investmentCommissionerMobile"
                  placeholder="请输入手机号"
                  class="height32"
                ></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-main>
    </el-container>
  </div>
</template>

<script>
import CurrentUser from "@/currentUser.js";
import EipUserSelector from "@/components/eipControl/selector/EipUserSelector.vue";
import qrCodeManage from "@/api/qrCodeManage";
export default {
  name: "investPopularizeManageAdd",
  components: { EipUserSelector },
  data() {
    let checkPhone = (rule, value, callback) => {
      let reg = /^1[345789]\d{9}$/;
      if (!reg.test(value)) {
        callback(new Error("请输入11位手机号"));
      } else {
        callback();
      }
    };
    return {
      ruleForm: {
        category: "",
        phone: "",
        investmentCommissionerMobile: "",
        investmentCommissioner: "",
        investmentCommissionerId: "",
        investmentCommissionerAccount: ""
      },
      categoryList: [],
      loading: false,
      rules: {
        category: [
          { required: true, message: "请选择所属事业部", trigger: "blur" }
        ],
        investmentCommissionerMobile: [
          { required: true, message: "请输入手机号", trigger: "blur" },
          {
            type: "number",
            validator: checkPhone,
            message: "请输入11位有效手机号号码",
            trigger: ["blur", "change"]
          }
        ],
        investmentCommissioner: [
          { required: true, message: "请选择招商推广人", trigger: "change" }
        ]
      }
    };
  },
  created() {
    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      let categoryList = res["categoryKey"];
      let obj = CurrentUser.getCategoryList(categoryList, true);
      this.categoryList = obj.categoryList;
    });
  },
  methods: {
    onConfirm(obj, name) {},
    search() {},
    save() {
      this.$refs["ruleForm"].validate(valid => {
        if (valid) {
          this.loading = true;
          let form = JSON.parse(JSON.stringify(this.ruleForm));
          let params = {
            id: "", //类型：String  必有字段  备注：主键id
            promoterAccount: form.investmentCommissionerAccount, //类型：String  必有字段  备注：推广人工号
            promoterName: form.investmentCommissioner, //类型：String  必有字段  备注：推广人
            promoterId: form.investmentCommissionerId, //类型：String  必有字段  备注：推广人id
            promoterMobile: form.investmentCommissionerMobile, //类型：String  必有字段  备注：手机号码
            customerNumber: "", //类型：String  可有字段  备注：推荐客户数
            orgBelongClassifyCode: form.category, //类型：String  必有字段  备注：所属线别标识
            qrCode: "" //类型：String  可有字段  备注：二维码
          };
          qrCodeManage.listSave(params).then(res => {
            if (res.data.state) {
              this.$message({
                type: "success",
                message: res.data.message
              });
              this.$router.push("/investPopularizeManage");
            }
            this.loading = false;
          });
        } else {
          return false;
        }
      });
    },
    back() {
      this.$router.go(-1);
    }
  }
};
</script>

<style scoped>
.title {
  display: inline-block;
  width: 3px;
  height: 20px;
  vertical-align: text-top;
  background: #ff6600;
  margin-right: 8px;
}
.text-right {
  text-align: right;
}
.relative {
  position: relative;
  padding-left: 50px;
  color: #aaaaaa;
}
.arrow:after {
  content: "";
  border: 7px solid transparent;
  border-left-color: #aaaaaa;
  position: absolute;
  left: 40px;
  top: 23px;
  margin-top: -20px;
}
.border {
  border: 1px dashed #aaaaaa;
  margin-top: -20px;
  display: inline-block;
  width: 30px;
  position: absolute;
  left: 7px;
  top: 29px;
}
.height32 >>> .el-input__inner {
  height: 32px;
  line-height: 32px;
}
</style>
