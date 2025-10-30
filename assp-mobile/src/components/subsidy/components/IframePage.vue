<template>
  <div class="page">
    <div class="tab-bar" v-if="!noHeader">
      <HeaderBar>
        <span slot="title">{{ title || "标题" }}</span>
      </HeaderBar>
    </div>
    <div
      class="page__content"
      :style="{ height: noHeader ? '100vh' : 'calc(100vh - 46px)' }"
    >
      <iframe height="100%" width="100%" :src="src"></iframe>
    </div>
  </div>
</template>

<script>
export default {
  name: "IframePage",
  data() {
    return {
      title: "",
      src: "",
      noHeader: false
    };
  },
  mounted() {
    const { title, src } = this.$route.params;
    this.title = title;
    this.src = decodeURIComponent(src);
    console.log(this.$route.query);
    this.noHeader = this.$route.query.haveHeader === "no";
  }
};
</script>

<style lang="scss" scoped>
.page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow: hidden;
  .tab-bar {
    height: 46px;
  }
  &__content {
    iframe {
      border: solid 0px #ededed;
    }
  }
}
</style>
