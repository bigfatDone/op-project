<template>
  <el-dialog
    width="30%"
    title="编辑外部人员账号"
    :visible="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="handleClose"
  >
    <el-form
      :model="form"
      label-position="right"
      label-width="130px"
      ref="ruleForm"
      @submit.native.prevent
      class="edit-user"
    >
      <el-form-item label="手机号" prop="mobile">
        <el-input v-model="form.mobile" size="mini" disabled></el-input>
      </el-form-item>
      <el-form-item label="备注" prop="remark" >
        <el-input v-model="form.remark" :rows="4" type="textarea"></el-input>
      </el-form-item>
      <el-form-item label="所属组织编码" prop="orgNo" :rules="rules">
        <el-select
          v-model="form.orgNo"
          multiple
          filterable
          remote
          reserve-keyword
          placeholder="请输入所属组织编码"
          :remote-method="remoteMethod"
          :loading="loading"
        >
          <el-option
            v-for="item in options"
            :key="item.orgId"
            :value="item.orgNo + '_' + item.orgBelongMarketClassifyName"
          >
            <span style="float: left">{{ item.orgNo }}</span>
            <span style="float: right;padding-left: 5px;">{{
              item.orgBelongMarketClassifyName
            }}</span>
          </el-option>
        </el-select>
      </el-form-item>
    </el-form>
    <div style="text-align: center;">
      <el-button @click="handleClose" size="mini">取消</el-button>
      <el-button type="primary" @click="handleSubmit" size="mini"
        >保存</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
import UC from "@/api/uc";
export default {
  props: {
    row: {
      type: Object,
      default: () => {}
    }
  },
  watch: {
    row: {
      handler(val) {
        if (val) {
          this.form.mobile = val.mobile;
          this.form.remark = val.remark;
          this.form.orgNo = val.orgNo;
        }
      },
      immediate: true
    }
  },
  data() {
    return {
      dialogVisible: true,
      loading: false,
      options: [],
      form: {
        mobile: "",
        remark: "",
        orgNo: ""
      },
      rules: [
        {
          required: true,
          message: "所属组织编码能为空",
          trigger: "blur"
        },
        {
          validator: (rule, value, callback) => {
            if (value.length == 0) {
              callback(new Error("请输入所属组织编码"));
            } else {
              callback();
            }
          },
          trigger: "blur"
        }
      ]
    };
  },
  methods: {
    async getList(query) {
      if (query !== "") {
        this.loading = true;
        const params = {
          lineIdList: [],
          pageNo: 1,
          pageSize: 50,
          searchStr: query
        };
        const res = await UC.selectOrgRightPageListByCon(params);
        if (res.status) {
          this.options = res.data.records;
        }
        this.loading = false;
      } else {
        this.options = [];
      }
    },

    debounce(fn, wait) {
      let timeout = null;
      return function() {
        let context = this;
        let args = arguments;
        if (timeout) clearTimeout(timeout);
        let callNow = !timeout;
        timeout = setTimeout(() => {
          timeout = null;
        }, wait);
        if (callNow) fn.apply(context, args);
      };
    },
    remoteMethod: _.debounce(async function(query) {
      this.getList(query);
    }, 1000),
    handleClose() {
      this.dialogVisible = false;
      this.$emit("close");
    },
    handleSubmit() {
      console.log(this.$refs.ruleForm);
      this.$refs.ruleForm.validate(vaild => {
        if (vaild) {
          this.$emit("returnValue", this.form);
          this.handleClose();
        }
      });
    }
  }
};
</script>

