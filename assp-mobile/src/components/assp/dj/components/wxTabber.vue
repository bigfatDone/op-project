<template>
  <van-tabbar
    v-model="tabbarActive"
    active-color="#ff7f26"
    inactive-color="#333"
    v-if="showTabber"
  >
    <van-tabbar-item :to="homeRoute">
      <span>我要点将</span>
      <template #icon="props">
        <svg-icon :icon-class="myDj"></svg-icon>
      </template>
    </van-tabbar-item>
    <van-tabbar-item
      class="renwuTab"
      to="/home?showHomeHeader=false&showTabber=true"
    >
      <span>我的任务</span>
      <template #icon="props">
        <svg-icon :icon-class="myRenwu" :class-name="renwuIcon"></svg-icon>
      </template>
    </van-tabbar-item>
    <van-tabbar-item
      icon="bar-chart-o"
      to="/yiguiDj/yiguiDataPage"
      v-if="showListTab"
    >
      数据看板
    </van-tabbar-item>
  </van-tabbar>
</template>

<script>
export default {
  name: "wxTabber",
  data() {
    return {
      tabbarActive: 0
    };
  },
  props: {
    showListTab: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    showTabber() {
      const showTabberArr = ["yiguiDj", "chuguiDj", "dajiajuDj"];
      return (
        this.$route.query.isToLogin ||
        showTabberArr.includes(sessionStorage.getItem("isToLogin"))
      );
    },
    homeRoute() {
      const routeName = sessionStorage.getItem("isToLogin");
      return `/${routeName}?isToLogin=${routeName}`;
    },
    isCreateNewDj() {
      return sessionStorage.getItem("isToLogin") === "createNewDj";
    },
    isYiguiDj() {
      return sessionStorage.getItem("isToLogin") === "yiguiDj";
    },
    myDj() {
      if (sessionStorage.getItem("isToLogin") === "createNewDj") {
        return "dianjiang";
      }
      return "yiguimy";
    },
    myRenwu() {
      if (sessionStorage.getItem("isToLogin") === "createNewDj") {
        return "renwu";
      }
      return "yiguirenwu";
    },
    renwuIcon() {
      if (sessionStorage.getItem("isToLogin") === "createNewDj") {
        return "cnRenwuIcon";
      }
      return "renwuIcon";
    }
  },
  mounted() {
    this.changeTab();
  },
  activated() {
    this.changeTab();
  },
  methods: {
    changeTab() {
      if (this.$route.name === "home") {
        this.tabbarActive = 1;
      } else {
        this.tabbarActive = 0;
      }
    }
  }
};
</script>

<style lang="scss">
.renwuTab {
  .van-tabbar-item__icon {
    margin: unset;
    font-size: unset;
    .renwuIcon {
      font-size: 20px;
      margin-bottom: 4px;
    }
    .cnRenwuIcon {
      font-size: 27px;
    }
  }
}
</style>
