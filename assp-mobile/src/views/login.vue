<template>
  <div>
    <HeaderBar>
      <template slot="title">登录</template>
    </HeaderBar>
    <div class="login" v-if="!isCreateNewDj">
      <div class="loginHeader">
        <i class="guanyuIcon el-icon-info"></i>
        <span>请填写真实信息，以便我们为您服务</span>
      </div>
      <div class="loginForm">
        <div
          v-for="(item, index) in formData"
          :key="index"
          class="loginFormItem"
        >
          <van-field
            v-model="formKey[item.key]"
            :type="item.type"
            :placeholder="item.placeholder"
            clearable
          />
        </div>
        <div class="submitBtn">
          <van-button size="large" @click="toLogin()">提交</van-button>
        </div>
      </div>
    </div>
    <div class="createNewDjLogin" :style="createNewDjLoginStyle" v-else>
      <div class="createNewHeader">
        <img :src="`${ossPath}ASSP/Public/createNewLogin2.jpg`" alt="" />
      </div>
      <div class="createNewContent">
        <div class="images">
          <img :src="`${ossPath}ASSP/Public/createNewLogin3.png`" alt="" />
        </div>
      </div>
      <div class="loginForm">
        <div
          v-for="(item, index) in formData"
          :key="index"
          class="loginFormItem"
        >
          <van-field
            v-model="formKey[item.key]"
            :type="item.type"
            :placeholder="item.placeholder"
            clearable
          />
        </div>
        <div class="loginFormMsg">*请填写真实信息，以便我们为您服务</div>
        <div class="loginBtn" @click="toLogin()">登录</div>
      </div>
    </div>
  </div>
</template>

<script>
import req from "@/request.js";
import { setCookie } from "@/helper/cookieExpand";
import Vue from "vue";
import { Field } from "vant";
Vue.use(Field);
import Permission from "@/mixins/permission.js";
import CurrentUser from "@/currentUser.js";
import { Base64 } from "js-base64";
export default {
  mixins: [Permission],
  name: "login",
  data() {
    return {
      ossPath: window.context.oss,
      formData: [
        {
          label: "",
          placeholder: "请输入商场组织编号",
          key: "orgNo",
          type: "text"
        },
        {
          label: "",
          placeholder: "请输入您的帐号",
          key: "account",
          type: "text"
        },
        {
          label: "",
          placeholder: "请输入您的密码",
          key: "password",
          type: "password"
        }
      ],
      formKey: {
        orgNo: "",
        account: "",
        password: ""
      },
      isCreateNewDj: false
    };
  },
  computed: {
    createNewDjLoginStyle() {
      const header = this.$asspMobileUtils.getWin().isWechat ? 0 : 46;
      return `min-height: calc(100vh - ${header}px;`;
    }
  },
  mounted() {
    if (
      window.location.href.includes("createNewDj") ||
      sessionStorage.getItem("isToLogin") === "createNewDj"
    ) {
      this.isCreateNewDj = true;
    }
    if (sessionStorage.getItem("userObj")) {
      this.formKey = JSON.parse(
        Base64.decode(sessionStorage.getItem("userObj"))
      );
    }
  },
  methods: {
    validateForm() {
      return new Promise(resolve => {
        let validateFormKey = true;
        for (let key in this.formKey) {
          if (this.formKey[key] === "") {
            validateFormKey = false;
          }
        }
        if (!validateFormKey) {
          // this.$toast.clear();
          this.$toast("请输入完整的登录信息");
        } else {
          resolve(true);
        }
      });
    },
    async toLogin() {
      await this.validateForm();
      sessionStorage.setItem(
        "userObj",
        Base64.encode(JSON.stringify(this.formKey))
      );
      req
        .post(
          window.context.apiageway + "/oauth/mobile/login",
          {
            identityType: "ACCOUNT",
            identifier: `${this.formKey.account}@${this.formKey.orgNo}`,
            credential: this.formKey.password,
            userQsStringufy: true
          },
          null,
          {
            "Content-Type": "application/x-www-form-urlencoded"
          }
        )
        .then(async response => {
          const res = response.data;
          if (res.status) {
            sessionStorage.setItem("Oauth2-AccessToken", res.data.token);
            // setCookie("Oauth2-AccessToken", res.data.token);
            this.$store
              .dispatch("login/loadCurrentUser", true)
              .then(async () => {
                let _return_url = decodeURIComponent(
                  this.$route.query.return_url
                );
                const routerArr = _return_url.split("?");
                const routerPath = routerArr[0].replace(
                  window.location.origin,
                  ""
                );
                const homeRoutePathArr = [
                  "/yiguiDj",
                  "/createNewDj",
                  "/threeClassifyDj"
                ];
                let isHomeRoutePath = false;
                homeRoutePathArr.forEach(item => {
                  if (item === routerPath) {
                    isHomeRoutePath = true;
                  }
                });
                let isThreeClassifyDj = false;
                if (routerPath === "/threeClassifyDj") isThreeClassifyDj = true;
                if (isThreeClassifyDj) {
                  const djRoute = await this.getThreeClassifyRouter();
                  sessionStorage.setItem("isToLogin", djRoute);
                  _return_url = _return_url.replace("threeClassifyDj", djRoute);
                  _return_url = `${_return_url}?isToLogin=${djRoute}`;
                }
                // 首页且小程序，登录后返回用路由跳转，防止丢失缓存，其他形式用replace虽然返回的是原来的页面但不会去到登录页
                if (
                  isHomeRoutePath &&
                  this.$asspMobileUtils.getWin().isWechat
                ) {
                  window.location.href = _return_url;
                } else {
                  window.location.replace(_return_url);
                }
              });
          }
        });
    },
    getOrgClassify() {
      return new Promise(resolve => {
        const currentUser = JSON.parse(sessionStorage.getItem("currentUser"));
        req
          .get(
            req.getContext().ucenterapi +
              "/internal/org/getOrgBelongMarketClassifyByOrgId?orgId=" +
              currentUser.attributes.orgId
          )
          .then(res => {
            if (res.status) {
              let classifyArr = [];
              res.data.data.forEach(item => {
                classifyArr.push(item.orgBelongMarketClassify);
              });
              resolve(classifyArr);
            }
          });
      });
    },
    getOppeinClassify() {
      return new Promise(resolve => {
        req
          .get(
            req.getContext().bpmRunTime +
              "/assp/ucenterController/v1/getUserBelongClassify"
          )
          .then(res => {
            if (res.status) {
              let classifyArr = res.data.data;
              resolve(classifyArr);
            }
          });
      });
    },
    orgAuth() {
      return new Promise((resolve, reject) => {
        const hadAuth = this.hasPermission("mobile_create_dj", "MTDS");
        if (hadAuth) {
          resolve(true);
        } else {
          this.$message("您无点将权限，无法进入点将！");
          reject(false);
        }
      });
    },
    getThreeClassifyRouter() {
      return new Promise(async (resolve, reject) => {
        let isMarket = true;
        if (this.formKey.orgNo.toLocaleLowerCase() === "oppein.com") {
          isMarket = false;
        }
        let classifyArr = [];
        if (isMarket) {
          await this.orgAuth();
          classifyArr = await this.getOrgClassify();
        } else {
          classifyArr = await this.getOppeinClassify();
        }
        const isYigui = classifyArr.find(x => x === "OP-YG0");
        const isChugui = classifyArr.find(x => x === "OP-CG0");
        const isDajiaju = classifyArr.find(x => x === "OP-DJG1");
        if (isYigui) {
          resolve("yiguiDj");
        } else if (isChugui) {
          resolve("chuguiDj");
        } else if (isDajiaju) {
          resolve("dajiajuDj");
        } else if (CurrentUser.isYiGuiDepartment(1)) {
          resolve("threeClassfySelect");
        } else {
          this.$message("您没有查看权限！");
          reject(false);
        }
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.login {
  .loginHeader {
    background-color: #fef8ee;
    height: 45px;
    line-height: 45px;
    color: #f89046;
    font-size: 14px;
    padding: 0 10px;
    .guanyuIcon {
      font-weight: bold;
      margin-right: 5px;
    }
  }
  .loginForm {
    padding: 0 16px;
    .submitBtn {
      margin-top: 20px;
    }
    .submitBtn .van-button {
      color: #fff;
      background-color: #fc9153;
      border-radius: 5px;
    }
  }
  .loginForm .van-cell {
    padding: 13px 0px;
    border-bottom: 1px solid #eee;
  }
}
.createNewDjLogin {
  .name {
    font-size: 30px;
    font-family: FZLTZHJW;
    font-weight: normal;
    color: #373737;
    background: linear-gradient(7deg, #fa9e19 0%, #df510b 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .loginBtn {
    margin: 0px 40px;
    width: calc(100% - 80px);
    height: 46px;
    line-height: 46px;
    background: linear-gradient(7deg, #fa9e19, #df510b);
    border-radius: 23px;
    color: #fff;
    text-align: center;
    font-size: 21px;
  }
}
</style>
<style lang="scss">
.createNewDjLogin {
  background-color: #f8f5f1;
  .createNewHeader {
    padding: 40px 0 30px 34px;
    background: #ffffff;
    box-shadow: 0px 3px 16px 0px rgba(239, 151, 11, 0.36);
    border-radius: 0 0 60px 0;
    margin-bottom: 20px;
    img {
      width: 147px;
    }
  }
  .createNewContent {
    padding: 23px 0 10px 0;
    .images {
      img {
        display: block;
        margin: 0 auto;
        width: 122px;
      }
    }
  }
  .loginForm {
    padding-bottom: 10px;
    .loginFormItem {
      .van-field__control {
        font-size: 16px;
        padding-left: 24px;
        height: 48px;
        box-shadow: 0px 3px 7px 0px rgba(239, 151, 11, 0.36);
        border-radius: 24px;
      }
      .van-cell {
        background-color: #f8f5f1;
        padding: 10px 40px;
      }
      .van-field__body {
        background-color: #fff;
        border-radius: 24px;
        position: relative;
      }
      .van-field__clear {
        position: absolute;
        top: 11px;
        right: 10px;
      }
    }
    .loginFormMsg {
      font-size: 12px;
      color: #df740b;
      text-align: right;
      padding: 0 40px 40px 0;
    }
  }
}
</style>
