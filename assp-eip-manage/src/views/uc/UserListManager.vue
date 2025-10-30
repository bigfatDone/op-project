<template>
  <div class="fullheight">
    <ht-table
      @load="loadData"
      :data="data"
      :pageResult="pageResult"
      :selection="true"
      :default-sorter="[{ direction: 'DESC', property: 'updateTime' }]"
      quick-search-props="account,fullname,mobile"
      ref="htTable"
    >
      <template v-slot:toolbar>
        <el-button size="small" @click="showDialog()" icon="el-icon-plus"
          >添加</el-button
        >
        <ht-delete-button
          :url="userDeleteUrl"
          :htTable="$refs.htTable"
          @after-delete="afterDelete"
          >删除</ht-delete-button
        >
        <el-button
          size="small"
          @click="beforeSynchronization()"
          icon="icon-wechat-fill"
          >同步微信通讯录</el-button
        >
      </template>
      <template v-slot:search>
        <ht-table-search-panel :divide="3">
          <ht-table-search-field
            label="姓名"
            prop="fullname"
            placeholder="请输入姓名"
          />
          <ht-table-search-field
            label="账号"
            prop="account"
            placeholder="请输入账号"
          />
          <ht-table-search-field
            label="邮箱"
            prop="email"
            placeholder="请输入邮箱"
          />
          <ht-table-search-field
            label="电话"
            prop="mobile"
            placeholder="请输入电话"
          />
        </ht-table-search-panel>
      </template>
      <template>
        <ht-table-column type="index" width="50" align="center" label="序号" />
        <ht-table-column
          prop="fullname"
          label="名称"
          :sortable="true"
          :show-overflow-tooltip="true"
        >
          <template v-slot="{ row }">
            <el-link
              type="primary"
              @click="handleCommand({ row: row, command: 'showInfo' })"
              title="查看详情"
              >{{ row.fullname }}</el-link
            >
          </template>
        </ht-table-column>
        <ht-table-column prop="account" label="账号" :sortable="true" />
        <ht-table-column prop="email" label="邮箱" />
        <ht-table-column prop="mobile" label="电话" sortable />
        <ht-table-column
          prop="sex"
          label="性别"
          width="80"
          :filters="[
            { text: '男士', value: '男' },
            { text: '女士', value: '女' }
          ]"
        >
          <template v-slot="{ row }">
            <el-tag v-if="row.sex == '男'">男士</el-tag>
            <el-tag type="success" v-if="row.sex == '女'">女士</el-tag>
          </template>
        </ht-table-column>
        <ht-table-column
          prop="status"
          label="状态"
          width="110"
          :filters="[
            { text: '禁用', value: '0' },
            { text: '正常', value: '1' },
            { text: '离职', value: '-2' }
          ]"
        >
          <template v-slot="{ row }">
            <el-tag type="warning" v-if="row.status == 0">禁用</el-tag>
            <el-tag v-if="row.status == 1">正常</el-tag>
            <el-tag type="info" v-if="row.status == -2">离职</el-tag>
          </template>
        </ht-table-column>
        <ht-table-column width="200" label="操作">
          <template v-slot="{ row }">
            <el-button
              size="mini"
              @click="handleCommand({ row: row, command: 'edit' })"
              >编辑</el-button
            >
            <el-button
              size="mini"
              @click="handleCommand({ row: row, command: 'updatePwd' })"
              >重置密码</el-button
            >
          </template>
        </ht-table-column>
      </template>
    </ht-table>

    <el-dialog
      width="70%"
      :title="dialogTitle"
      :visible="isUserManagerShow"
      :before-close="handleCloseUserManager"
      ref="userManagerref"
      :close-on-click-modal="false"
    >
      <!--编辑用户面板-->
      <user-manager
        ref="userManager"
        :user-account="clickUserAccount"
        v-if="isUserManagerShow"
        @handleCloseUserManager="handleCloseUserManager"
        @closeUserManeger="closeUserManeger"
      ></user-manager>
    </el-dialog>

    <ht-sidebar-dialog
      width="28%"
      title="查看用户"
      :visible="isUserInfo"
      :before-close="handleCloseUserManager"
    >
      <user-detail :user="user" />
    </ht-sidebar-dialog>

    <ht-sidebar-dialog
      width="28%"
      title="重置密码"
      :visible="isUpdatePwd"
      :before-close="handleCloseUserManager"
    >
      <el-form v-model="password">
        <ht-form-item label="请输入密码" prop="name" label-width="100px">
          <ht-input
            v-model="password.pwd"
            autocomplete="off"
            :validate="{ required: true, min: 6 }"
            placeholder="请输入密码"
            show-password
          ></ht-input>
        </ht-form-item>
        <ht-form-item label="确认密码" prop="name" label-width="100px">
          <ht-input
            v-model="password.newPwd"
            autocomplete="off"
            :validate="{ required: true, min: 6 }"
            placeholder="确认密码"
            show-password
          ></ht-input>
        </ht-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="updatePwd()" type="primary">修改</el-button>
        <el-button @click="dialogCancle('isUpdatePwd')">{{
          $t("eip.common.cancel")
        }}</el-button>
      </div>
    </ht-sidebar-dialog>
    <ht-load-data
      :url="loadDataUrl"
      context="uc"
      @after-load-data="afterLoadData"
    ></ht-load-data>
    <!-- 角色用户管理 -->
    <user-role-manager ref="userRoleManager"></user-role-manager>
    <!-- 分类对话框  -->
    <eip-sys-type-dialog ref="flowTypeDialog" cat-id="6"></eip-sys-type-dialog>
  </div>
</template>
<script>
import uc from "@/api/uc.js";
import utils from "hotent-ui/src/utils.js";
import UserManager from "./UserManager";
import UserDetail from "./UserDetail";
import EipUserDialog from "@/components/dialog/EipUserDialog.vue";
const UserRoleManager = () => import("@/views/uc/UserRoleManager.vue");
const EipSysTypeDialog = () =>
  import("@/components/dialog/EipSysTypeDialog.vue");

export default {
  components: {
    UserRoleManager,
    EipSysTypeDialog,
    UserManager,
    UserDetail
  },
  computed: {
    userDeleteUrl: function() {
      return window.context.uc + "/api/user/v1/user/deleteUserByIds";
    },
    saveUserUrl: function() {
      let preUrl = window.context.uc + "/api/user/v1/user";
      if (this.user.id) {
        preUrl += "/updateUser";
      } else {
        preUrl += "/addUser";
      }
      return preUrl;
    },
    requestMethod: function() {
      return this.role.id ? "PUT" : "POST";
    },
    roleCodesOptions: function() {
      let result = [];
      for (let role of this.allowRoles) {
        let obj = {};
        obj.key = role.code;
        obj.value = role.name;
        result.push(obj);
      }
      return result;
    },
    saveRoleCopy: function() {
      return `${window.context.uc}/sys/sysRoleAuth/v1/saveCopy?oldCode=${this.menuPerm.code}&newCodes=${this.menuPerm.newCodes}`;
    }
  },
  data() {
    return {
      dialogVisible: false,
      isUserManagerShow: false,
      role: {
        name: "",
        code: ""
      },
      user: {
        account: "",
        address: "",
        email: "",
        fullname: "",
        mobile: "",
        password: "",
        photo: "",
        sex: "",
        status: 1,
        roleName: "",
        orgPostList: []
      },
      isSubmit: true,
      data: [],
      pageResult: {
        page: 1,
        pageSize: 50,
        total: 0
      },
      loadDataUrl: "",
      menuPerm: {},
      allowRoles: [],
      fileList: [],
      img: "",
      clickUserAccount: "", //当前点击用户的用户账号
      isUserInfo: false,
      isUpdatePwd: false,
      password: {
        pwd: "",
        newPwd: ""
      },
      dialogTitle: ""
    };
  },
  mounted() {
    this.$validator = this.$root.$validator;
  },
  methods: {
    onBeforeUploadImage(file) {
      const isIMAGE = file.type === "image/jpeg" || "image/jpg" || "image/png";
      const isLt1M = file.size / 1024 / 1024 < 1;
      if (!isIMAGE) {
        this.$message.error("上传文件只能是图片格式!");
      }
      if (!isLt1M) {
        this.$message.error("上传文件大小不能超过 1MB!");
      }
      return isIMAGE && isLt1M;
    },
    UploadImage(param) {
      //执行文件上传
      const formData = new FormData();
      formData.append("files", param.file);
      uc.fileUpload(formData)
        .then(response => {
          this.user.photo =
            "/system/file/v1/downloadFile?fileId=" + response.fileId;
          param.onSuccess(); // 上传成功的图片会显示绿色的对勾
        })
        .catch(response => {
          param.onError();
        });
    },
    handleClose() {
      this.dialogVisible = false;
    },
    handleCloseUserManager() {
      this.isUserManagerShow = false;
      this.isUserInfo = false;
      this.isUpdatePwd = false;
      this.password = {};
      this.clickUserAccount = "";
      this.$refs.htTable.load();
    },
    showDialog(row) {
      this.dialogTitle = "添加用户";
      this.isUserManagerShow = false;
      this.$nextTick(() => {
        this.isUserManagerShow = true;
      });
    },
    dialogCancle(dialogVisible) {
      this[dialogVisible] = false;
    },
    loadData(param, cb) {
      uc.getUserPage(param)
        .then(response => {
          this.data = response.rows;
          this.pageResult = {
            page: response.page,
            pageSize: response.pageSize,
            total: response.total
          };
        })
        .finally(() => cb());
    },
    handleCommand(params) {
      switch (params.command) {
        case "edit":
          this.dialogTitle = "编辑用户";
          this.clickUserAccount = params.row.account;
          this.isUserManagerShow = false;
          this.$nextTick(() => {
            this.isUserManagerShow = true;
          });
          break;
        case "showInfo":
          this.selectUserInfo(params.row.account);
          break;
        case "updatePwd":
          this.user = params.row;
          this.isUpdatePwd = true;
          break;
        default:
          break;
      }
    },
    async beforeSaveData() {
      this.isSubmit = true;
    },
    afterSaveData() {
      this.dialogVisible = false;
      this.$refs.htTable.load();
    },
    afterDelete() {
      this.$refs.htTable.load();
    },
    afterLoadData(data) {
      // 菜单权限复制
      if (this.isUserManagerShow) {
        this.allowRoles = data;
      }
      // 编辑角色
      if (this.dialogVisible) {
        this.role = data.value;
        setTimeout(() => this.$validator.validateAll("editRoleForm"));
      }
    },
    showFlowTypeDialog() {
      this.$refs.flowTypeDialog.showDialog();
    },
    selectUserInfo(account) {
      //查询用户的详细信息
      uc.getUser(account)
        .then(resp => {
          resp.photo = `${window.context.portal}` + resp.photo;
          this.user = { ...resp.user };
        })
        .then(() => {
          // 查询所属组织岗位，所属角色信息
          uc.getUserByUserId(this.user.id).then(resp => {
            this.$set(
              this.user,
              "roleName",
              resp[resp.length - 1].roleName.roleName
            );
            let _orgPostList = [];
            for (var i = 0; i < resp.length - 1; i++) {
              _orgPostList.push(resp[i]);
            }
            this.$set(this.user, "orgPostList", _orgPostList);
            this.isUserInfo = true;
          });
        });
    },
    beforeSynchronization() {
      var users = this.$refs.htTable.$refs.htTable.selection;
      let userIds = users.map(obj => {
        return obj.userId;
      });
      uc.syncUserToWx(userIds).then(() => {
        this.$refs.htTable.load();
      });
    },
    updatePwd() {
      if (this.password.pwd != this.password.newPwd) {
        this.$message.error("两次输入密码不一致");
        return;
      } else if (this.password.newPwd == "" || this.password.newPwd == null) {
        this.$message.error("请输入密码");
        return;
      } else if (this.password.newPwd.length < 6) {
        this.$message.error("密码长度必须到6位");
        return;
      }
      var param = {
        account: this.user.account,
        newPwd: this.password.newPwd
      };
      uc.updateUserPsw(param).then(() => {
        this.$message({
          message: "修改成功！",
          type: "success"
        });
        this.isUpdatePwd = false;
        this.password = {};
      });
    },
    closeUserManeger() {
      this.handleCloseUserManager();
    }
  }
};
</script>
<style scoped>
div[aria-invalid="true"] >>> .el-input__inner,
div[aria-invalid="true"] >>> .el-input__inner:focus {
  border-color: #f56c6c;
}
</style>
