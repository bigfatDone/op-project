<template>
  <div class="toNeutralDjs">
    <van-loading />
  </div>
</template>

<script>
export default {
  name: "toNeutralDjs",
  mounted() {
    let classify = "OP-YG0";
    if (this.$route.query.classify) {
      classify = this.$route.query.classify;
    }
    this.$router.push({
      name: "selectDjListNew",
      query: {
        classify: classify,
        neutral: "neutral",
        isToLogin: "selectDjListNew"
      }
    })
  },
}
</script>

<style scoped>
.toNeutralDjs {
  text-align: center;
  line-height: 100vh;
}
</style>
