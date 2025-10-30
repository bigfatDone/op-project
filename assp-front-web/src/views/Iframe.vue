<template>
  <div
    v-loading="loading"
    class="page"
    :style="{ paddingTop: isBack ? '45px' : '' }"
  >
    <el-button v-if="isBack" class="page-back" @click="$router.back()"
      >返回</el-button
    >
    <iframe
      :style="style"
      :src="href_token"
      @load="testLoad"
      v-if="isLoading && href_token"
    >
    </iframe>
  </div>
</template>

<script>
import { getOauth2AccessToken } from "@/helper/query";
export default {
  name: "Iframe",
  data() {
    return {
      isLoading: true,
      loading: false,
      style: {
        width: "100%",
        border: 0,
        height: "100%"
      },
      href_token: "",
      isBack: false
    };
  },
  watch: {
    $route: {
      handler: function(val, oldVal) {
        this.isLoading = false;
        setTimeout(() => {
          this.isLoading = true;
        }, 50);
      },
      // 深度观察监听
      deep: true
    }
  },
  created() {
    this.isBack = this.$route.query.back == "1";
    console.log(this.$route.query);
    this.init(true);
  },
  methods: {
    testLoad() {
      this.loading = false;
    },
    init(loading) {
      if (loading) this.loading = true;
      let maxHeight = "";
      if (window.innerHeight) {
        maxHeight = window.innerHeight;
      } else if (document.body && document.body.clientHeight) {
        maxHeight = document.body.clientHeight;
      }
      this.style.height = maxHeight * 0.9 + "px";
      // 暂时兼容mtds的通知公告的问题
      const token = getOauth2AccessToken();
      let _url = decodeURIComponent(this.$route.params.src);
      // 如果_url有?loginUserType=agent，则要先删除
      if (_url.includes("?loginUserType=agent")) {
        _url = _url.replace("?loginUserType=agent", "");
      }
      if (_url.includes("?loginUserType=group")) {
        _url = _url.replace("?loginUserType=group", "");
      }
      if (_url.includes("?sourceFrom=feishu")) {
        _url = _url.replace("?sourceFrom=feishu", "");
      }

      if (!token) {
        return;
      }
      // 判断_url是否有?
      if (_url.includes("?")) {
        this.href_token =
          decodeURIComponent(_url) + "&Oauth2-AccessToken=" + token;
      } else {
        this.href_token =
          decodeURIComponent(_url) + "?Oauth2-AccessToken=" + token;
      }
    }
  },
  beforeRouteUpdate(to, from, next) {
    next();
    this.init();
  }
};
</script>

<style scoped>
.page {
  position: relative;
}
.page-back {
  position: absolute;
  top: 0;
  left: 0;
}
</style>
