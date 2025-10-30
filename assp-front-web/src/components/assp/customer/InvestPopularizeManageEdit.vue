<template>
  <div>
    <el-container>
      <el-header>
        <el-row>
          <el-col :span="18">
            <span class="title"></span><span>编辑招商推广人信息</span>
          </el-col>
          <el-col :span="6" class="text-right">
            <el-button
              size="small"
              icon="el-icon-plus"
              type="primary"
              @click="save"
              >保存
            </el-button>
            <el-button size="small" icon="el-icon-back" @click="back"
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
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="推广人姓名:">
                <span>{{ ruleForm.promoterName }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="推广人工号:">
                <span>{{ ruleForm.promoterAccount }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="所属部门:">
                <span>{{ ruleForm.promoterDepartmentName }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="手机号:" prop="promoterMobile">
                <el-input
                  v-model="ruleForm.promoterMobile"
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
import qrCodeManage from "@/api/qrCodeManage";
import EipUserSelector from "@/components/eipControl/selector/EipUserSelector.vue";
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
        promoterDepartmentName: "",
        promoterAccount: "",
        promoterName: "",
        promoterMobile: ""
      },
      loading: true,
      params: {
        pageBean: {
          page: 1,
          pageSize: 10,
          total: 0
        },
        querys: [
          {
            property: "id_",
            value: this.$route.query.id,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ]
      },
      rules: {
        promoterMobile: [
          { required: true, message: "请输入手机号", trigger: "blur" },
          {
            type: "number",
            validator: checkPhone,
            message: "请输入11位有效手机号号码",
            trigger: ["blur", "change"]
          }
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
    this.pageFind();
  },
  methods: {
    pageFind() {
      this.loading = true;
      qrCodeManage.listJson(this.params).then(res => {
        if (res.data) {
          let result = res.data.rows ? res.data.rows[0] : {};
          if (result) {
            this.ruleForm = {
              promoterDepartmentName: result.promoterDepartmentName,
              promoterAccount: result.promoterAccount,
              promoterName: result.promoterName,
              promoterMobile: result.promoterMobile
            };
          }
        }
        this.loading = false;
      });
    },
    save() {
      this.$refs["ruleForm"].validate(valid => {
        if (valid) {
          let form = JSON.parse(JSON.stringify(this.ruleForm));
          let params = {
            id: this.$route.query.id, //类型：String  必有字段  备注：主键id
            promoterMobile: form.promoterMobile //类型：String  必有字段  备注：手机号码
          };
          qrCodeManage.listSave(params).then(res => {
            if (res.data.state) {
              this.$message({
                type: "success",
                message: res.data.message
              });
              this.$router.push("/investPopularizeManage");
            }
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
