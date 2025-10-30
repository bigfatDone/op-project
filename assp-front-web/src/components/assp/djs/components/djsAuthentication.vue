<template>
  <div>
    <el-row>
      <el-form-item label="认证:">
        <template>
          <el-button
            v-if="hasPermission('authenticationAdd') && tableDataLenth < 10"
            @click="toAddAuthentication"
            >+添加认证</el-button
          >
        </template>
      </el-form-item>
    </el-row>
    <el-row>
      <authenticationList
        ref="authenticationList"
        :djsId="$route.params.id"
        :operateBtn="['edit', 'delete']"
        @editAuthentication="editAuthentication"
        @deleteAuthentication="deleteAuthentication"
        @getTableDataLength="getTableDataLength"
      ></authenticationList>
    </el-row>
    <el-dialog
      :title="dialogTitle + '认证'"
      :close-on-click-modal="false"
      class="authenticationDialog"
      width="800px"
      :visible.sync="dialogFormVisible"
      @closed="closeDialog"
    >
      <el-form
        ref="addAuthenticationForm"
        :model="addAuthentication"
        :rules="authenticationRules"
        class="authenticationForm"
        v-loading="dialogLoading"
        label-width="80px"
      >
        <el-form-item label="认证名称" prop="authName">
          <el-input
            v-model="addAuthentication.authName"
            maxlength="50"
            autocomplete="off"
          ></el-input>
        </el-form-item>
        <el-form-item label="认证分类" prop="authClassify">
          <el-select
            v-model="addAuthentication.authClassify"
            placeholder="请选择认证分类"
          >
            <el-option label="信息化认证" value="信息化认证"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="认证勋章" prop="authMedal">
          <div>限制1个，每个10M，格式支持：jpg、png、jpeg</div>
          <op-file-upload
            key="uploadfile"
            appCode="ASSP"
            accept="jpg,png,jpeg"
            subAppCode="ASSPPC001"
            sysPlatForm="ASSP"
            businessType="Public"
            :multiple="true"
            v-model="addAuthentication.authMedal"
            :maxLength="1"
            :maxSize="10"
            size="mini"
          ></op-file-upload>
        </el-form-item>
        <el-form-item label="认证证书" prop="authCertificate">
          <div>限制5个，每个10M，格式支持：jpg、png、jpeg</div>
          <op-file-upload
            key="uploadfile"
            appCode="ASSP"
            accept="jpg,png,jpeg"
            subAppCode="ASSPPC001"
            sysPlatForm="ASSP"
            businessType="Public"
            :multiple="true"
            v-model="addAuthentication.authCertificate"
            :maxLength="5"
            :maxSize="10"
            size="mini"
          ></op-file-upload>
        </el-form-item>
        <el-form-item label="认证简介" prop="authProfile">
          <op-editor
            id="authProfile"
            v-model="addAuthentication.authProfile"
          ></op-editor>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取 消</el-button>
        <el-button
          v-if="dialogTitle === '编辑' || tableDataLenth < 10"
          type="primary"
          @click="addDjsAuthentication(false)"
          >确定</el-button
        >
        <el-button
          v-if="tableDataLenth < 10 && dialogTitle === '添加'"
          type="primary"
          @click="addDjsAuthentication(true)"
          >继续添加</el-button
        >
      </div>
    </el-dialog>
  </div>
</template>

<script>
import OpEditor from "@/views/marketSubsidy/components/OpEditor";
import authenticationList from "@/components/assp/djs/components/authenticationList";
import req from "@/request";
import Permission from "@/mixins/permission.js";
export default {
  name: "djsAuthentication",
  mixins: [Permission],
  components: {
    OpEditor,
    authenticationList
  },
  data() {
    return {
      dialogTitle: "添加",
      dialogFormVisible: false,
      addAuthentication: {
        id: "",
        authName: "",
        authClassify: "",
        authMedal: [],
        authCertificate: [],
        authProfile: ""
      },
      authenticationRules: {
        authName: [
          { required: true, message: "请输入认证名称", trigger: "blur" }
        ],
        authClassify: [
          { required: true, message: "请选择认证分类", trigger: "change" }
        ],
        authMedal: [
          { required: true, message: "请上传认证勋章", trigger: "change" }
        ]
      },
      dialogLoading: false,
      currentAuthentication: {},
      tableDataLenth: 0
    };
  },
  methods: {
    addDjsAuthentication(isClose) {
      this.$refs["addAuthenticationForm"].validate(valid => {
        if (valid) {
          this.$loading({ fullscreen: true });
          let ajaxParams = Object.assign({}, this.addAuthentication);
          ajaxParams.djsId = this.$route.params.id;
          ajaxParams.authCertificate = JSON.stringify(
            ajaxParams.authCertificate
          );
          ajaxParams.authMedal = JSON.stringify(ajaxParams.authMedal);
          if (ajaxParams.id) {
            ajaxParams = Object.assign(
              {},
              this.currentAuthentication,
              ajaxParams
            );
          }
          req
            .post("${portal}/assp/djAuthentication/v1/save", ajaxParams)
            .then(res => {
              this.$loading().close();
              if (res.data.status) {
                this.dialogFormVisible = isClose;
                if (isClose) {
                  this.resetFormKey();
                  this.closeDialog();
                }
                this.$message.success("添加个人认证资料成功！");
                this.$refs.authenticationList.getTableData();
              }
            });
        }
      });
    },
    toAddAuthentication() {
      this.dialogFormVisible = true;
      this.dialogTitle = "添加";
      this.resetFormKey();
    },
    resetFormKey() {
      for (let key in this.addAuthentication) {
        if (["authCertificate", "authMedal"].includes(key)) {
          this.addAuthentication[key] = [];
        } else {
          this.addAuthentication[key] = "";
        }
      }
    },
    editAuthentication(row) {
      this.dialogFormVisible = true;
      this.dialogTitle = "编辑";
      for (let key in this.addAuthentication) {
        this.addAuthentication[key] = row[key];
      }
      this.currentAuthentication = row;
    },
    deleteAuthentication(row) {
      req
        .remove("${portal}/assp/djAuthentication/v1/remove", { ids: row.id })
        .then(res => {
          if (res.data.status) {
            this.$message.success("删除成功");
            this.$refs.authenticationList.getTableData();
          }
        });
    },
    closeDialog() {
      this.$refs["addAuthenticationForm"].resetFields();
    },
    getTableDataLength(val) {
      this.tableDataLenth = val;
    }
  }
};
</script>

<style lang="scss" scoped>
.authenticationForm {
  max-height: 65vh;
  overflow-x: hidden;
  overflow-y: scroll;
}
</style>
