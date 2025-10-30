<template>
  <div class="inputs">
    <el-dialog
      :title="'选择点将师'"
      :visible.sync="dialogVisible"
      width="1040px"
      height="80%"
      :before-close="handleClose"
      :close-on-click-modal="false"
      :append-to-body="appendToBody"
      :destroy-on-close="destroyOnClose"
      v-loading="loading"
    >
      <el-form
        :model="djsInfo"
        :rules="rules"
        ref="djsInfo"
        label-width="100px"
      >
        <el-form-item label="点将师类型" prop="djsType">
          外部点将师
        </el-form-item>
        <el-form-item label="所属事业部" prop="businessLineId">
          <el-select
            v-model="djsInfo.businessLineId"
            placeholder="请选择所属事业部"
            size="mini"
          >
            <el-option
              v-for="(business, bIndex) in authMarketClassify"
              :key="bIndex"
              :label="business.businessLine"
              :value="business.businessLineId"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="点将类型" prop="djType">
          <el-select
            v-model="djsInfo.djType"
            size="mini"
            placeholder="请选择点将类型"
          >
            <el-option
              v-for="(type, tIndex) in authDjType"
              :key="tIndex"
              :label="type.djTypeName"
              :value="type.djType"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="姓名" prop="fullName">
          <el-input
            v-model="djsInfo.fullName"
            :maxLength="10"
            size="mini"
          ></el-input>
        </el-form-item>
        <el-form-item label="手机号码" prop="mobile">
          <el-input
            v-model="djsInfo.mobile"
            :maxLength="11"
            size="mini"
          ></el-input>
        </el-form-item>
        <el-form-item label="部门" prop="deptId">
          <!-- :value="djsInfo.deptName" -->
          <UCSelectorOrg
            :single="single"
            v-if="dialogVisible"
            @onConfirm="onOrgConfirm"
          ></UCSelectorOrg>
        </el-form-item>
        <el-form-item label="公司" prop="company">
          <el-input
            v-model="djsInfo.company"
            :maxLength="100"
            size="mini"
          ></el-input>
        </el-form-item>
        <el-form-item label="性别" prop="sex">
          <el-select v-model="djsInfo.sex" size="mini" placeholder="请选择性别">
            <el-option label="男" value="MALE"></el-option>
            <el-option label="女" value="FEMALE"></el-option>
          </el-select>
        </el-form-item>
      </el-form>

      <span slot="footer" class="dialog-footer">
        <el-button size="small" @click="handleDialogCancel">取 消</el-button>
        <el-button
          size="small"
          type="primary"
          @click="handleDialogSure('djsInfo')"
          >确认</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>
<script>
import utils from "@/utils.js";
import UCSelectorOrg from "@/components/dialog/UCSelectorOrg.vue";
export default {
  name: "outside-djs-dialog",
  props: {
    value: String,
    djAuthorityList: Array,
    marketClassify: Array,
    // djTypeList: Array,
    defaultValue: Object,
    single: {
      type: Boolean,
      default: false
    },
    appendToBody: {
      type: Boolean,
      default: false
    },
    destroyOnClose: {
      type: Boolean,
      default: false
    }
  },
  components: { UCSelectorOrg },
  data() {
    const phoneValidator = (rule, value, callback) => {
      if (/^1[3456789]\d{9}$/.test(value)) {
        // 校验手机号
        callback();
      } else {
        callback(new Error("请填写正确的手机号码"));
      }
    };
    return {
      dialogVisible: false,
      loading: false,
      currentKey: "",
      djTypeList: [],
      djsInfo: {
        djsType: 1, // @ApiModelProperty(value = "点将师类型:0-内部点将师,1-外部点将师") private int djsType;
        businessLineId: "",
        businessLineName: "",
        djType: "",
        fullName: "",
        company: "",
        sex: "",
        mobile: "",
        deptId: "",
        deptName: ""
      },
      rules: {
        businessLineId: [
          { required: true, message: "请选择所属事业部", trigger: "blur" }
        ],
        djType: [
          { required: true, message: "请选择点将类型", trigger: "blur" }
        ],
        fullName: [{ required: true, message: "请输入姓名", trigger: "blur" }],
        mobile: [
          { required: true, trigger: "blur", message: "手机号不能为空" },
          {
            min: 11,
            max: 11,
            trigger: "blur",
            message: "请输入11位手机号码"
          },
          { validator: phoneValidator, trigger: "blur" }
        ],
        deptId: [
          { required: true, message: "请选择对应的部门", trigger: "blur" }
        ],
        sex: [{ required: true, message: "请选择性别", trigger: "blur" }]
      }
    };
  },
  computed: {
    authMarketClassify() {
      if (!this.djAuthorityList) return [];
      return this.marketClassify.filter(_ => {
        return this.djAuthorityList.find(auth => {
          return (
            auth.businessLineId === _.businessLineId &&
            auth.outsideDjsAdd === "1" &&
            auth.djsAdd === "1"
          );
        });
      });
    },
    authDjType() {
      if (!this.djAuthorityList) return [];
      return this.djTypeList.filter(_ => {
        return this.djAuthorityList.find(auth => {
          return (
            auth.djType === _.djType &&
            auth.businessLineId === this.djsInfo.businessLineId &&
            auth.outsideDjsAdd === "1" &&
            auth.djsAdd === "1"
          );
        });
      });
    }
  },
  watch: {
    "djsInfo.businessLineId"(nval, oval) {
      const defaultDjType = this.defaultValue.djType;
      this.djsInfo.djType =
        oval && nval != this.defaultValue.businessLineId ? "" : defaultDjType;
      const item = this.marketClassify.find(_ => {
        return _.businessLineId === nval;
      });
      this.djsInfo.businessLineName = item && item.businessLine;
      if (nval && oval) {
        this.getDjTypeList(nval); // 切换点将类型下拉列表
      }
    }
  },
  methods: {
    getDjTypeList(businessLineId) {
      const item = this.marketClassify.find(_ => {
        return _.businessLineId === businessLineId;
      });
      this.djTypeList = item && item.djTypeList;
    },
    onOrgConfirm(data, confirm) {
      this.loading = true;
      this.$http
        .get(
          "${portal}/assp/ucenterController/v1/getClassifyByDepartmentId?departmentId=" +
            data[0].id
        )
        .then(res => {
          this.loading = false;
          if (res.data.status) {
            const orgBelongMarketClassify =
              (res.data.data &&
                res.data.data.extractByKey("orgBelongMarketClassify")) ||
              [];
            if (orgBelongMarketClassify.includes(this.djsInfo.businessLineId)) {
              this.djsInfo.deptId = data[0].id;
              this.djsInfo.deptName = data[0].name;
              if (confirm) {
                this.$emit("onOutsideDjsConfirm", this.djsInfo);
              }
            } else {
              this.$message.error(
                `您只能选择[${this.djsInfo.businessLineName}]下的部门，请重新选择！`
              );
            }
          }
        })
        .catch(err => {
          this.loading = false;
          console.log(err);
        });
    },
    showDialog() {
      this.dialogVisible = true;
      this.getDjTypeList(this.defaultValue.businessLineId);
      this.orgPermission = "r";
      this.djsInfo = {
        djsType: 1, // @ApiModelProperty(value = "点将师类型:0-内部点将师,1-外部点将师") private int djsType;
        businessLineId: this.defaultValue.businessLineId,
        businessLineName: "",
        djType: "",
        fullName: "",
        company: "",
        sex: "",
        mobile: "",
        deptId: "",
        deptName: ""
      };
      const item = this.marketClassify.find(_ => {
        return _.businessLineId === this.djsInfo.businessLineId;
      });
      this.djsInfo.businessLineName = item && item.businessLine;
    },
    handleClose(done) {
      this.$refs.djsInfo.resetFields();
      this.dialogVisible = false;
      done && done();
    },
    handleDialogSure(formName) {
      this.$refs[formName].validate(valid => {
        if (valid) {
          // alert("submit!");
          // this.$emit("onConfirm", this.djsInfo);
          // 再校验一次数据 后提交
          this.onOrgConfirm(
            [{ id: this.djsInfo.deptId, name: this.djsInfo.deptName }],
            true
          );
        } else {
          console.log("error submit!!");
          return false;
        }
      });
    },
    handleDialogCancel() {
      this.dialogVisible = false;
    },
    load(param, cb) {
      this.$emit("load", param, cb);
    },
    reset() {
      this.$emit("reset");
    },
    clear() {}
  }
};
</script>
<style lang="stylus" scoped>
.inputs {
  display: block;
}

.el-select__tags {
  background: #fff;
  margin-left: 1px;
}

.el-select__tags_readonly {
  position: relative;
  top: 50%;
}

.el-input__inner[aria-invalid='true'] {
  border-color: #f56c6c;
}

>>> .el-dialog__header {
  background: #F8F8F8;
  padding: 10px 20px;
  height: 24px;
  line-height: 24px;
  border-bottom: 1px solid #eee;
  border-radius: 2px 2px 0 0;
}

>>> .el-dialog__title {
  font-size: 15px;
  color: #333;
}

>>> .el-dialog__headerbtn {
  top: 14px;
}

>>> .el-dialog__body {
  padding-top: 10px;
  padding-bottom: 10px;
}

>>> .el-main {
  padding-top: 0;
  padding-bottom: 0;
}

>>> .el-scrollbar__wrap {
  overflow-x: hidden;
  margin-bottom: 0px;
}
</style>
