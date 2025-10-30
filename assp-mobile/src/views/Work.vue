<template>
  <el-container>
    <el-main>
      <div class="tab-bar">
        <van-grid clickable column-num="3">
          <van-grid-item
            icon="home-o"
            link-type="navigateTo"
            to="/work/myRequest"
            text="我的请求"
          >
            <em class="work_requestIcon"></em>
            <span class="work_link_text">我的请求</span>
          </van-grid-item>
          <van-grid-item
            icon="search"
            link-type="reLaunch"
            to="/work/myMatters"
            text="待办已办"
          >
            <em class="work_approvalIcon"></em>
            <span class="work_link_text">待办已办</span>
          </van-grid-item>
          <van-grid-item
            icon="search"
            link-type="reLaunch"
            to="/work/MyTurnOutList"
            text="转办代理"
          >
            <em class="work_transferIcon"></em>
            <span class="work_link_text">我转办的</span>
          </van-grid-item>
          <van-grid-item
            icon="search"
            link-type="reLaunch"
            to="/work/myNotice"
            text="抄送转发"
          >
            <em class="work_sendIcon"></em>
            <span class="work_link_text">我的传阅</span>
          </van-grid-item>
          <van-grid-item
            icon="search"
            link-type="reLaunch"
            to="/work/startFlowList"
            text="新建流程"
          >
            <em class="work_moreIcon"></em>
            <span class="work_link_text">新建流程</span>
          </van-grid-item>
        </van-grid>
      </div>
      <tabBar :activeIndex="1"></tabBar>
    </el-main>
  </el-container>
</template>

<script>
import { Grid, GridItem, Image } from "vant";
const tabBar = () => import("@/components/tabbar/TabBar.vue");
export default {
  components: {
    [Grid.name]: Grid,
    [GridItem.name]: GridItem,
    [Image.name]: Image,
    tabBar
  },
  mounted() {
    this.$route.path !== "/" &&
      this.$store.dispatch("user/loadCurrentUserDetail");
  }
};
</script>
<style scoped>
.work_box {
  padding: 15px;
  background: #fff;
}
.work_linkTit {
  font-size: 16px;
  color: #262626;
  line-height: 20px;
}
.work_link_cell {
  width: 25%;
  float: left;
  text-align: center;
  padding-top: 20px;
}
.work_link_img {
  width: 32px;
  height: 32px;
}
.work_link_text {
  display: block;
  font-size: 14px;
  color: #5e5d5d;
  line-height: 20px;
}
.work_requestIcon {
  display: block;
  width: 100%;
  height: 32px;
  background: url(../assets/img/work_requestIcon.png) no-repeat center top;
  background-size: 32px 32px;
}
.work_approvalIcon {
  display: block;
  width: 100%;
  height: 32px;
  background: url(../assets/img/work_approvalIcon.png) no-repeat center top;
  background-size: 32px 32px;
}
.work_transferIcon {
  display: block;
  width: 100%;
  height: 32px;
  background: url(../assets/img/work_transferIcon.png) no-repeat center top;
  background-size: 32px 32px;
}
.work_sendIcon {
  display: block;
  width: 100%;
  height: 32px;
  background: url(../assets/img/work_sendIcon.png) no-repeat center top;
  background-size: 32px 32px;
}
.work_moreIcon {
  display: block;
  width: 100%;
  height: 32px;
  background: url(../assets/img/work_moreIcon.png) no-repeat center top;
  background-size: 32px 32px;
}
</style>
