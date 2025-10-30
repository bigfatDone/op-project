<template>
  <div class="unauthorized-container">
    <img class="img" src="./403.svg" />
    <div class="content">
      <div class="code">403</div>
      <div class="text">抱歉，您无权限访问该页面</div>
      <el-button type="primary" @click="back">返回首页</el-button>
    </div>
  </div>
</template>

<script>
export default {
  name: "Unauthorized",
  methods: {
    back() {
      this.$router.push("/");
    }
  }
};
</script>

<style scoped lang="postcss">
.unauthorized-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 80vh;
  background: linear-gradient(to right, #f8f9fa, #dee2e6);
}
.img {
  width: 300px;
  height: 300px;
}

.content {
  margin-left: 4em;
  .code {
    font-size: 72px;
    font-weight: 600;
  }
  .text {
    font-size: 18px;
    margin: 20px 0;
  }
}
</style>
