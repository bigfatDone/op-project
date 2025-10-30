<template>
  <van-nav-bar
    v-show="isShowHeader"
    :left-arrow="showBackBtn"
    class="header-bar"
    style="background:#fd8a2c;"
    @click-left="back"
  >
    <slot name="title" slot="title">ASSP</slot>
    <slot name="right" slot="right"></slot>
  </van-nav-bar>
</template>

<script>
import { Tabbar, TabbarItem, Icon, Toast } from "vant";
import { mapState } from "vuex";
import routeName from "../../routers/constructionPunch/routeName";
import utils from "@/utils.js";

export default {
  props: ["active", "noBack", "noBackMessage", "goBack"],
  components: {
    [Tabbar.name]: Tabbar,
    [TabbarItem.name]: TabbarItem,
    [Icon.name]: Icon,
    [Toast.name]: Toast
  },
  data() {
    return {
      showBackBtn: true
    };
  },
  mounted() {
    this.$nextTick(() => {
      if (document.querySelector(".van-nav-bar__title").innerText) {
        window.document.title = document.querySelector(
          ".van-nav-bar__title"
        ).innerText;
      }
    });
  },
  activated() {
    this.$nextTick(() => {
      if (document.querySelector(".van-nav-bar__title").innerText) {
        window.document.title = document.querySelector(
          ".van-nav-bar__title"
        ).innerText;
      }
    });
  },
  computed: mapState({
    currentUser: state => {
      return state.login.currentUser ? state.login.currentUser : {};
    },
    isShowHeader() {
      return !this.$asspMobileUtils.getWin().isWechat;
    }
  }),
  watch: {
    $route: {
      handler(newRouter) {
        const oppeinToHideBackArr = ["home"];
        let noIsTabBar = true;
        if (
          this.$route.query.isTabBar &&
          String(this.$route.query.isTabBar) === "false"
        ) {
          noIsTabBar = false;
        }
        if (oppeinToHideBackArr.includes(newRouter.name) && !noIsTabBar) {
          this.showBackBtn = false;
        } else if (
          newRouter.query.showBackBtn &&
          newRouter.query.showBackBtn == 1
        ) {
          this.showBackBtn = true;
        } else if (
          newRouter.query.showBackBtn &&
          newRouter.query.showBackBtn == 0
        ) {
          this.showBackBtn = false;
        }
      },
      immediate: true
    }
  },
  methods: {
    // 获取当前环境是否企业微信环境
    isWxWork() {
      let ua = window.navigator.userAgent.toLowerCase();
      let regWx = ua.match(/MicroMessenger/i);
      let reg = ua.match(/wxwork/i);
      if (
        regWx != null &&
        regWx[0] == "micromessenger" &&
        reg != null &&
        reg[0] == "wxwork"
      ) {
        // eslint-disable-next-line no-console
        console.log("企业微信环境");
        return true;
      } else if (regWx != null && regWx[0] == "micromessenger") {
        // eslint-disable-next-line no-console
        console.log("微信环境");
        return false;
      } else {
        // eslint-disable-next-line no-console
        console.log("其他（浏览器等等）");
        return false;
      }
    },
    back() {
      if (this.goBack && typeof this.goBack === "function") {
        return this.goBack();
      }
      let name = this.$route.name;
      // eslint-disable-next-line no-console
      const indexList = [
        "home",
        "closetEnrollList",
        "subsidy",
        "supervisor",
        "marketSubsidy",
        "vTodo",
        "consumerService",
        "vMarketingTaskCenter",
        "marketInformationFeedback",
        "yiguiShopInfo",
        "eleSignature",
        routeName.CONSTRUCTION_PUNCH
      ];
      const isToLoginRouter = sessionStorage.getItem("isToLogin");
      if (this.noBack) {
        this.$message(this.noBackMessage);
      } else if (
        isToLoginRouter &&
        this.$route.name === isToLoginRouter &&
        this.$asspMobileUtils.getWin().isWechat
      ) {
        this.$router.push({
          name: "login",
          query: {
            return_url: encodeURIComponent(location.href)
          }
        });
      } else if (this.$route.meta.toAppointRoute) {
        this.$router.push({
          name: this.$route.meta.toAppointRoute
        });
      } else if (this.$route.meta.isHome) {
        // pageToPage :为了识别在app中是从云派跳转到assp、学习平台。为了处理assp和学习平台返回到云派的逻辑
        let pageToPageValue = utils.getQueryVariable("pageToPage");
        if (window.plus) {
          const fromUrl = JSON.parse(sessionStorage.getItem("appFromUrl"));
          if (fromUrl) {
            window.location.replace(decodeURIComponent(fromUrl));
          } else if (pageToPageValue === "1") {
            window.history.back();
          } else {
            this.closeWebview();
          }
        } else {
          const fromUrl = JSON.parse(sessionStorage.getItem("appFromUrl"));
          window.location.replace(decodeURIComponent(fromUrl));
        }
      } else if (!indexList.includes(name) || this.isWxWork()) {
        this.$root.localStorageActive = this.active;
        //localStorage.setItem("localStorageActive",this.active)
        this.$router.go(-1);
      } else if (window.plus) {
        this.closeWebview();
      } else {
        this.$router.go(-1);
      }
    },
    closeWebview() {
      var ws = window.plus.webview.currentWebview();
      if (ws.parent()) {
        ws.parent().close();
      } else {
        ws.close();
      }
    }
  }
};
</script>

<style scoped>
.header-bar {
  top: 0;
}
.header-bar ::v-deep .van-nav-bar__left .van-icon-arrow-left {
  color: #fff;
  font-size: 18px;
}

.header-bar ::v-deep .van-nav-bar__title {
  color: #fff;
}

.header-bar ::v-deep .van-nav-bar__title {
  color: #fff;
}
</style>
