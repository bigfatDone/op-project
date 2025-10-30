<template>
  <div style="margin: 0 auto;height:100%;overflow:hidden;">
    <el-row :gutter="20">
      <el-col :span="6">
        <div class="flex">
          <router-link to="/home" style="text-decoration: none;">
            <div class="logo-container img-center">
              <img
                src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAW8AAAAyCAYAAACTW1qJAAAACXBIWXMAAAsTAAALEwEAmpwYAAAF7mlUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSLvu78iIGlkPSJXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQiPz4gPHg6eG1wbWV0YSB4bWxuczp4PSJhZG9iZTpuczptZXRhLyIgeDp4bXB0az0iQWRvYmUgWE1QIENvcmUgNS42LWMxNDUgNzkuMTYzNDk5LCAyMDE4LzA4LzEzLTE2OjQwOjIyICAgICAgICAiPiA8cmRmOlJERiB4bWxuczpyZGY9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkvMDIvMjItcmRmLXN5bnRheC1ucyMiPiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0iIiB4bWxuczp4bXA9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC8iIHhtbG5zOnhtcE1NPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvbW0vIiB4bWxuczpzdFJlZj0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wL3NUeXBlL1Jlc291cmNlUmVmIyIgeG1sbnM6c3RFdnQ9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9zVHlwZS9SZXNvdXJjZUV2ZW50IyIgeG1sbnM6ZGM9Imh0dHA6Ly9wdXJsLm9yZy9kYy9lbGVtZW50cy8xLjEvIiB4bWxuczpwaG90b3Nob3A9Imh0dHA6Ly9ucy5hZG9iZS5jb20vcGhvdG9zaG9wLzEuMC8iIHhtcDpDcmVhdG9yVG9vbD0iQWRvYmUgUGhvdG9zaG9wIENDIDIwMTkgKFdpbmRvd3MpIiB4bXA6Q3JlYXRlRGF0ZT0iMjAyMC0xMi0xNFQwODo1OTo0MiswODowMCIgeG1wOk1vZGlmeURhdGU9IjIwMjAtMTItMTRUMTA6MDA6MTArMDg6MDAiIHhtcDpNZXRhZGF0YURhdGU9IjIwMjAtMTItMTRUMTA6MDA6MTArMDg6MDAiIHhtcE1NOkluc3RhbmNlSUQ9InhtcC5paWQ6ZTViNDk1ZDgtN2I0YS00MDQzLWExNmUtNmU0MzZhNzJhMWU1IiB4bXBNTTpEb2N1bWVudElEPSJ4bXAuZGlkOkY5MUYyNzlBQTUzNjExRUFBQ0U2QzBDRjkxMEUyMUI4IiB4bXBNTTpPcmlnaW5hbERvY3VtZW50SUQ9InhtcC5kaWQ6RjkxRjI3OUFBNTM2MTFFQUFDRTZDMENGOTEwRTIxQjgiIGRjOmZvcm1hdD0iaW1hZ2UvcG5nIiBwaG90b3Nob3A6Q29sb3JNb2RlPSIzIiBwaG90b3Nob3A6SUNDUHJvZmlsZT0ic1JHQiBJRUM2MTk2Ni0yLjEiPiA8eG1wTU06RGVyaXZlZEZyb20gc3RSZWY6aW5zdGFuY2VJRD0ieG1wLmlpZDpGOTFGMjc5N0E1MzYxMUVBQUNFNkMwQ0Y5MTBFMjFCOCIgc3RSZWY6ZG9jdW1lbnRJRD0ieG1wLmRpZDpGOTFGMjc5OEE1MzYxMUVBQUNFNkMwQ0Y5MTBFMjFCOCIvPiA8eG1wTU06SGlzdG9yeT4gPHJkZjpTZXE+IDxyZGY6bGkgc3RFdnQ6YWN0aW9uPSJzYXZlZCIgc3RFdnQ6aW5zdGFuY2VJRD0ieG1wLmlpZDplNWI0OTVkOC03YjRhLTQwNDMtYTE2ZS02ZTQzNmE3MmExZTUiIHN0RXZ0OndoZW49IjIwMjAtMTItMTRUMTA6MDA6MTArMDg6MDAiIHN0RXZ0OnNvZnR3YXJlQWdlbnQ9IkFkb2JlIFBob3Rvc2hvcCBDQyAyMDE5IChXaW5kb3dzKSIgc3RFdnQ6Y2hhbmdlZD0iLyIvPiA8L3JkZjpTZXE+IDwveG1wTU06SGlzdG9yeT4gPC9yZGY6RGVzY3JpcHRpb24+IDwvcmRmOlJERj4gPC94OnhtcG1ldGE+IDw/eHBhY2tldCBlbmQ9InIiPz4kg4P/AAAWNUlEQVR4nO2de5AcR33HP+1FJDYQ68TDNi8rZ2xCgEiOFJI4AZ+CFAIGJBskilSBJRJ0mJcsIEiQh2QeRhcSZBtIReIhKRAX3OFYKkKA6IjOBoeAdfhkwMFgq868EmyjO4VHYnlXnT9+v77t7Z3n3uyd1vSnaupue3p6emZnvv3rX/+611hriUQikUhvcdp8VyASiUQi5YniHYlEIj1IFO9IJBLpQaJ4RyKRSA8SxTsSiUR6kCjekUgk0oNE8Y5EIpEeJIp3JBKJ9CBRvCORSKQHeViZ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"
                alt="oppeinLogo"
              />
            </div>
          </router-link>
        </div>
      </el-col>
      <el-col :span="12" style="height: 50px;">
        <!-- <myMenu v-if="$route.path!='/'" /> -->
      </el-col>
      <el-col :span="6">
        <el-dropdown
          style="float:right;margin-right:10px;height:48px;"
          @command="handleCommand"
          trigger="click"
        >
          <span style="padding-right: 20px;">
            <img
              :src="userPhoto"
              style="width:40px; height:40px; border-radius:50%;"
            />
            <i
              style="position: absolute;top: 20px;right: 0px;"
              class="el-icon-arrow-down el-icon--right"
            ></i>
          </span>
          <el-dropdown-menu slot="dropdown">
            <!-- <el-dropdown-item command="info">{{$t('navigator.userInfo')}}</el-dropdown-item> -->
            <!-- <el-dropdown-item command="switchingPost">
              <el-dropdown @command="switchPost" placement="left-start">
                <span style="color:#606266;">切换当前岗位</span>
                <el-dropdown-menu slot="dropdown" style="margin-right: 30px;">
                  <el-dropdown-item
                    :command="post"
                    :disabled="post.disabled"
                    :key="post.postId"
                    v-for="post in postMap"
                  >{{post.postName}}({{post.orgName}})</el-dropdown-item>
                </el-dropdown-menu>
              </el-dropdown>
            </el-dropdown-item> -->
            <!-- <el-dropdown-item command="modifyPwd">修改密码</el-dropdown-item> -->
            <el-dropdown-item command="logout">退出系统</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>

        <span style="float:right;margin-right:30px;">
          你好！{{ currentUser.fullname ? currentUser.fullname : "" }}
          {{ currentUser.username ? currentUser.username : "" }}
          <span v-if="curOrg.name">所在部门：{{ curOrg.name }}</span>
        </span>
        <el-badge
          :value="noReadMessCount"
          :max="99"
          class="item"
          style="float:right;margin-right:30px;"
        >
          <el-button
            type="primary"
            icon="el-icon-message"
            style="font-size: 22px;padding:0"
            @click="sysMessage"
          ></el-button>
        </el-badge>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { mapState } from "vuex";
import myMenu from "@/components/menu.vue";
import langSelect from "@/components/langSelect";
export default {
  name: "navigator",
  data() {
    var validateNew = (rule, value, callback) => {
      if (value === "") {
        callback(new Error("请输入新密码"));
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
      logo: require("@/assets/img/logo.svg"),
      infoDialogVisible: false,
      modifyPwdDialogVisible: false,
      userPhoto: require("@/assets/img/defaultPhoto.jpg"),
      noReadMessCount: 0,
      pwdForm: {
        old: "",
        new: "",
        newRepeat: ""
      },
      pwdRules: {
        old: [{ validator: validateold, trigger: "blur" }],
        new: [{ validator: validateNew, trigger: "blur" }],
        newRepeat: [{ validator: validateNewReapeat, trigger: "blur" }]
      },
      count: 0
    };
  },
  computed: mapState({
    postMap: state => state.user.postMap || {},
    currentUser: state => {
      return state.login.currentUser ? state.login.currentUser : {};
    },
    curUser: state => state.user.currentUserDetail || {},
    curOrg: state => state.user.currentOrgDetail || {}
  }),
  mounted() {
    this.$http
      .get("${portal}/innermsg/messageReceiver/v1/getMessBoxInfo")
      .then(res => {
        this.noReadMessCount = res.data.noReadMessCount;
      });
  },
  watch: {
    //第一次加载著部门，当前切换岗位部门时当前部门发生改变
    "$store.state.user.postCharge": function() {
      const postCharge = this.$store.state.user.postCharge;
      this.count += 1;
      if (postCharge.org && this.count > 1) {
        this.$store.dispatch("user/setcurrentOrg", postCharge.org);
      }
    }
  },
  methods: {
    handleCommand(command) {
      switch (command) {
        case "logout":
          this.$store.dispatch("login/logoutAndCleanUp").then(res => {
            sessionStorage.removeItem("Oauth2-AccessToken");
            let callBack = window.location.origin;
            window.location.href =
              res.data + callBack + "&AppCode=ASSP&SubAppCode=ASSPPC001";
          });
          break;
        case "info":
          this.infoDialogVisible = true;
          break;
        case "modifyPwd":
          this.modifyPwdDialogVisible = true;
          if (this.$refs["pwdForm"]) {
            this.$refs["pwdForm"].resetFields();
          }
          break;
      }
    },
    submitForm() {
      this.$refs["pwdForm"].validate(valid => {
        if (valid) {
          this.$store
            .dispatch("user/modifyPwd", {
              oldPwd: this.pwdForm.old,
              newPwd: this.pwdForm.new
            })
            .then(data => {
              if (data.state) {
                this.$message.success("修改密码成功");
                this.modifyPwdDialogVisible = false;
              } else {
                this.$message.error(data.message || "保存失败");
              }
            });
        }
      });
    },
    switchPost(item) {
      for (let obj in this.postMap) {
        this.postMap[obj].disabled = false;
      }
      item.disabled = true;
      //设置表单中当前岗位
      this.$store.dispatch("user/setpostMap", {
        postMap: this.postMap,
        postCharge: item
      });
      this.$message.success("切换当前岗位成功");
      this.infoDialogVisible = true;
      this.infoDialogVisible = false;
    },
    sysMessage() {
      this.$router.push({ path: "/sysMessage" });
    }
  },
  components: {
    myMenu,
    langSelect
  }
};
</script>

<style lang="scss" scoped>
.el-row {
  margin: 0 -20px;
}
.item {
  margin-top: 10px;
}

img {
  margin-top: 5px;
}

div.el-dropdown,
div.el-dropdown + span {
  color: #fff;
  line-height: 48px;
  font-size: 13px;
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

.el-form >>> .el-form-item__content > .el-tag {
  margin-right: 10px;
}

.content_span {
  color: #212121;
  border-bottom: 1px solid #ededed;
  width: 260px;
  display: inline-block;
  margin: 0 30px 0 10px;
}

#modlfy-dialog >>> .el-input__inner {
  width: 200px;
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
</style>
