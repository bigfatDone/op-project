<template>
  <el-header height="48px">
    <div class="header-container">
      <div class="flex">
        <div
          class="navbar-menu-collapse"
          @click.capture="handleMenuCollapse"
          :title="menuShow ? '隐藏目录' : '显示目录'"
        >
          <i
            :class="{
              'icon-cebianlan-guan': menuShow,
              'icon-cebianlan-kai': !menuShow
            }"
          />
        </div>
        <router-link to="home" style="text-decoration: none;">
          <div class="logo-container img-center">
            <img
              src="data:image/png;base64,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"
              alt="oppeinLogo"
            />
            <span>营销服务管理后台</span>
          </div>
        </router-link>
      </div>
      <div class="flex header-right">
        <el-autocomplete
          popper-class="my-autocomplete"
          size="small"
          class="inline-input"
          v-model="searchWork"
          :fetch-suggestions="querySearch"
          placeholder="搜索菜单"
          :trigger-on-focus="false"
          @select="handleSelect"
        >
          <i slot="prefix" class="el-input__icon el-icon-search"></i>
          <template slot-scope="{ item }">
            <div class="alias">{{ item.name }}({{ item.alias }})</div>
          </template>
        </el-autocomplete>
        <el-link :underline="false" :href="frontUrl" target="_blank">
          <i class="icon-monitor top-link-icon" />
          <span class="text-fff">访问前端</span>
        </el-link>
        <el-link
          :underline="false"
          style="margin-top: 3px"
          @click="handleScreenFull"
          :title="isScreenFull ? '退出全屏' : '全屏'"
        >
          <i v-if="!isScreenFull" class="icon-fullscreen top-link-icon"></i>
          <i v-if="isScreenFull" class="icon-restore top-link-icon"></i>
        </el-link>
        <el-popover
          popper-class="header-popper"
          :visible-arrow="false"
          width="250"
          trigger="hover"
        >
          <HtAvatar slot="reference" class="img-center" />
          <template>
            <div>
              <div class="flex user-box-header">
                <HtAvatar style="margin-right: 15px;" />
                <div>
                  <h3
                    v-if="$store.state.login.currentUser"
                    style="margin: 5px 0;"
                  >
                    {{
                      $store.state.login.currentUser.username +
                        " " +
                        $store.state.login.currentUser.fullname
                    }}
                  </h3>
                </div>
              </div>
              <el-divider class="user-box-divider"></el-divider>
              <div>
                <ul class="user-link-ul">
                  <!-- <li @click="openInfoDialog">
                    <i class="el-icon-user"></i>
                    个人信息
                  </li>
                  <li @click="openResetPwdDialog">
                    <i class="icon-set"></i>
                    修改密码
                  </li> -->
                  <li @click="handleStyleSettingDialog">
                    <i class="el-icon-monitor"></i>
                    风格设置
                  </li>
                </ul>
              </div>
              <div class="flex user-box-logout" @click="logout">
                <el-link :underline="false">退出系统</el-link>
              </div>
            </div>
          </template>
        </el-popover>
      </div>
    </div>

    <ht-sidebar-dialog
      width="28%"
      title="风格设置"
      :visible="styleSettingDialogVisible"
      :before-close="handleStyleSettingDialogClose"
    >
      <el-form :model="styleSetting" style="margin-left: -30px;">
        <ht-form-item label="标签页风格" label-width="100px">
          <el-radio-group v-model="styleSetting.tabsStyle.tabType">
            <el-radio-button label="card">选项卡样式</el-radio-button>
            <el-radio-button label>默认样式</el-radio-button>
            <el-radio-button label="border-card">卡片化</el-radio-button>
            <el-radio-button label="menuSetting">菜单配置</el-radio-button>
          </el-radio-group>
        </ht-form-item>
        <!-- 暂时隐藏 <ht-form-item label="主题换肤" label-width="100px">
          <el-radio-group v-model="styleSetting.elementUI.theme">
            <el-radio-button label="day-theme">day-theme</el-radio-button>
            <el-radio-button label="night-theme">night-theme</el-radio-button>
          </el-radio-group>
        </ht-form-item> -->
      </el-form>
    </ht-sidebar-dialog>

    <ht-sidebar-dialog
      title="查看个人信息"
      :visible="infoDialogVisible"
      width="28%"
      :before-close="handleStyleSettingDialogClose"
    >
      <el-form
        v-if="currentUser && currentUser.user"
        :inline="true"
        ref="form"
        label-width="80px"
        size="mini"
      >
        <el-form-item label="用户名称" style="width: 50%;">
          <span class="content_span">{{ currentUser.user.fullname }}</span>
        </el-form-item>
        <el-form-item label="用户账号">
          <span class="content_span">{{ currentUser.user.account }}</span>
        </el-form-item>
        <el-form-item label="手机号码" style="width: 50%;">
          <span class="content_span">{{ currentUser.user.mobile }}</span>
        </el-form-item>
        <el-form-item label="邮箱地址">
          <span class="content_span">{{ currentUser.user.email }}</span>
        </el-form-item>
        <el-form-item label="用户性别" style="width: 50%;">
          <span class="content_span">{{ currentUser.user.sex }}</span>
        </el-form-item>
        <el-form-item label="用户状态">
          <span class="content_span">{{
            currentUser.user.status == "1"
              ? "正常"
              : currentUser.user.status == "0"
              ? "禁用"
              : currentUser.user.status == "-1"
              ? "未激活"
              : "离职"
          }}</span>
        </el-form-item>

        <el-form-item label="家庭地址" style="width: 100%;">
          <span class="content_span">{{ currentUser.user.address }}</span>
        </el-form-item>
        <el-form-item style="width: 100%;" label="所属角色">
          <el-tag
            type="warning"
            v-for="name in currentUser.role"
            size="small"
            :key="name"
            >{{ name }}</el-tag
          >
        </el-form-item>
        <el-form-item style="width: 100%;" label="所属岗位">
          <el-tooltip
            :content="post.pathName"
            placement="top"
            :key="post.postId"
            v-for="post in currentUser.post"
          >
            <el-tag type="success" size="small">{{ post.postName }}</el-tag>
          </el-tooltip>
        </el-form-item>
        <el-form-item style="width: 100%;" label="所属组织">
          <el-tooltip
            :content="org.pathName"
            placement="top"
            :key="org.orgId"
            v-for="org in currentUser.org"
          >
            <el-tag size="small">{{ org.orgName }}</el-tag>
          </el-tooltip>
        </el-form-item>
      </el-form>
    </ht-sidebar-dialog>

    <ht-sidebar-dialog
      title="修改密码"
      :visible.sync="modifyPwdDialogVisible"
      :close-on-click-modal="false"
      width="28%"
      id="modlfy-dialog"
      :before-close="handleStyleSettingDialogClose"
    >
      <el-form
        :model="pwdForm"
        :rules="pwdRules"
        ref="pwdForm"
        label-width="120px"
        size="mini"
      >
        <el-form-item label="旧密码" prop="old">
          <el-input
            type="password"
            v-model="pwdForm.old"
            placeholder="请输入旧密码"
          ></el-input>
        </el-form-item>
        <el-form-item label="新密码" prop="new">
          <el-input
            type="password"
            placeholder="请输入新密码"
            v-model="pwdForm.new"
          ></el-input>
        </el-form-item>
        <el-form-item label="重复新密码" prop="newRepeat">
          <el-input
            type="password"
            placeholder="请再次输入新密码"
            v-model="pwdForm.newRepeat"
          ></el-input>
        </el-form-item>
      </el-form>
      <span class="dialog-footer" style="text-align: center;bottom: auto;">
        <el-button size="small" type="primary" @click="submitForm"
          >确认</el-button
        >
        <el-button size="small" @click="modifyPwdDialogVisible = false"
          >取 消</el-button
        >
      </span>
    </ht-sidebar-dialog>
  </el-header>
</template>

<script>
import HtAvatar from "@/components/common/HtAvatar.vue";
import LangSelect from "@/components/lang/LangSelect.vue";
import screenfull from "screenfull";
import { mapState } from "vuex";
import { Base64 } from "js-base64";

export default {
  name: "navigator",
  components: { HtAvatar },
  props: ["menuShow"],
  data() {
    var validateNew = (rule, value, callback) => {
      if (value === "") {
        callback(new Error("请输入新密码"));
      } else if (value.length < 6) {
        callback(new Error("密码最少6位"));
      } else {
        if (this.pwdForm.newRepeat !== "") {
          this.$refs.pwdForm.validateField("newRepeat");
        }
        callback();
      }
    };
    var validateold = (rule, value, callback) => {
      if (value === "") {
        callback(new Error("请输入旧密码"));
      }
      if (value.length < 6) {
        callback(new Error("密码最少6位"));
      } else {
        callback();
      }
    };
    var validateNewReapeat = (rule, value, callback) => {
      if (value === "") {
        callback(new Error("请再次输入新密码"));
      } else if (value !== this.pwdForm.new) {
        callback(new Error("两次输入密码不一致!"));
      } else {
        callback();
      }
    };
    return {
      isScreenFull: false,
      styleSettingDialogVisible: false,
      styleSetting: {
        tabsStyle: {
          tabPosition: "top",
          tabType: "border-card"
        },
        elementUI: {
          theme: "day-theme"
        }
      },
      searchWork: "",
      searchMenus: [],
      infoDialogVisible: false,
      modifyPwdDialogVisible: false,
      pwdForm: {
        old: "",
        new: "",
        newRepeat: ""
      },
      pwdRules: {
        old: [{ validator: validateold, trigger: "blur" }],
        new: [{ validator: validateNew, trigger: "blur" }],
        newRepeat: [{ validator: validateNewReapeat, trigger: "blur" }]
      }
    };
  },
  computed: {
    ...mapState({
      menus: state => state.menu.menus,
      currentUser: state => state.user.currentUserDetail,
      frontUrl: function() {
        return window.context.front;
      }
    })
  },
  watch: {
    styleSetting: {
      handler: function(val, oldval) {
        let str = JSON.stringify(val);
        localStorage.setItem("styleSetting", str);
        this.$store.dispatch(
          "styleSetting/actionStyleSetting",
          JSON.parse(str)
        );
      },
      deep: true //对象内部的属性监听，也叫深度监听
    }
  },
  mounted() {
    this.$root.$on("resize", () => {
      // 全屏下监控是否按键了ESC
      if (!screenfull.isFullscreen) {
        // 全屏下按键esc后要执行的动作
        this.isScreenFull = false;
      }
    });
  },
  methods: {
    submitForm() {
      this.$refs["pwdForm"].validate(valid => {
        if (valid) {
          this.$http
            .post("${uc}/api/user/v1/user/changUserPsd", {
              oldPwd: this.pwdForm.old,
              newPwd: this.pwdForm.new
            })
            .then(resp => {
              let data = resp.data;
              if (data && data.state) {
                this.$message.success("修改密码成功");
                this.modifyPwdDialogVisible = false;
              }
            });
        }
      });
    },
    openInfoDialog() {
      this.infoDialogVisible = true;
    },
    openResetPwdDialog() {
      this.modifyPwdDialogVisible = true;
      if (this.$refs["pwdForm"]) {
        this.$refs["pwdForm"].resetFields();
      }
    },

    handleMenuCollapse() {
      this.$emit("update:menuShow", !this.menuShow);
    },
    logout() {
      this.$store.dispatch("login/logoutAndCleanUp").then(res => {
        window.location.href =
          res.data +
          window.location.href +
          "&AppCode=ASSP&SubAppCode=ASSPPC001";
      });
    },
    handleScreenFull(type) {
      if (!screenfull.isEnabled) {
        this.$message({
          message: "不支持全屏",
          type: "warning"
        });
        return false;
      }
      screenfull.toggle();
      this.isScreenFull = !this.isScreenFull;
    },
    handleStyleSettingDialog() {
      let styleSetting = localStorage.getItem("styleSetting");
      if (styleSetting && styleSetting != "null") {
        this.styleSetting = JSON.parse(styleSetting);
      }
      this.styleSettingDialogVisible = true;
    },
    handleStyleSettingDialogClose() {
      this.styleSettingDialogVisible = false;
      this.infoDialogVisible = false;
      this.modifyPwdDialogVisible = false;
    },
    querySearch(queryString, cb) {
      // 查询出二级三级的菜单
      let menus = [];
      menus = [...this.menus];
      if (queryString) {
        this.searchMenus = [];
        this.preFilterMenus(this.menus, queryString);
      } else {
        this.searchMenus = menus;
      }
      // 调用 callback 返回建议列表的数据
      this.searchMenus = this.searchMenus.unique("alias");
      cb(this.searchMenus);
    },
    preFilterMenus(menus, queryString) {
      if (menus instanceof Array) {
        menus.forEach(x => {
          this.filterMenus(x, queryString);
        });
      } else {
        this.filterMenus(menus, queryString, true);
      }
    },
    filterMenus(x, queryString, isComponent) {
      if (x.children) {
        let r = x.children.filter(menu => {
          this.preFilterMenus(menu, queryString);
          return (
            menu.name.toLowerCase().indexOf(queryString.toLowerCase()) != -1 ||
            menu.alias.toLowerCase().indexOf(queryString.toLowerCase()) != -1
          );
        });
        if (r && r.length >= 1) {
          r.forEach(y => {
            if (isComponent) {
              y.parentComponent = x;
            }
            this.searchMenus.push(y);
          });
        }
      }
    },
    handleSelect(item) {
      if (!item.parentComponent) {
        this.$router.push({ path: `/${item.alias}` });
      } else {
        this.$router.push({
          path: `/${item.parentComponent.alias}#${item.alias}`
        });
      }

      // window.location.href = item.index;
    }
  }
};
</script>

<style lang="scss" scoped>
@import "@/assets/css/element-variables.scss";

.navbar-menu-collapse {
  cursor: pointer;
  width: 48px;
  height: 48px;
  background: $--color-secondary;
}

.navbar-menu-collapse > i {
  font-size: 21px;
  margin: 13px;
  color: $--color-primary;
}

.logo-container {
  height: 50px;
  line-height: 50px;
}
.img-center {
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  -webkit-box-align: center;
  -ms-flex-align: center;
  flex-direction: row;
  align-items: center;
}

.logo-container span {
  font-size: 20px;
  color: #fff;
}

.text-fff {
  color: #fff;
}

.header-container {
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  -webkit-box-align: center;
  -ms-flex-align: center;
  align-items: center;
  justify-content: space-between;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 999;
  -webkit-box-shadow: 0 1px 4px 0 rgba(0, 0, 0, 0.08);
  box-shadow: 0 1px 4px 0 rgba(0, 0, 0, 0.08);
  background-color: #f08519;
  width: 100%;
  height: 50px;
  line-height: 50px;
}

.logo-link {
  margin-left: 30px;
  font-weight: bold;
  font-size: 18px;
  color: #2274af;
  text-decoration: none;
}

.nav-logo {
  width: 25px;
  height: 25px;
  line-height: 25px;
  vertical-align: middle;
  margin-top: -6px;
}

.header-right {
  margin-right: 20px;
  align-items: center;
  justify-content: space-between;
}

.header-right > .el-link,
.header-right > span > .el-link {
  margin-right: 15px;
  font-size: 13px;
}

.header-right > .el-link:hover,
.header-right > span > .el-link:hover {
  color: #ff7717;
}

.top-link-icon {
  font-size: 15px;
  font-weight: bold;
}

.top-message-header {
  background: #f7f7f7;
  justify-content: space-between;
  padding: 5px 10px;
}

.user-box-divider {
  margin: 10px 0;
}

.user-box-header {
  padding: 10px;
}

.inline-input {
  margin-right: 15px;
}

.user-link-ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.user-link-ul > li {
  padding: 5px 10px;
  cursor: pointer;
}

.user-link-ul > li > i {
  margin-right: 5px;
  font-size: 16px;
  font-weight: bold;
}

.user-link-ul > li:hover {
  background: #ebebeb;
}

.top-message-more {
  border-top: 1px solid #dedede;
  margin-top: 10px;
  padding: 10px;
}

.top-message-body {
  justify-content: center;
  align-items: center;
  min-height: 80px;
}

.top-message-more > a:hover,
.top-message-more > a:focus {
  color: #555;
}

.user-box-logout {
  justify-content: center;
  background: #f7f7f7;
  border-top: 1px solid #dedede;
  margin-top: 10px;
}

.top-message-more:hover,
.user-box-logout:hover {
  background: #ebebeb;
}

.user-box-logout > a {
  line-height: 35px;
  width: 100%;
  color: #ff7717;
}

.user-box-logout > a:hover,
.user-box-logout > a:focus {
  color: #ff7717;
}

#screenfull {
  margin-right: 15px;

  svg {
    width: 12px;
    height: 12px;
    margin-bottom: -2px;
  }
}
.content_span {
  color: #212121;
  display: inline-block;
}
</style>
