<template>
  <el-container class="asspHome">
    <el-main>
      <div class="tab-bar">
        <HeaderBar> <span slot="title">ASSP点将</span> </HeaderBar>
        <el-container>
          <el-header
            style="text-align: center;height: 100px;"
            v-if="showHomeHeader"
          >
            <HomeHeader></HomeHeader>
          </el-header>
          <el-main>
            <MyFlowPortal
              typeKey="default"
              :subtractHeight="subtractHeight"
            ></MyFlowPortal>
          </el-main>
        </el-container>
      </div>
      <wxTabber></wxTabber>
    </el-main>
  </el-container>
</template>

<script>
const tabBar = () => import("@/components/tabbar/TabBar.vue");
const HomeHeader = () => import("@/views/HomeHeader.vue");
const MyFlowPortal = () => import("@/components/flow/MyFlowPortal.vue");
const HtColumn = () => import("@/components/eipControl/bus/HtColumn.vue");
import wxTabber from "../components/assp/dj/components/wxTabber";
import CurrentUser from "@/currentUser.js";
import Vue from "vue";
import { Tabbar, TabbarItem } from "vant";
Vue.use(Tabbar);
Vue.use(TabbarItem);
export default {
  components: { tabBar, HtColumn, MyFlowPortal, HomeHeader, wxTabber },
  data() {
    return {
      subtractHeight: 50,
      isPointWillDivision: false,
      isAgent: false,
      layout: {},
      gridList: [],
      showHomeHeader: true,
      tabbarActive: 1
    };
  },
  computed: {
    homeRoute() {
      const routeName = sessionStorage.getItem("isToLogin");
      return `/${routeName}?isToLogin=${routeName}`;
    }
  },
  created() {
    if (this.$route.query.showHomeHeader) {
      this.showHomeHeader = String(this.$route.query.showHomeHeader) === "true";
    }
    this.isPointWillDivision = CurrentUser.isPointWillDivision(); //
    this.isAgent = CurrentUser.isAgent(); //经销商
    if (this.isPointWillDivision || this.isAgent) this.subtractHeight = 150;
    // 创新待办页
    if (this.$route.query.showTabber) {
      this.subtractHeight -= 50;
    }
    if (this.$asspMobileUtils.getWin().isWechat) {
      this.subtractHeight -= 44;
    }
    let Base64 = require("js-base64").Base64;
    this.$store.dispatch("menu/myMobileHome").then(data => {
      this.layout = JSON.parse(Base64.decode(data.value) || "{}");
      if (this.layout && this.layout.list && this.layout.list.length > 0) {
        this.gridList = this.layout.list;
      }
    });
  }
};
</script>
<style lang="scss">
.asspHome {
  .van-tabbar--fixed {
    position: fixed !important;
  }
}
</style>
