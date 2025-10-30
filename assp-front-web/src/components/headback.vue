// 详情页面返回组件
<template>
  <div>
    <el-page-header @back="back"> </el-page-header>
  </div>
</template>

<script>
export default {
  methods: {
    back() {
      this.$router.go(-1);
    }
  }
};
</script>

<style></style>
