<template>
  <div class="feishu-link-page">
    <div v-if="loading" class="loading">
      正在跳转中...
    </div>
  </div>
</template>

<script>
export default {
  name: "FeishuLinkPage",
  data() {
    return {
      loading: true
    };
  },
  created() {
    this.handleRedirect();
  },
  methods: {
    handleRedirect() {
      const url = this.$route.query.url;
      if (url) {
        window.location.href = decodeURIComponent(url);
      } else {
        this.$message.error('未找到跳转链接');
        this.loading = false;
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.feishu-link-page {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  
  .loading {
    font-size: 18px;
    color: #606266;
  }
}
</style>
