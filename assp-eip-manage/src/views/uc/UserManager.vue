<template>
  <div>
    <el-tabs type="card" @tab-click="tabClick" v-model="currentTabName">
      <el-tab-pane label="基本信息" name="basic">
        <form data-vv-scope="editUserForm">
          <table class="form-table" cellspacing="0" cellpadding="0" border="0">
            <tbody>
              <tr>
                <td class="is-required">姓名:</td>
                <td>
                  <ht-input
                    v-model="user.fullname"
                    autocomplete="off"
                    :validate="{ required: true }"
                  ></ht-input>
                </td>
                <td class="is-required">账号:</td>
                <td>
                  <ht-input
                    v-model="user.account"
                    autocomplete="off"
                    :disabled="account != ''"
                    v-pinyin:1="user.fullname"
                    :validate="{
                      regex: {
                        exp: '^[a-zA-Z0-9_-]{2,20}$',
                        message: '账号输入有误，请重新输入'
                      }
                    }"
                  ></ht-input>
                </td>
                <td rowspan="4" align="center" valign="middle">
                  <div class="imgStyle mar_top10">
                    <el-image
                      style="width: 100px; height: 100px"
                      :src="user.photo"
                      fit="fill"
                      @error="phonoError"
                    ></el-image>
                  </div>
                  <el-upload
                    action="string"
                    :http-request="updateUserImage"
                    :show-file-list="false"
                  >
                    <el-button size="small" type="primary">点击上传</el-button>
                  </el-upload>
                </td>
              </tr>
              <tr>
                <td v-if="account != ''">手机:</td>
                <td v-if="account != ''">
                  <ht-input
                    v-model="user.mobile"
                    autocomplete="off"
                    validate="mobile"
                  ></ht-input>
                </td>
                <td v-if="account == ''" class="is-required">密码:</td>
                <td v-if="account == ''">
                  <ht-input
                    v-model="user.password"
                    show-password
                    :validate="{ required: true }"
                  />
                </td>
                <td>邮箱:</td>
                <td>
                  <ht-input
                    v-model="user.email"
                    autocomplete="off"
                    validate="email"
                  ></ht-input>
                </td>
              </tr>
              <tr>
                <td>性别:</td>
                <td>
                  <ht-select
                    v-model="user.sex"
                    :options="[
                      { key: '男', value: '男' },
                      { key: '女', value: '女' }
                    ]"
                  />
                </td>
                <td>地址:</td>
                <td>
                  <ht-input
                    v-model="user.address"
                    autocomplete="off"
                  ></ht-input>
                </td>
              </tr>
              <tr>
                <td>状态:</td>
                <td>
                  <ht-select
                    v-model="user.status"
                    :validate="{ required: true }"
                    :options="[
                      { key: 0, value: '禁用' },
                      { key: 1, value: '正常' },
                      { key: -2, value: '离职' }
                    ]"
                  />
                </td>
                <td v-if="account == ''">手机:</td>
                <td v-if="account == ''">
                  <ht-input
                    v-model="user.mobile"
                    autocomplete="off"
                    validate="mobile"
                  ></ht-input>
                </td>
                <td v-if="account != ''" colspan="2"></td>
              </tr>
              <tr>
                <td colspan="5" align="center">
                  <ht-submit-button
                    :url="saveUserUrl"
                    :model="user"
                    :is-submit="isSubmit"
                    scope-name="editUserForm"
                    @before-save-data="beforeSaveData"
                    @after-save-data="afterSaveData"
                    >{{ $t("eip.common.save") }}</ht-submit-button
                  >
                  <el-button @click="closeUserManager">{{
                    $t("eip.common.cancel")
                  }}</el-button>
                </td>
              </tr>
            </tbody>
          </table>
        </form>
      </el-tab-pane>
      <el-tab-pane
        label="所属组织岗位"
        name="orgPost"
        :disabled="account == ''"
      >
        <ht-table
          @load="orgPostData"
          v-if="userOrgPostLoaded"
          :data="orgPostList"
          :pageResult="orgPostPageResult"
          :selection="true"
          :show-export="false"
          :show-custom-column="false"
          :default-querys="[{ property: 'account', value: account }]"
          ref="orgPostTables"
        >
          <template v-slot:toolbar>
            <el-button-group>
              <el-button
                size="small"
                @click="showEipOrgDialog"
                icon="el-icon-plus"
                >添加组织</el-button
              >
              <el-button
                size="small"
                @click="showEipPostDialog"
                icon="el-icon-plus"
                >添加岗位</el-button
              >
              <ht-delete-button
                :url="delOrgUser"
                :htTable="$refs.orgPostTables"
                @after-delete="afterDelOrgUser"
                pk="orgUserId"
                >删除</ht-delete-button
              >
            </el-button-group>
          </template>
          <template>
            <ht-table-column
              type="index"
              width="50"
              align="center"
              label="序号"
            />
            <ht-table-column prop="demName" label="组织维度" width="160" />
            <ht-table-column prop="orgName" label="组织名称" />
            <ht-table-column prop="posName" label="岗位名称" />
            <ht-table-column prop="isMaster" label="主组织/主岗位" width="100">
              <template v-slot="{ row }">
                <el-tag type="danger" v-if="row.isMaster == '0'">否</el-tag>
                <el-tag v-if="row.isMaster == '1'">是</el-tag>
              </template>
            </ht-table-column>
            <ht-table-column label="操作" width="300">
              <template v-slot="{ row }">
                <el-button
                  type="primary"
                  icon="el-icon-edit-outline"
                  v-if="row.isMaster == 0 && row.posName"
                  @click="setMaster(row.orgUserId)"
                  >设置主岗位</el-button
                >
                <el-button
                  type="primary"
                  icon="el-icon-edit-outline"
                  v-if="row.isMaster == 1 && row.posName"
                  @click="setMaster(row.orgUserId)"
                  >取消主岗位</el-button
                >
                <el-button
                  type="primary"
                  icon="el-icon-edit-outline"
                  v-if="row.isMaster == 0 && !row.posName"
                  @click="setMaster(row.orgUserId)"
                  >设置主组织</el-button
                >
                <el-button
                  type="primary"
                  icon="el-icon-edit-outline"
                  v-if="row.isMaster == 1 && !row.posName"
                  @click="setMaster(row.orgUserId)"
                  >取消主组织</el-button
                >
              </template>
            </ht-table-column>
          </template>
        </ht-table>
      </el-tab-pane>
      <el-tab-pane label="所属角色" name="role" :disabled="account == ''">
        <ht-table
          @load="userRoleLoad"
          :data="userRoleList"
          v-if="userRoleLoaded"
          :pageResult="rolePageResult"
          :selection="true"
          :show-export="false"
          :show-custom-column="false"
          :default-querys="[{ property: 'u.account_', value: account }]"
          ref="userRoleTable"
        >
          <template v-slot:toolbar>
            <el-button-group>
              <el-button
                size="small"
                @click="showEipRoleDialog"
                icon="el-icon-plus"
                >添加角色</el-button
              >
            </el-button-group>
          </template>
          <template>
            <ht-table-column
              type="index"
              width="50"
              align="center"
              label="序号"
            />
            <ht-table-column prop="roleName" label="名称" />
            <ht-table-column prop="alias" label="编码" width="300" />
            <ht-table-column width="154" label="操作">
              <template v-slot="{ row }">
                <el-button
                  type="danger"
                  icon="el-icon-delete"
                  @click="deleteUserRole(row.alias)"
                  >删除</el-button
                >
              </template>
            </ht-table-column>
          </template>
        </ht-table>
      </el-tab-pane>
      <el-tab-pane label="用户参数" name="param" :disabled="account == ''">
        <el-form v-model="userParam" class="user-param-form">
          <template v-for="param in userParams">
            <ht-form-item
              :label="param.name"
              prop="name"
              label-width="200px"
              :key="param.name"
            >
              <el-date-picker
                v-model="userParam[param.code]"
                type="datetime"
                placeholder="选择日期时间"
                v-if="param.ctlType === 'date'"
              ></el-date-picker>
              <ht-input
                v-model="userParam[param.code]"
                v-if="param.ctlType === 'input'"
              />
              <ht-input
                type="number"
                v-model="userParam[param.code]"
                v-if="param.ctlType === 'number'"
              />
              <ht-select
                v-model="userParam[param.code]"
                v-if="param.ctlType === 'select'"
                :options="JSON.parse(param.json)"
              />
              <ht-radio
                v-model="userParam[param.code]"
                v-if="param.ctlType === 'radio'"
                :options="JSON.parse(param.json)"
              />
              <ht-checkbox
                v-model="userParam[param.code]"
                v-if="param.ctlType === 'checkbox'"
                :options="JSON.parse(param.json)"
              />
            </ht-form-item>
          </template>
        </el-form>
        <el-row>
          <el-col :offset="6">
            <el-button type="primary" @click="userParamSubmit">保存</el-button>
          </el-col>
        </el-row>
      </el-tab-pane>
    </el-tabs>
    <!-- 组织选择对话框  -->
    <eip-org-dialog ref="eipOrgDialog" @onConfirm="addUserOrg" append-to-body />
    <!-- 岗位选择对话框  -->
    <eip-post-dialog
      ref="eipPostDialog"
      @onConfirm="addUserPost"
      append-to-body
    />
    <!-- 角色选择对话框  -->
    <eip-role-dialog
      ref="eipRoleDialog"
      @onConfirm="addUserRole"
      append-to-body
    />
  </div>
</template>

<script>
import utils from "hotent-ui/src/utils.js";
import uc from "@/api/uc.js";
import org from "@/api/org.js";
import eipOrgDialog from "@/components/dialog/EipOrgDialog.vue";
import eipPostDialog from "@/components/dialog/EipPostDialog.vue";
const eipRoleDialog = () => import("@/components/dialog/EipRoleDialog.vue");
export default {
  name: "UserManager",
  components: {
    eipOrgDialog,
    eipPostDialog,
    eipRoleDialog
  },
  computed: {
    saveUserUrl: function() {
      let preUrl = window.context.uc + "/api/user/v1/user";
      if (this.account) {
        preUrl += "/updateUser";
      } else {
        preUrl += "/addUser";
      }
      return preUrl;
    },
    delOrgUser: function() {
      return window.context.uc + "/api/org/v1/orgUser/delOrgUser";
    }
  },
  data() {
    return {
      user: {
        account: "",
        address: "",
        email: "",
        fullname: "",
        mobile: "",
        password: "",
        photo: "",
        sex: "",
        status: 1
      },
      photoUrl: "",
      orgPostPageResult: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      rolePageResult: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      orgPostList: [], //组织岗位
      userRoleList: [], //用户角色,
      userParam: {}, //当前用户的用户参数值
      userParams: [], //系统的所有用户参数
      account: "",
      isSubmit: true,
      currentTabName: "basic",
      userParamLoaded: false,
      userOrgPostLoaded: false,
      userRoleLoaded: false
    };
  },
  props: ["userAccount"],
  mounted() {
    this.account = this.userAccount;
    // 用户参数是否已加载
    this.userParamLoaded = false;
    // 是否显示用户所属组织岗位
    this.userOrgPostLoaded = false;
    // 是否显示用户拥有的角色
    this.userRoleLoaded = false;
    if (this.account) {
      uc.getUser(this.account).then(resp => {
        this.user = resp.user;
      });
    }
  },
  methods: {
    phonoError(e) {
      this.user.photo = require("@/assets/img/defaultPhoto.jpg");
    },
    async beforeSaveData() {
      if (this.photo) {
        this.user.photo = this.photo;
      }
      this.isSubmit = true;
    },
    afterSaveData() {
      this.user.photo = `${window.context.portal}` + this.photo;
      this.$confirm("操作成功, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          this.account = this.user.account;
        })
        .catch(() => {
          //点击取消按钮
          this.$emit("handleCloseUserManager");
        });
    },
    updateUserImage(param) {
      const formData = new FormData();
      formData.append("files", param.file);
      uc.fileUpload(formData)
        .then(response => {
          this.photo = "/system/file/v1/downloadFile?fileId=" + response.fileId;
          this.user.photo =
            `${window.context.portal}/system/file/v1/downloadFile?fileId=` +
            response.fileId;
          param.onSuccess(); // 上传成功的图片会显示绿色的对勾
        })
        .catch(response => {
          param.onError();
        });
    },
    orgPostData(param, cb) {
      uc.getUserOrgPage(param)
        .then(response => {
          this.orgPostList = response.rows;
          this.orgPostPageResult = {
            page: response.page,
            pageSize: response.pageSize,
            total: response.total
          };
        })
        .finally(() => cb());
    },
    setMaster(id) {
      uc.setMasterById(id).then(resp => {
        this.$refs.orgPostTables.load();
      });
    },
    showEipOrgDialog() {
      this.$refs.eipOrgDialog.showDialog();
    },
    showEipPostDialog() {
      this.$refs.eipPostDialog.showDialog();
    },
    checkBeyondOrg(orgCodes, callback) {
      org.getOrgLimitByCodes(orgCodes.join(",")).then(resp => {
        let normalOrgCodes = [];
        let beyondOrgs = [];
        if (resp && resp.rows) {
          resp.rows.forEach(org => {
            if (org.exceedLimitNum === 1 && org.limitNum != 0) {
              if (org.limitNum > org.nowNum + 1) {
                normalOrgCodes.push(org.code);
              } else {
                beyondOrgs.push(org);
              }
            } else {
              normalOrgCodes.push(org.code);
            }
          });
        }
        callback({ normal: normalOrgCodes, beyond: beyondOrgs });
      });
    },
    addUserOrg(param) {
      param = param.map(param => {
        return param.code;
      });
      let _this = this;
      this.checkBeyondOrg(param, function(resp) {
        if (resp.beyond.length > 0) {
          let beyondOrgNames = resp.beyond.map(org => {
            return org.name;
          });
          _this.$message.error(
            "添加失败：组织【" + beyondOrgNames.join(",") + "】超出限编"
          );
          return;
        }
        var params = {
          account: _this.account,
          orgCode: resp.normal
        };
        uc.saveUserOrgs(params).then(resp => {
          _this.$refs.orgPostTables.load();
        });
      });
    },
    addUserPost(param) {
      param = param.map(param => {
        return param.code;
      });
      var params = {
        account: this.account,
        Code: param
      };
      uc.saveUserPosts(params).then(resp => {
        this.$refs.orgPostTables.load();
      });
    },
    getOrg(_param) {
      org.getOrg(_param.orgCode).then(resp => {
        if (resp.exceedLimitNum === 1 && resp.limitNum != 0) {
          if (resp.limitNum > resp.nowNum + 1) {
            return _param.code;
          } else {
            // isBeyond = true;
          }
        } else {
          return _param.code;
        }
      });
    },
    showEipRoleDialog() {
      this.$refs.eipRoleDialog.showDialog();
    },
    deleteOrgPost(id) {
      uc.delOrgUser(id).then(() => {
        this.$refs.orgPostTables.load();
      });
    },
    userRoleLoad(param, cb) {
      uc.userRolePage(param)
        .then(response => {
          if (response) {
            this.userRoleList = response.rows;
            this.rolePageResult = {
              page: response.page,
              pageSize: response.pageSize,
              total: response.total
            };
          }
        })
        .finally(() => cb());
    },
    deleteUserRole(code) {
      var params = {
        account: this.account,
        codes: code
      };
      uc.delUserRole(params).then(() => {
        this.$refs.userRoleTable.load();
      });
    },
    addUserRole(param) {
      param = param.map(param => {
        return param.code;
      });
      var params = {
        account: this.account,
        codes: param
      };
      uc.saveUserRoles(params).then(() => {
        this.$refs.userRoleTable.load();
      });
    },
    userParamSubmit() {
      var param = {
        account: this.user.account
      };
      var data = [];
      for (var _param in this.userParam) {
        data.push({ alias: _param, value: this.userParam[_param] });
      }
      uc.saveUserParams(data, param).then(resp => {
        this.$message({
          message: resp.message,
          type: "success",
          showClose: true
        });
      });
    },
    closeUserManager() {
      // 调用父级方法关闭面板
      this.$emit("closeUserManeger");
    },
    // 点击某个tab页签时再加载该页签的数据
    tabClick() {
      switch (this.currentTabName) {
        case "orgPost":
          this.userOrgPostLoaded = true;
          break;
        case "role":
          this.userRoleLoaded = true;
          break;
        case "param":
          // 获取用户参数
          if (!this.userParamLoaded && this.account) {
            uc.getUserParams()
              .then(resp => {
                this.userParamLoaded = true;
                this.userParams = resp;
                return resp;
              })
              .then(params => {
                if (
                  !params ||
                  params.constructor != Array ||
                  params.length < 1
                ) {
                  return;
                }
                uc.getUserParamsValue(this.account).then(response => {
                  if (response && response.constructor == Array) {
                    response.forEach(r => {
                      this.$set(this.userParam, r["alias"], r["value"]);
                    });
                  }
                });
              });
          }
          break;
      }
    },
    afterDelOrgUser() {
      this.$refs.orgPostTables.load();
    }
  }
};
</script>
<style scoped>
.user-param-form {
  min-height: 400px;
}
</style>
