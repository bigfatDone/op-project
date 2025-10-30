<template>
  <div>
    <div class="tab-bar" v-if="JSON.stringify(curUser) != '{}'">
      <div class="title-divider">用户信息</div>
      <div style="text-align: center;">
        <img
          :src="userPhoto"
          style="width:100px; height:100px;  border-radius:50%;"
        />
      </div>
      <van-field label="用户名称" :value="curUser.fullname" readonly />
      <van-field label="用户账号" :value="curUser.account" readonly />
      <van-field label="手机号码" :value="curUser.mobile" readonly />
      <van-field label="邮箱地址" :value="curUser.email" readonly />
      <van-field label="用户性别" :value="curUser.sex" readonly />
      <van-field
        label="用户状态"
        :value="
          curUser.status == '1'
            ? '正常'
            : curUser.status == '0'
            ? '禁用'
            : curUser.status == '-1'
            ? '未激活'
            : '离职'
        "
        readonly
      />
      <van-field label="家庭地址" :value="curUser.address" readonly />
      <div class="title-divider">所属角色</div>
      <div style="padding-bottom: 8px;">
        <span v-if="JSON.stringify(curUser.role) != '{}'">
          <van-tag
            style="margin-top: 8px;margin-left: 10px;"
            v-for="name in curUser.role"
            :key="name"
            type="primary"
            >{{ name }}</van-tag
          ></span
        >
        <span v-if="JSON.stringify(curUser.role) == '{}'"
          ><van-tag type="danger" style="margin-top: 8px;margin-left: 10px;"
            >无角色信息</van-tag
          ></span
        >
      </div>
      <div class="title-divider">所属岗位</div>
      <div style="padding-bottom: 8px;">
        <span v-if="JSON.stringify(curUser.post) != '{}'">
          <van-tag
            style="margin-top: 8px;margin-left: 10px;"
            :key="post.postId"
            v-for="post in curUser.post"
            type="primary"
            >{{ post.postName }}</van-tag
          ></span
        >
        <span v-if="JSON.stringify(curUser.post) == '{}'"
          ><van-tag type="danger" style="margin-top: 8px;margin-left: 10px;"
            >无岗位信息</van-tag
          ></span
        >
      </div>
      <div class="title-divider">所属组织</div>
      <div style="padding-bottom: 8px;">
        <span v-if="JSON.stringify(curUser.org) != '{}'">
          <van-tag
            style="margin-top: 8px;margin-left: 10px;"
            :key="org.orgId"
            v-for="org in curUser.org"
            type="primary"
            >{{ org.orgName }}</van-tag
          ></span
        >
        <span v-if="JSON.stringify(curUser.org) == '{}'"
          ><van-tag type="danger" style="margin-top: 8px;margin-left: 10px;"
            >无组织信息</van-tag
          ></span
        >
      </div>
      <el-button
        style="width: 95%;margin-left: 10px;"
        type="danger"
        @click="exit"
        size="small"
        >退出</el-button
      >
    </div>
    <tabBar :activeIndex="2"></tabBar>
  </div>
</template>

<script>
const tabBar = () => import("@/components/tabbar/TabBar.vue");
import { mapState, mapActions } from "vuex";
import { Field } from "vant";
export default {
  name: "personal",
  data() {
    return {
      userPhoto: require("@/assets/img/defaultPhoto.jpg"),
      curUser: {}
    };
  },
  components: { tabBar, [Field.name]: Field },
  computed: mapState({
    // postMap: state => state.user.postMap || {},
    currentUser: state => {
      return state.login.currentUser ? state.login.currentUser : {};
    }
    // curUser: state => state.user.currentUserDetail || {},
    // curOrg: state => state.user.currentOrgDetail || {}
  }),
  mounted() {
    this.$route.path !== "/" &&
      this.$store.dispatch("user/loadCurrentUserDetail").then(data => {
        this.curUser = data;
      });
  },
  methods: {
    //退出登陆
    exit() {
      this.$store.dispatch("login/logoutAndCleanUp").then(res => {
        window.location.href = res.data + window.location.href;
      });
    }
  }
};
</script>
<style scoped>
div >>> .van-cell:not(:last-child)::after {
  position: absolute;
  box-sizing: border-box;
  content: " ";
  pointer-events: none;
  right: 0;
  bottom: 0;
  left: 0px !important;
  border-bottom: 1px solid #ebedf0;
  -webkit-transform: scaleY(0.5);
  transform: scaleY(0.5);
}
div >>> .van-field__label {
  color: rgba(0, 0, 0, 1);
  -webkit-box-flex: 0;
  -webkit-flex: none;
  flex: none;
  box-sizing: border-box;
  width: 80px;
}
.title-divider {
  margin: 0;
  padding: 10px 10px 10px;
  color: rgba(69, 90, 100, 0.6);
  font-weight: normal;
  font-size: 14px;
  line-height: 16px;
  background: #f7f8fa;
}
</style>
