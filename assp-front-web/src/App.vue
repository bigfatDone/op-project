<template>
  <div id="app" class="fullheight" style="background-color: white;">
    <el-container class="is-vertical fullheight" v-show="!firstLoading">
      <template v-if="!$route.meta.single && !inIframe">
        <el-header
          height="50px"
          style="padding: 0 10px;"
          class="background-primary"
        >
          <navigator />
        </el-header>
        <el-container style="overflow-x: hidden;" class="fullheight">
          <myMenu v-if="!$route.query.single && !notShowMenu" />
          <el-main
            style="padding: 0 10px 10px 10px;background-color: rgb(247 250 252) "
            v-if="isKeepAlive"
          >
            <RouteHisroticalRecord @reload="reload" />
            <div style="padding: 6px 8px;">
              <keep-alive>
                <router-view
                  v-if="$route.meta.keepAlive"
                  :key="$route.fullPath"
                  class="fullheight"
                ></router-view>
              </keep-alive>
              <router-view
                v-if="!$route.meta.keepAlive"
                :key="$route.fullPath"
                class="fullheight"
              ></router-view>
            </div>
            <customerServiceRobot
              :sessionAsk="robotSessionAsk"
            ></customerServiceRobot>
          </el-main>
        </el-container>
      </template>
      <router-view
        class="fullheight"
        :key="$route.fullPath"
        v-if="$route.meta.single || inIframe"
      />
    </el-container>
    <div v-show="firstLoading">
      <InitLoading></InitLoading>
    </div>
  </div>
</template>

<script>
import Navigator from "@/views/Navigator.vue";
import myMenu from "@/components/menu.vue";
import RouteHisroticalRecord from "@/components/layouts/RouteHisroticalRecord";
import { mapState } from "vuex";
import InitLoading from "@/components/common/initLoading/index.vue";
import customerServiceRobot from "@/components/customerServiceRobot/index";
import utils from "@/utils.js";

export default {
  name: "app",
  components: {
    Navigator,
    myMenu,
    RouteHisroticalRecord,
    customerServiceRobot,
    InitLoading
  },
  data() {
    return {
      firstLoading: true,
      isRouterAlive: true,
      isKeepAlive: true,
      showHeader: true,
      notShowMenu: false,
      isShowRobot: false, //预留变量，暂时先不用，根据条件隐藏机器人
      robotSessionAsk: "",
      // 需要页面显示客服机器人的路由名称，根据route.name进行判断是否显示
      RouteOje: [
        {
          sessionAsk: "查补贴", //客服机器人关键字
          routeName: [
            "marketSubsidyLis",
            "marketSubsidyGeneralDetailList",
            "marketSubsidyActivity",
            "auditManageSystemList",
            "auditManageDetailList",
            "marketSubsidyList"
          ]
        }
      ]
    };
  },
  methods: {
    reload() {
      this.isKeepAlive = false;
      setTimeout(() => {
        this.isKeepAlive = true;
      }, 10);
    },
    judgeIsShowRobot() {
      this.isShowRobot = this.RouteOje.some(list => {
        if (list.routeName.includes(this.$route.name)) {
          this.robotSessionAsk = list.sessionAsk; // 如果匹配到，赋值给 sessionAskValue
          return true; // 找到匹配项
        } else {
          this.robotSessionAsk = ""; // 如果匹配到，赋值给 sessionAskValue
        }
        return false; // 没有找到匹配项
      });
    }
  },
  computed: {
    ...mapState({
      menus: state => state.menu.all,
      menuMaps: state => state.menu.menuMaps
    }),
    inIframe() {
      return window !== top;
    }
  },
  watch: {
    menus: function(newVal) {
      utils.Menu.addSyncMenus(this, newVal);
    },
    $route: function(to) {
      if (to) {
        this.judgeIsShowRobot();
      }
    }
  },
  created() {
    this.notShowMenu = window.location.search.includes("notShowMenu");
    let that = this;
    this.$store._vm.$root.$once("login-completed", function(subAppCode) {
      const userInfo = this.$currentUser.currentUser() || {};
      window.opCollect.setMtdsId(userInfo.id);
      window.opCollect.setAppCode(subAppCode || "ASSPPC001");
      window.opCollect.start();
      this.firstLoading = false;
    });
    this.$store._vm.$root.$once("route-first-loading", function() {
      that.firstLoading = false;
    });
    this.$root.$on("updateKeepAlive", value => {
      this.isKeepAlive = value;
    });
  }
};
</script>

<style lang="scss">
.base-main {
  background-color: #e9eef3;
}

.base-footer {
  border-top: 1.5px solid #ededed;
}

.el-dialog__header {
  padding: 10px !important;
  background: #f8f8f8;
  border-bottom: 1px solid #eee;
}

.el-dialog__header > .el-dialog__title {
  font-size: 15px;
}

.el-dialog__header > .el-dialog__headerbtn {
  top: 13px;
}

.el-dialog__header .el-dialog__close {
  font-weight: bold;
}

.el-dialog__footer {
  border-top: 1px solid #eee;
}

.rotating {
  animation: rotating 1.7s linear infinite;
}
.menu {
  background: #fef2e5;
}
.fullheight::-webkit-scrollbar {
  width: 1px;
}
.el-date-table td {
  &.djs-end {
    background-color: #dcdcdc;
  }
  &.djs-back {
    background-color: #c9eaf9;
  }
  &.djs-running {
    background-color: #c9eaf9;
  }
  &.djs-today {
    background-color: #ffeb3b;
  }
}
.el-message-box__wrapper {
  z-index: 9999 !important;
}
</style>
