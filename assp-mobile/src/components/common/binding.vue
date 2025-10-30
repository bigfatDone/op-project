<template>
  <div class="binding">
    <van-loading />
  </div>
</template>

<script>
export default {
  name: "binding",
  mounted() {
    this.toBinding();
  },
  methods: {
    toBinding() {
      const h5Url = window.location.href.replace(this.$route.name, this.$route.query.route);
      const jumpUrl = `${window.context.mtdsApp}/binding/#/pages/binding/jump?siteType=url&wxworkType=1&url=${encodeURIComponent(h5Url)}`;
      window.location.href = jumpUrl;
    }
  },
}
</script>

<style scoped>
.binding {
  text-align: center;
  line-height: 100vh;
}
</style>
