<template>
  <el-container class="is-vertical" style="background-color: white">
    <template v-if="!$route.meta.single">
      <!-- <el-header height="48px" style="padding: 0 10px; background-color: #2761ff;"> -->
      <!-- <navigator/> -->
      <!-- </el-header> -->
      <el-main class="base-main" name="app-base-main">
        <keep-alive>
          <router-view v-if="$route.meta.keepAlive" style="margin: 0 auto;" />
        </keep-alive>
        <router-view v-if="!$route.meta.keepAlive" style="margin: 0 auto;" />
      </el-main>
    </template>
    <router-view v-if="$route.meta.single" />
  </el-container>
</template>

<script>
import { mapState } from "vuex";
import utils from "@/utils.js";

export default {
  name: "app",
  components: {},
  data() {
    return {
      isRouterAlive: true
    };
  },
  methods: {
    reload() {
      this.isRouterAlive = false;
      setTimeout(() => {
        this.isRouterAlive = true;
      }, 10);
    },
    initListenBack() {
      window.plus.key.addEventListener("backbutton", () => {
        if (this.isToGoBack) this.$router.go(-1);
      });
    },
    setBodyHeight() {
      this.$nextTick(() => {
        document.body.style.height = `${document.body.clientHeight}px`;
      });
    },
    setPageParamsStorage() {
      const fromUrl = utils.getQueryVariable("fromUrl");
      if (fromUrl) {
        sessionStorage.setItem("appFromUrl", JSON.stringify(fromUrl));
      }
    }
  },
  computed: {
    ...mapState({
      isToGoBack: state => state.filesUpload.isToGoBack
    })
  },
  watch: {},
  created() {
    if (window.plus) {
      this.initListenBack();
    } else {
      document.addEventListener("plusready", this.initListenBack, false);
    }
    let toCloseWebview = utils.getQueryVariable("toCloseWebview");
    if (toCloseWebview) {
      sessionStorage.setItem("toCloseWebview", toCloseWebview);
    }
    this.setPageParamsStorage();
    window.isMobile = true;
    this.$store._vm.$root.$once("load-currentUser-complete", res => {
      window.opCollect.setMtdsId(res.userId);
      window.opCollect.setAppCode("ASSPAP002");
      window.opCollect.start({
        eventType: ["touchend"]
      });
    });
    this.setBodyHeight();
  }
};
</script>

<style lang="scss">
.is-vertical {
  max-width: 640px;
  margin: 0 auto;
  position: relative;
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
</style>
